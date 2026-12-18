
const express = require("express");
const router = express.Router();
const cloudinary = require("../config/cloudinary");
const upload = require("../middleware/upload");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Category = require("../models/Category");
const Design = require("../models/Design");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const Pricing = require("../models/Pricing");

// Protect all admin routes
router.use(authMiddleware, adminMiddleware);

// Dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments({ role: "user" });

    const revenue = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);

    res.json({
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue: revenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all customer orders
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
  .populate("user", "name email")
  .populate("items.product", "name image price")
  .populate("items.variant", "size color price")
  .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order status
router.put("/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// UPLOAD category image to Cloudinary
router.post(
  "/categories/upload-image",
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a category image",
        });
      }

      const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(base64Image, {
        folder: "makeitmine/categories",
      });

      res.status(200).json({
        message: "Category image uploaded successfully",
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    } catch (error) {
      console.error("Category image upload error:", error);

      res.status(500).json({
        message: "Category image upload failed",
      });
    }
  }
);
// GET all categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD category
router.post("/categories", async (req, res) => {
  try {
    const { name, description, image } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }

   const category = await Category.create({
  name: name.trim(),
  description,
  image,
});

    res.status(201).json(category);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Category already exists" });
    }
    res.status(500).json({ message: error.message });
  }
});

// UPDATE category

// UPDATE category
router.put("/categories/:id", async (req, res) => {
  try {
    const { name, description, image } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      {
        name: name?.trim(),
        description,
        image,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.json(category);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Category already exists",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});


// DELETE category
router.delete("/categories/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const productsUsingCategory = await Product.countDocuments({
      category: category.name,
    });

    if (productsUsingCategory > 0) {
      return res.status(400).json({
        message: "Cannot delete this category because products are using it",
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// Upload design image to Cloudinary
router.post(
  "/designs/upload-image",
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a design image",
        });
      }

      const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(base64Image, {
        folder: "makeitmine/designs",
      });

      res.json({
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Add design
router.post("/designs", async (req, res) => {
  try {
    const { title, description, image, publicId } = req.body;

    if (!title?.trim() || !image) {
      return res.status(400).json({
        message: "Title and image are required",
      });
    }

    const design = await Design.create({
      title: title.trim(),
      description,
      image,
      publicId,
    });

    res.status(201).json(design);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all designs for admin
router.get("/designs", async (req, res) => {
  try {
    const designs = await Design.find().sort({ createdAt: -1 });
    res.json(designs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete design
router.delete("/designs/:id", async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);

    if (!design) {
      return res.status(404).json({
        message: "Design not found",
      });
    }

    if (design.publicId) {
      await cloudinary.uploader.destroy(design.publicId);
    }

    await Design.findByIdAndDelete(req.params.id);

    res.json({ message: "Design deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get printing prices
router.get("/pricing", async (req, res) => {
  try {
    let pricing = await Pricing.findOne();

    if (!pricing) {
      pricing = await Pricing.create({});
    }

    res.json(pricing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update printing prices
router.put("/pricing", async (req, res) => {
  try {
    const { mediumPrint, largePrint, extraZone } = req.body;

    const prices = [mediumPrint, largePrint, extraZone];

    if (
      prices.some(
        (price) =>
          typeof price !== "number" ||
          !Number.isFinite(price) ||
          price < 0
      )
    ) {
      return res.status(400).json({
        message: "Prices must be valid non-negative numbers",
      });
    }

    let pricing = await Pricing.findOne();

    if (!pricing) {
      pricing = await Pricing.create({
        mediumPrint,
        largePrint,
        extraZone,
      });
    } else {
      pricing.mediumPrint = mediumPrint;
      pricing.largePrint = largePrint;
      pricing.extraZone = extraZone;

      await pricing.save();
    }

    res.json({
      message: "Pricing updated successfully",
      pricing,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
module.exports = router;
