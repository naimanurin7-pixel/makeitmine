const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [3, "Product name must contain at least 3 characters"],
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      minlength: [10, "Description must contain at least 10 characters"],
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [1, "Product price must be greater than 0"],
    },

    // Single image (for older products)
    image: {
      type: String,
      default: "",
      trim: true,
    },

    // Multiple product images
    images: {
      type: [{ type: String, trim: true }],
      default: [],
    },

    category: {
      type: String,
      trim: true,
      required: [true, "Product category is required"],
    },

    active: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;