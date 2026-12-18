const mongoose = require("mongoose");

const pricingSchema = new mongoose.Schema(
  {
    mediumPrint: {
      type: Number,
      required: true,
      default: 6,
      min: 0,
    },
    largePrint: {
      type: Number,
      required: true,
      default: 9,
      min: 0,
    },
    extraZone: {
      type: Number,
      required: true,
      default: 4.5,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pricing", pricingSchema);