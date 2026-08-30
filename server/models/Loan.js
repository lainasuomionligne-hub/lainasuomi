const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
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
      minlength: 6,
      maxlength: 30,
    },
    amount: {
      type: Number,
      required: true,
      min: 100000,
      max: 3000000,
    },
    duration: {
      type: Number,
      required: true,
      enum: [3, 6, 12, 18, 24, 36],
    },
    purpose: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    monthly_income: {
      type: Number,
      required: true,
      min: 0,
      max: 100000000,
    },
    employment_status: {
      type: String,
      required: true,
      trim: true,
      enum: [
        "Salarié",
        "Entrepreneur",
        "Commerçant",
        "Fonctionnaire",
        "Indépendant",
        "Autre",
      ],
    },
    address: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 250,
    },
    status: {
      type: String,
      enum: ["En attente", "En cours", "Approuvé", "Refusé"],
      default: "En attente",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Loan || mongoose.model("Loan", loanSchema);
