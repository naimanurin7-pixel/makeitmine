const express = require("express");
const router = express.Router();

const Design = require("../models/Design");

// PUBLIC: Get all designs
// GET /api/designs
router.get("/", async (req, res) => {
  try {
    const designs = await Design.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: designs.length,
      designs,
    });
  } catch (error) {
    console.error("Error fetching designs:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch designs",
      error: error.message,
    });
  }
});

module.exports = router;