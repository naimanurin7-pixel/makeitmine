
const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },

    size: {
      type: String,
      trim: true
    },

    color: {
      type: String,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    stock: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

const Variant = mongoose.model("Variant", variantSchema);



module.exports = Variant;
