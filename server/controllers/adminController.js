const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const { escapeHtml, sendMail } = require("../utils/mailer");
const { createLoginRateLimit } = require("../middlewares/rateLimit");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const JWT_SECRET = process.env.JWT_SECRET;
const allowedStatuses = ["En attente", "En cours", "Approuvé", "Refusé"];
const loginGuard = createLoginRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
});

exports.loginRateLimit = loginGuard.loginRateLimit;

exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "E-mail et mot de passe obligatoires.",
      });
    }

    const validPassword = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    const validCredentials =
      email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() && validPassword;

    if (!validCredentials) {
      loginGuard.recordFailure(req);
      return res.status(401).json({
        success: false,
        message: "E-mail ou mot de passe incorrect.",
      });
    }

    const token = jwt.sign(
      {
        role: "admin",
        email: ADMIN_EMAIL,
      },
      JWT_SECRET,
      {
        expiresIn: "8h",
      }
    );

    loginGuard.clear(req);

    return res.json({
      success: true,
      message: "Connexion administrateur réussie.",
      token,
    });
  } catch (error) {
    console.error("Erreur connexion admin :", error.message);
    return res.status(500).json({
      success: false,
      message: "Erreur serveur.",
    });
  }
};

exports.getLoans = async (req, res) => {
  try {
    const loans = await Loan.find().sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: loans.length,
      loans,
    });
  } catch (error) {
    console.error("Erreur récupération demandes :", error.message);
    return res.status(500).json({
      success: false,
      message: "Impossible de récupérer les demandes.",
    });
  }
};

exports.getLoanById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID invalide.",
      });
    }

    const loan = await Loan.findById(req.params.id);

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable.",
      });
    }

    return res.json({
      success: true,
      loan,
    });
  } catch (error) {
    console.error("Erreur récupération demande :", error.message);
    return res.status(500).json({
      success: false,
      message: "Erreur serveur.",
    });
  }
};

exports.updateLoanStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Statut invalide.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID invalide.",
      });
    }

    const loan = await Loan.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable.",
      });
    }

    await sendMail({
      to: loan.email,
      subject: "Mise à jour de votre dossier LainaSuomi",
      html: `
        <p>Bonjour ${escapeHtml(loan.full_name)},</p>
        <p>Le statut de votre dossier <strong>${escapeHtml(loan._id)}</strong> est désormais : <strong>${escapeHtml(loan.status)}</strong>.</p>
      `,
    });

    return res.json({
      success: true,
      message: "Statut modifié avec succès.",
      loan,
    });
  } catch (error) {
    console.error("Erreur modification statut :", error.message);
    return res.status(500).json({
      success: false,
      message: "Impossible de modifier le statut.",
    });
  }
};

exports.updateLoan = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID invalide.",
      });
    }

    const allowedFields = [
      "full_name",
      "email",
      "phone",
      "amount",
      "duration",
      "purpose",
      "monthly_income",
      "employment_status",
      "address",
      "status",
    ];

    const update = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        update[field] = req.body[field];
      }
    }

    if (update.email !== undefined) {
      update.email = String(update.email).trim().toLowerCase();
    }
    if (update.amount !== undefined) update.amount = Number(update.amount);
    if (update.duration !== undefined) update.duration = Number(update.duration);
    if (update.monthly_income !== undefined) {
      update.monthly_income = Number(update.monthly_income);
    }

    const loan = await Loan.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable.",
      });
    }

    return res.json({
      success: true,
      message: "Demande modifiée avec succès.",
      loan,
    });
  } catch (error) {
    console.error("Erreur modification demande :", error.message);
    return res.status(500).json({
      success: false,
      message: "Impossible de modifier la demande.",
    });
  }
};

exports.deleteLoan = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID invalide.",
      });
    }

    const loan = await Loan.findByIdAndDelete(req.params.id);

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable.",
      });
    }

    return res.json({
      success: true,
      message: "Demande supprimée avec succès.",
    });
  } catch (error) {
    console.error("Erreur suppression demande :", error.message);
    return res.status(500).json({
      success: false,
      message: "Impossible de supprimer la demande.",
    });
  }
};
