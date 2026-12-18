
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true
        },

        variant: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Variant"
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        },

        price: {
          type: Number,
          required: true,
          min: 0
        },

        // Final combined product preview
        previewImage: {
          type: String,
          default: ""
        },

        // Original uploaded artwork for printing
        uploadedPhoto: {
          type: String,
          default: ""
        },

        // Customer's customization settings
        designDetails: {
          type: mongoose.Schema.Types.Mixed,
          default: {}
        }
      }
    ],

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    shippingAddress: {
      type: String,
      required: true
    },

   paymentStatus: {
  type: String,
  enum: ["pending", "paid", "failed"],
  default: "pending"
},

razorpayOrderId: {
  type: String,
  default: ""
},

razorpayPaymentId: {
  type: String,
  default: ""
},

    orderStatus: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending"
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
