const express = require("express");
const { createLoan, getPublicLoan } = require("../controllers/loanController");
const { createRateLimit } = require("../middlewares/rateLimit");

const router = express.Router();
const loanSubmitLimit = createRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: "Trop de demandes envoyées. Réessayez dans quelques minutes.",
});

router.post("/loans", loanSubmitLimit, createLoan);
router.get("/loans/:id", getPublicLoan);

module.exports = router;
