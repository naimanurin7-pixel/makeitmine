
const express = require("express");
const Razorpay = require("razorpay");

const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");
const crypto = require("crypto");
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// CREATE RAZORPAY ORDER
router.post("/create-order", authMiddleware, async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      shippingMethod
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty"
      });
    }

    if (!shippingAddress || !["standard", "express"].includes(shippingMethod)) {
      return res.status(400).json({
        message: "Valid shipping details are required"
      });
    }

    let orderItems = [];
    let subtotal = 0;
    let printingCharges = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);

      if (!product || !product.active) {
        return res.status(400).json({
          message: "Product not available"
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Invalid product quantity"
        });
      }

      // Use the database price, not the frontend price
      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: "Invalid product price"
        });
      }

      orderItems.push({
        product: product._id,
        variant: item.variant || undefined,
        quantity,
        price,
        previewImage: item.previewImage || "",
        uploadedPhoto: item.uploadedPhoto || "",
        designDetails: item.designDetails || {}
      });

      subtotal += price * quantity;

      // ₹6 printing charge for customized items
      if (
  item.uploadedPhoto ||
  item.designDetails?.designText
) {
  printingCharges += 6;
}
    }

    const shipping = shippingMethod === "express" ? 14 : 6;
    const totalAmount = subtotal + printingCharges + shipping;

    // Razorpay expects the amount in paise
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    });

    // Save pending order in MongoDB
    const savedOrder = await Order.create({
      user: req.userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentStatus: "pending",
      orderStatus: "pending",
      razorpayOrderId: razorpayOrder.id
    });

    res.status(201).json({
      message: "Payment order created successfully",
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrder,
      savedOrder
    });

  } catch (error) {
    console.error("Razorpay order error:", error);

    res.status(500).json({
      message: "Unable to create payment order"
    });
  }
});


// VERIFY RAZORPAY PAYMENT
router.post("/verify", authMiddleware, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !orderId
    ) {
      return res.status(400).json({
        message: "Payment details are missing"
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.userId
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        message: "Invalid Razorpay order"
      });
    }

    // Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(razorpay_signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        message: "Payment verification failed"
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        message: "Payment already verified",
        order
      });
    }

    order.paymentStatus = "paid";
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.orderStatus = "processing";

    await order.save();

    res.status(200).json({
      message: "Payment verified successfully",
      order
    });

  } catch (error) {
    console.error("Payment verification error:", error);

    res.status(500).json({
      message: "Payment verification failed"
    });
  }
});


module.exports = router;
