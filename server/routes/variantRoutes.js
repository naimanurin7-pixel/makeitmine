
const express = require("express");
const router = express.Router();

const Variant = require("../models/Variant");
const Product = require("../models/Product");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// POST - Add a variant (admin only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { product, size, color, price, stock } = req.body;

    // Check whether the product exists
    const existingProduct = await Product.findById(product);

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    // Create the variant
    const variant = await Variant.create({
      product,
      size,
      color,
      price,
      stock
    });

    res.status(201).json({
      message: "Variant added successfully",
      variant
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// GET - Get all variants
router.get("/", async (req, res) => {
  try {
    const variants = await Variant.find()
      .populate("product", "name category");

    res.status(200).json({
      message: "Variants fetched successfully",
      variants
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET - Get variants by product ID
router.get("/product/:productId", async (req, res) => {
  try {
    const variants = await Variant.find({
      product: req.params.productId
    }).populate("product", "name category");

    res.status(200).json({
      message: "Product variants fetched successfully",
      variants
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

module.exports = router;
