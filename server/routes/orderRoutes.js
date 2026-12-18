
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

// PLACE ORDER
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      shippingMethod,
      printingCharges = 0,
      shipping,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    if (!shippingAddress || !shippingMethod) {
      return res.status(400).json({
        message: "Shipping details are required",
      });
    }

    let orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);

      if (!product || !product.active) {
        return res.status(400).json({
          message: `Product not available: ${item.productId}`,
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Invalid product quantity",
        });
      }

      const price = Number(item.price ?? product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: "Invalid product price",
        });
      }

      orderItems.push({
        product: product._id,
        variant: item.variant || undefined,
        quantity,
        price,

        // Final combined product preview
        previewImage: item.previewImage || "",

        // Original uploaded artwork
        uploadedPhoto: item.uploadedPhoto || "",

        // Customization settings
        designDetails: item.designDetails || {
          placement: item.placement,
          printSize: item.printSize,
          productColor: item.color,
          size: item.size,
          designText: item.designText,
          textColor: item.textColor,
          fontSize: item.fontSize,
          photoFilter: item.photoFilter,
          photoPosition: item.photoPosition,
          textPosition: item.textPosition,
          photoScale: item.photoScale,
          photoRotation: item.photoRotation,
          textRotation: item.textRotation,
        },
      });

      subtotal += price * quantity;
    }

    const totalAmount =
      subtotal + Number(printingCharges) + Number(shipping || 0);

    const order = await Order.create({
      user: req.userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentStatus: "pending",
      orderStatus: "pending",
    });

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to place order",
      error: error.message,
    });
  }
});

// GET LOGGED-IN USER'S ORDERS
router.get("/my-orders", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.userId,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    res.status(200).json({
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
});

// GET SINGLE ORDER
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId,
    }).populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch order",
      error: error.message,
    });
  }
});

module.exports = router;
