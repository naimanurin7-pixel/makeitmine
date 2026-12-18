
const mongoose = require("mongoose");

const customizationTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },

    category: {
      type: String,
      required: true
    },

    availableFonts: {
      type: [String],
      default: []
    },

    availableColors: {
      type: [String],
      default: []
    },

    printPlacements: {
      type: [String],
      default: []
    },

    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const CustomizationTemplate = mongoose.model(
  "CustomizationTemplate",
  customizationTemplateSchema
);

module.exports = CustomizationTemplate;
