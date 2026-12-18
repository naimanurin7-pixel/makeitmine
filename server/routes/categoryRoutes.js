
const express = require("express");
const router = express.Router();
const Category = require("../models/Category");

// Get active categories for the public website
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });

    res.status(200).json(categories);
  } catch (error) {
    console.error("Fetch categories error:", error);
    res.status(500).json({
      message: "Failed to fetch categories",
    });
  }
});

module.exports = router;
