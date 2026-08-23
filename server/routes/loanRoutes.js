const express = require("express");

const router = express.Router();

const {
  createLoan,
} = require("../controllers/loanController");

// Demande publique
router.post("/loans", createLoan);

module.exports = router;