const Loan = require("../models/Loan");
const nodemailer = require("nodemailer");

// =========================
// ENVOI D'E-MAIL
// =========================

let transporter = null;

if (
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASS
) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// =========================
// CRÉER UNE DEMANDE
// =========================

exports.createLoan = async (req, res) => {
  try {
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

    if (
      !full_name ||
      !email ||
      !phone ||
      !amount ||
      !duration ||
      !purpose ||
      !monthly_income ||
      !employment_status ||
      !address
    ) {
      return res.status(400).json({
        message: "Veuillez remplir tous les champs.",
      });
    }

    const loan = await Loan.create({
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      amount: Number(amount),
      duration: Number(duration),
      purpose: purpose.trim(),
      monthly_income: Number(monthly_income),
      employment_status: employment_status.trim(),
      address: address.trim(),
    });

    // Envoi d'un e-mail si configuré
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: process.env.EMAIL_USER,
          subject: "Nouvelle demande de prêt",
          html: `
            <h2>Nouvelle demande de prêt</h2>

            <p>
              <strong>Nom :</strong>
              ${loan.full_name}
            </p>

            <p>
              <strong>Email :</strong>
              ${loan.email}
            </p>

            <p>
              <strong>Téléphone :</strong>
              ${loan.phone}
            </p>

            <p>
              <strong>Montant :</strong>
              ${loan.amount} EUR
            </p>

            <p>
              <strong>Durée :</strong>
              ${loan.duration} mois
            </p>

            <p>
              <strong>Motif :</strong>
              ${loan.purpose}
            </p>

            <p>
              <strong>Revenu mensuel :</strong>
              ${loan.monthly_income} EUR
            </p>

            <p>
              <strong>Situation :</strong>
              ${loan.employment_status}
            </p>

            <p>
              <strong>Adresse :</strong>
              ${loan.address}
            </p>

            <p>
              <strong>Statut :</strong>
              ${loan.status}
            </p>
          `,
        });
      } catch (emailError) {
        console.error(
          "Erreur envoi e-mail :",
          emailError.message
        );
      }
    }

    return res.status(201).json({
      message:
        "Votre demande de prêt a été enregistrée.",
      loanId: loan._id,
    });
  } catch (error) {
    console.error(
      "Erreur création demande :",
      error
    );

    return res.status(500).json({
      message:
        "Erreur lors de l'enregistrement de la demande.",
    });
  }
};

// =========================
// ADMIN : VOIR LES DEMANDES
// =========================

exports.getLoans = async (req, res) => {
  try {
    const loans = await Loan.find()
      .sort({ createdAt: -1 });

    return res.status(200).json(loans);
  } catch (error) {
    console.error(
      "Erreur récupération demandes :",
      error
    );

    return res.status(500).json({
      message:
        "Impossible de récupérer les demandes.",
    });
  }
};

// =========================
// VOIR UNE DEMANDE
// =========================

exports.getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findById(
      req.params.id
    );

    if (!loan) {
      return res.status(404).json({
        message: "Demande introuvable.",
      });
    }

    return res.status(200).json(loan);
  } catch (error) {
    console.error(
      "Erreur récupération demande :",
      error
    );

    return res.status(400).json({
      message: "Identifiant de demande invalide.",
    });
  }
};

// =========================
// ADMIN : MODIFIER LE STATUT
// =========================

exports.updateLoanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "En attente",
      "En cours",
      "Approuvé",
      "Refusé",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Statut invalide.",
      });
    }

    const loan = await Loan.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!loan) {
      return res.status(404).json({
        message: "Demande introuvable.",
      });
    }

    return res.status(200).json({
      message: "Statut mis à jour.",
      loan,
    });
  } catch (error) {
    console.error(
      "Erreur modification statut :",
      error
    );

    return res.status(400).json({
      message:
        "Identifiant de demande invalide.",
    });
  }
};

// =========================
// ADMIN : SUPPRIMER
// =========================

exports.deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findByIdAndDelete(
      req.params.id
    );

    if (!loan) {
      return res.status(404).json({
        message: "Demande introuvable.",
      });
    }

    return res.status(200).json({
      message:
        "Demande supprimée avec succès.",
    });
  } catch (error) {
    console.error(
      "Erreur suppression demande :",
      error
    );

    return res.status(400).json({
      message:
        "Identifiant de demande invalide.",
    });
  }
};

// =========================
// MODIFICATION COMPLÈTE
// =========================

exports.updateLoan = async (req, res) => {
  try {
    const loan = await Loan.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!loan) {
      return res.status(404).json({
        message: "Demande introuvable.",
      });
    }

    return res.status(200).json({
      message: "Demande modifiée avec succès.",
      loan,
    });
  } catch (error) {
    console.error(
      "Erreur modification demande :",
      error
    );

    return res.status(400).json({
      message:
        "Identifiant invalide ou données incorrectes.",
    });
  }
};