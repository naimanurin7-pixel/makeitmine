
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");

const User = require("../models/User");
const PendingRegistration = require("../models/PendingRegistration");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================
// GOOGLE LOGIN CLIENT
// ==========================

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

// ==========================
// GMAIL API OAUTH CLIENT
// ==========================

const gmailOAuthClient = new OAuth2Client(
  process.env.GMAIL_CLIENT_ID,
  process.env.GMAIL_CLIENT_SECRET,
  "https://developers.google.com/oauthplayground"
);

gmailOAuthClient.setCredentials({
  refresh_token: process.env.GMAIL_REFRESH_TOKEN
});

// ==========================
// SEND EMAIL USING GMAIL API
// ==========================

async function sendOtpEmail(to, name, otp) {
  try {
    if (
      !process.env.GMAIL_CLIENT_ID ||
      !process.env.GMAIL_CLIENT_SECRET ||
      !process.env.GMAIL_REFRESH_TOKEN ||
      !process.env.EMAIL_USER
    ) {
      throw new Error("Gmail API environment variables are missing");
    }

    // Get a fresh access token automatically
    const tokenResponse = await gmailOAuthClient.getAccessToken();

    const accessToken =
      typeof tokenResponse === "string"
        ? tokenResponse
        : tokenResponse.token;

    if (!accessToken) {
      throw new Error("Unable to generate Gmail access token");
    }

    // Create email content
    const emailMessage = [
      `From: MakeItMine <${process.env.EMAIL_USER}>`,
      `To: ${to}`,
      "Subject: MakeItMine - Email Verification",
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "",
      `Hello ${name},`,
      "",
      `Your MakeItMine verification OTP is: ${otp}`,
      "",
      "This OTP expires in 5 minutes.",
      "",
      "Please do not share this code with anyone.",
      "",
      "Thank you,",
      "MakeItMine Team"
    ].join("\r\n");

    // Convert email to Base64URL
    const encodedEmail = Buffer
      .from(emailMessage)
      .toString("base64url");

    // Send email through Gmail API
    const response = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          raw: encodedEmail
        })
      }
    );

    const responseData = await response.json();

    if (!response.ok) {
      console.error("Gmail API error:", responseData);
      throw new Error(
        responseData.error?.message || "Gmail API failed to send email"
      );
    }

    console.log("OTP email sent successfully:", responseData.id);

    return responseData;

  } catch (error) {
    console.error("Gmail sending error:", error.message);
    throw error;
  }
}

// ==========================
// SEND REGISTRATION OTP
// ==========================

router.post("/register/send-otp", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all fields"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Generate six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash password and OTP
    const hashedPassword = await bcrypt.hash(password, 10);

    const otpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    // Save temporary registration
    await PendingRegistration.findOneAndUpdate(
      { email: normalizedEmail },
      {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        otpHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    // Send OTP using Gmail API
    try {
      await sendOtpEmail(
        normalizedEmail,
        name.trim(),
        otp
      );
    } catch (emailError) {
      await PendingRegistration.deleteOne({
        email: normalizedEmail
      });

      throw emailError;
    }

    res.status(200).json({
      message: "OTP sent successfully. Please check your email."
    });

  } catch (error) {
    console.error("Send OTP error:", error);

    res.status(500).json({
      message: "Unable to send OTP. Please try again."
    });
  }
});

// ==========================
// VERIFY OTP AND REGISTER
// ==========================

router.post("/register/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required"
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Please enter a valid 6-digit OTP"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const pendingUser = await PendingRegistration.findOne({
      email: normalizedEmail
    });

    if (!pendingUser) {
      return res.status(400).json({
        message: "OTP not found. Please register again."
      });
    }

    if (pendingUser.expiresAt <= new Date()) {
      await PendingRegistration.deleteOne({
        email: normalizedEmail
      });

      return res.status(400).json({
        message: "OTP expired. Please register again."
      });
    }

    const enteredOtpHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    const isOtpCorrect = crypto.timingSafeEqual(
      Buffer.from(enteredOtpHash, "hex"),
      Buffer.from(pendingUser.otpHash, "hex")
    );

    if (!isOtpCorrect) {
      return res.status(400).json({
        message: "Invalid OTP"
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      await PendingRegistration.deleteOne({
        email: normalizedEmail
      });

      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Create user only after OTP verification
    const user = await User.create({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password,
      authProvider: "local"
    });

    await PendingRegistration.deleteOne({
      email: normalizedEmail
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("OTP verification error:", error);

    res.status(500).json({
      message: "Registration verification failed"
    });
  }
});

// ==========================
// LOGIN API
// ==========================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !user.password) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Login failed"
    });
  }
});

// ==========================
// GOOGLE LOGIN / REGISTER
// ==========================

router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: "Google credential is required"
      });
    }

    // Verify Google identity token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    const {
      sub: googleId,
      name,
      email,
      email_verified
    } = payload;

    if (!email || !email_verified) {
      return res.status(401).json({
        message: "Google email is not verified"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find existing user
    let user = await User.findOne({
      email: normalizedEmail
    });

    // Create new Google user
    if (!user) {
      user = await User.create({
        name,
        email: normalizedEmail,
        googleId,
        authProvider: "google"
      });
    } else {
      // Link Google account to existing email account
      if (user.googleId && user.googleId !== googleId) {
        return res.status(409).json({
          message: "This email is linked to another Google account"
        });
      }

      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }
    }

    // Generate MakeItMine JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Google authentication error:", error);

    res.status(401).json({
      message: "Google authentication failed"
    });
  }
});

// ==========================
// PROTECTED PROFILE API
// ==========================

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
