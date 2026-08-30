const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const { escapeHtml, notifyEmail, sendMail } = require("../utils/mailer");

const PUBLIC_LOAN_FIELDS = "_id full_name amount duration status createdAt updatedAt";
const ALLOWED_EMPLOYMENT = [
  "Salarié",
  "Entrepreneur",
  "Commerçant",
  "Fonctionnaire",
  "Indépendant",
  "Autre",
];

function databaseUnavailable(res, message) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message,
    });
    return true;
  }

  return false;
}

exports.createLoan = async (req, res) => {
  try {
    if (databaseUnavailable(res, "Le service de financement est temporairement indisponible.")) {
      return;
    }

    const {
      full_name,
      email,
      phone,
      amount,
      duration,
      purpose,
      monthly_income,
      employment_status,
      address,
    } = req.body;

    const requiredFields = {
      full_name,
      email,
      phone,
      amount,
      duration,
      purpose,
      monthly_income,
      employment_status,
      address,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(
        ([, value]) =>
          value === undefined ||
          value === null ||
          String(value).trim() === ""
      )
      .map(([key]) => key);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Veuillez remplir tous les champs.",
        missingFields,
      });
    }

    const numericAmount = Number(amount);
    const numericDuration = Number(duration);
    const numericIncome = Number(monthly_income);
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedName = String(full_name).trim();
    const normalizedPhone = String(phone).trim();
    const normalizedPurpose = String(purpose).trim();
    const normalizedEmployment = String(employment_status).trim();
    const normalizedAddress = String(address).trim();

    const validationErrors = [];
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    const validDurations = [3, 6, 12, 18, 24, 36];

    if (!validEmail) validationErrors.push("email");
    if (normalizedName.length < 2 || normalizedName.length > 120) validationErrors.push("full_name");
    if (normalizedPhone.length < 6 || normalizedPhone.length > 30) validationErrors.push("phone");
    if (normalizedPurpose.length < 10 || normalizedPurpose.length > 1000) validationErrors.push("purpose");
    if (!ALLOWED_EMPLOYMENT.includes(normalizedEmployment)) validationErrors.push("employment_status");
    if (normalizedAddress.length < 3 || normalizedAddress.length > 250) validationErrors.push("address");
    if (!Number.isFinite(numericAmount) || numericAmount < 100000 || numericAmount > 3000000) {
      validationErrors.push("amount");
    }
    if (!validDurations.includes(numericDuration)) validationErrors.push("duration");
    if (!Number.isFinite(numericIncome) || numericIncome < 0 || numericIncome > 100000000) {
      validationErrors.push("monthly_income");
    }

    if (validationErrors.length > 0) {
      return res.status(422).json({
        success: false,
        message: "Certaines informations sont invalides.",
        fields: [...new Set(validationErrors)],
      });
    }

    const loan = await Loan.create({
      full_name: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      amount: numericAmount,
      duration: numericDuration,
      purpose: normalizedPurpose,
      monthly_income: numericIncome,
      employment_status: normalizedEmployment,
      address: normalizedAddress,
      status: "En attente",
    });

    await sendMail({
      to: loan.email,
      subject: "Votre demande LainaSuomi a bien été reçue",
      html: `
        <p>Bonjour ${escapeHtml(loan.full_name)},</p>
        <p>Votre demande de financement a été enregistrée.</p>
        <p><strong>Numéro de dossier :</strong> ${escapeHtml(loan._id)}</p>
        <p>Conservez cette référence pour suivre votre dossier avec l'e-mail utilisé lors de la demande.</p>
      `,
    });

    await sendMail({
      to: notifyEmail,
      subject: "Nouvelle demande de financement",
      html: `
        <h2>Nouvelle demande</h2>
        <p><strong>Dossier :</strong> ${escapeHtml(loan._id)}</p>
        <p><strong>Nom :</strong> ${escapeHtml(loan.full_name)}</p>
        <p><strong>Montant :</strong> ${escapeHtml(loan.amount)} EUR</p>
        <p><strong>Durée :</strong> ${escapeHtml(loan.duration)} mois</p>
      `,
    });

    return res.status(201).json({
      success: true,
      message: "Votre demande de prêt a été enregistrée avec succès.",
      loanId: loan._id,
      loan: {
        _id: loan._id,
        status: loan.status,
        amount: loan.amount,
        duration: loan.duration,
        createdAt: loan.createdAt,
      },
    });
  } catch (error) {
    console.error("Erreur création demande :", error.message);
    return res.status(500).json({
      success: false,
      message: "Erreur lors de l'enregistrement de la demande.",
    });
  }
};

exports.getPublicLoan = async (req, res) => {
  try {
    if (databaseUnavailable(res, "Le service de suivi est temporairement indisponible.")) {
      return;
    }

    const { id } = req.params;
    const email = String(req.query.email || "").trim().toLowerCase();

    if (!mongoose.isValidObjectId(id) || !email) {
      return res.status(400).json({
        success: false,
        message: "Numéro de dossier et e-mail requis.",
      });
    }

    const loan = await Loan.findOne({ _id: id, email }).select(PUBLIC_LOAN_FIELDS);

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Aucun dossier ne correspond à ces informations.",
      });
    }

    return res.json({
      success: true,
      loan,
    });
  } catch (error) {
    console.error("Erreur suivi demande :", error.message);
    return res.status(500).json({
      success: false,
      message: "Impossible de récupérer le dossier.",
    });
  }
};
