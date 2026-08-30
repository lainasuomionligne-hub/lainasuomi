const express = require("express");
const authenticateAdmin = require("../middlewares/authMiddleware");
const {
  loginAdmin,
  loginRateLimit,
  getLoans,
  getLoanById,
  updateLoanStatus,
  updateLoan,
  deleteLoan,
} = require("../controllers/adminController");

const router = express.Router();

router.post("/login", loginRateLimit, loginAdmin);
router.get("/loans", authenticateAdmin, getLoans);
router.get("/loans/:id", authenticateAdmin, getLoanById);
router.patch("/loans/:id/status", authenticateAdmin, updateLoanStatus);
router.put("/loans/:id", authenticateAdmin, updateLoan);
router.delete("/loans/:id", authenticateAdmin, deleteLoan);

module.exports = router;
