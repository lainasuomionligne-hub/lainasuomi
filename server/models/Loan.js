const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    duration: {
      type: Number,
      required: true,
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
    },

    monthly_income: {
      type: Number,
      required: true,
    },

    employment_status: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "En attente",
        "En cours",
        "Approuvé",
        "Refusé",
      ],
      default: "En attente",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Loan", loanSchema);