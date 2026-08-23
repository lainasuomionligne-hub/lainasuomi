const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();

// ================================
// CONFIGURATION
// ================================

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@lainasuomi.local";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const allowedOrigins = (process.env.CLIENT_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI manque dans le fichier .env");
  process.exit(1);
}

if (!JWT_SECRET) {
  console.error("❌ JWT_SECRET manque dans le fichier .env");
  process.exit(1);
}

if (!ADMIN_PASSWORD_HASH) {
  console.error("❌ ADMIN_PASSWORD_HASH manque dans le fichier .env");
  process.exit(1);
}

// ================================
// MIDDLEWARES
// ================================

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origine CORS non autorisée."));
    },
    credentials: true,
  })
);

app.use(express.json());

app.use((error, req, res, next) => {
  if (error.message === "Origine CORS non autorisée.") {
    return res.status(403).json({
      success: false,
      message: "Origine CORS non autorisée.",
    });
  }

  return next(error);
});

function loginRateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const attempt = loginAttempts.get(key);

  if (!attempt || now - attempt.startedAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { startedAt: now, count: 0 });
    return next();
  }

  if (attempt.count >= LOGIN_MAX_ATTEMPTS) {
    const retryAfter = Math.ceil(
      (LOGIN_WINDOW_MS - (now - attempt.startedAt)) / 1000
    );
    res.set("Retry-After", String(retryAfter));
    return res.status(429).json({
      success: false,
      message: "Trop de tentatives. Réessayez plus tard.",
    });
  }

  return next();
}

// ================================
// CONNEXION MONGODB ATLAS
// ================================

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log("✅ MongoDB connecté avec succès");
  })
  .catch((error) => {
    console.error("❌ Erreur MongoDB :", error.message);
  });

// ================================
// MODÈLE LOAN
// ================================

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
      min: 100000,
      max: 3000000,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
      enum: [3, 6, 12, 18, 24, 36],
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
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
    },

    address: {
      type: String,
      required: true,
      trim: true,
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

const Loan =
  mongoose.models.Loan || mongoose.model("Loan", loanSchema);

// ================================
// ROUTE DE TEST
// ================================

app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "Serveur de prêt opérationnel",
  });
});

// ================================
// TEST MONGODB
// ================================

app.get("/api/health", (req, res) => {
  const mongodbConnected =
    mongoose.connection.readyState === 1;

  res.status(mongodbConnected ? 200 : 503).json({
    success: mongodbConnected,
    server: "online",
    mongodb: mongodbConnected
      ? "connected"
      : "disconnected",
  });
});

// ================================
// CRÉER UNE DEMANDE DE PRÊT
// POST /api/loans
// ================================

app.post("/api/loans", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "Le service de financement est temporairement indisponible.",
      });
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
    if (normalizedEmployment.length < 2 || normalizedEmployment.length > 80) validationErrors.push("employment_status");
    if (normalizedAddress.length < 3 || normalizedAddress.length > 250) validationErrors.push("address");
    if (numericAmount < 100000 || numericAmount > 3000000) validationErrors.push("amount");
    if (!validDurations.includes(numericDuration)) validationErrors.push("duration");
    if (numericIncome > 100000000) validationErrors.push("monthly_income");

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Le montant est invalide.",
      });
    }

    if (
      !Number.isFinite(numericDuration) ||
      numericDuration <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "La durée est invalide.",
      });
    }

    if (
      !Number.isFinite(numericIncome) ||
      numericIncome < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Le revenu mensuel est invalide.",
      });
    }

    if (validationErrors.length > 0) {
      return res.status(422).json({
        success: false,
        message: "Certaines informations sont invalides.",
        fields: validationErrors,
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

    res.status(201).json({
      success: true,
      message:
        "Votre demande de prêt a été enregistrée avec succès.",
      loan,
    });
  } catch (error) {
    console.error(
      "❌ Erreur création demande :",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Erreur lors de l'enregistrement de la demande.",
    });
  }
});

// ================================
// SUIVRE UNE DEMANDE
// GET /api/loans/:id?email=...
// ================================

app.get("/api/loans/:id", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "Le service de suivi est temporairement indisponible.",
      });
    }

    const { id } = req.params;
    const email = String(req.query.email || "").trim().toLowerCase();

    if (!mongoose.isValidObjectId(id) || !email) {
      return res.status(400).json({
        success: false,
        message: "Numéro de dossier et e-mail requis.",
      });
    }

    const loan = await Loan.findOne({
      _id: id,
      email,
    }).select("_id full_name amount duration status createdAt updatedAt");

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
});

// ================================
// CONNEXION ADMIN
// POST /api/admin/login
// ================================

app.post("/api/admin/login", loginRateLimit, async (req, res) => {
  try {
    const { email, password } = req.body;

    const validPassword =
      email && password && ADMIN_PASSWORD_HASH
        ? await bcrypt.compare(password, ADMIN_PASSWORD_HASH)
        : false;
    const validCredentials =
      email && password &&
      email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      validPassword;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "E-mail et mot de passe obligatoires.",
      });
    }

    if (!validCredentials) {
      const key = req.ip || req.socket.remoteAddress || "unknown";
      const attempt = loginAttempts.get(key) || {
        startedAt: Date.now(),
        count: 0,
      };
      attempt.count += 1;
      loginAttempts.set(key, attempt);

      return res.status(401).json({
        success: false,
        message:
          "E-mail ou mot de passe incorrect.",
      });
    }

    const token = jwt.sign(
      {
        role: "admin",
        email: ADMIN_EMAIL,
      },
      JWT_SECRET,
      {
        expiresIn: "24h",
      }
    );

    loginAttempts.delete(req.ip || req.socket.remoteAddress || "unknown");

    res.json({
      success: true,
      message:
        "Connexion administrateur réussie.",
      token,
    });
  } catch (error) {
    console.error(
      "❌ Erreur connexion admin :",
      error
    );

    res.status(500).json({
      success: false,
      message: "Erreur serveur.",
    });
  }
});

// ================================
// AUTHENTIFICATION ADMIN
// ================================

function authenticateAdmin(req, res, next) {
  const authorization =
    req.headers.authorization;

  if (
    !authorization ||
    !authorization.startsWith("Bearer ")
  ) {
    return res.status(401).json({
      success: false,
      message: "Token administrateur manquant.",
    });
  }

  const token = authorization.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message:
          "Accès administrateur requis.",
      });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        "Token invalide ou expiré.",
    });
  }
}

// ================================
// RÉCUPÉRER TOUTES LES DEMANDES
// GET /api/admin/loans
// ================================

app.get(
  "/api/admin/loans",
  authenticateAdmin,
  async (req, res) => {
    try {
      const loans = await Loan.find()
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: loans.length,
        loans,
      });
    } catch (error) {
      console.error(
        "❌ Erreur récupération demandes :",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Impossible de récupérer les demandes.",
      });
    }
  }
);

// ================================
// RÉCUPÉRER UNE DEMANDE
// GET /api/admin/loans/:id
// ================================

app.get(
  "/api/admin/loans/:id",
  authenticateAdmin,
  async (req, res) => {
    try {
      if (
        !mongoose.isValidObjectId(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "ID invalide.",
        });
      }

      const loan = await Loan.findById(
        req.params.id
      );

      if (!loan) {
        return res.status(404).json({
          success: false,
          message:
            "Demande introuvable.",
        });
      }

      res.json({
        success: true,
        loan,
      });
    } catch (error) {
      console.error(
        "❌ Erreur récupération demande :",
        error
      );

      res.status(500).json({
        success: false,
        message: "Erreur serveur.",
      });
    }
  }
);

// ================================
// MODIFIER LE STATUT
// PATCH /api/admin/loans/:id/status
// ================================

app.patch(
  "/api/admin/loans/:id/status",
  authenticateAdmin,
  async (req, res) => {
    try {
      const { status } = req.body;

      const allowedStatuses = [
        "En attente",
        "En cours",
        "Approuvé",
        "Refusé",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message:
            "Statut invalide.",
        });
      }

      if (
        !mongoose.isValidObjectId(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "ID invalide.",
        });
      }

      const loan =
        await Loan.findByIdAndUpdate(
          req.params.id,
          {
            status,
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!loan) {
        return res.status(404).json({
          success: false,
          message:
            "Demande introuvable.",
        });
      }

      res.json({
        success: true,
        message:
          "Statut modifié avec succès.",
        loan,
      });
    } catch (error) {
      console.error(
        "❌ Erreur modification statut :",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Impossible de modifier le statut.",
      });
    }
  }
);

// ================================
// MODIFIER UNE DEMANDE
// PUT /api/admin/loans/:id
// ================================

app.put(
  "/api/admin/loans/:id",
  authenticateAdmin,
  async (req, res) => {
    try {
      if (
        !mongoose.isValidObjectId(
          req.params.id
        )
      ) {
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

      if (update.amount !== undefined) {
        update.amount = Number(
          update.amount
        );
      }

      if (update.duration !== undefined) {
        update.duration = Number(
          update.duration
        );
      }

      if (
        update.monthly_income !== undefined
      ) {
        update.monthly_income = Number(
          update.monthly_income
        );
      }

      const loan =
        await Loan.findByIdAndUpdate(
          req.params.id,
          update,
          {
            new: true,
            runValidators: true,
          }
        );

      if (!loan) {
        return res.status(404).json({
          success: false,
          message:
            "Demande introuvable.",
        });
      }

      res.json({
        success: true,
        message:
          "Demande modifiée avec succès.",
        loan,
      });
    } catch (error) {
      console.error(
        "❌ Erreur modification demande :",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Impossible de modifier la demande.",
      });
    }
  }
);

// ================================
// SUPPRIMER UNE DEMANDE
// DELETE /api/admin/loans/:id
// ================================

app.delete(
  "/api/admin/loans/:id",
  authenticateAdmin,
  async (req, res) => {
    try {
      if (
        !mongoose.isValidObjectId(
          req.params.id
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "ID invalide.",
        });
      }

      const loan =
        await Loan.findByIdAndDelete(
          req.params.id
        );

      if (!loan) {
        return res.status(404).json({
          success: false,
          message:
            "Demande introuvable.",
        });
      }

      res.json({
        success: true,
        message:
          "Demande supprimée avec succès.",
      });
    } catch (error) {
      console.error(
        "❌ Erreur suppression demande :",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Impossible de supprimer la demande.",
      });
    }
  }
);

// ================================
// ROUTE INEXISTANTE
// ================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route introuvable.",
  });
});

// ================================
// DÉMARRAGE DU SERVEUR
// ================================

app.listen(PORT, () => {
  console.log(
    "======================================"
  );

  console.log(
    "🚀 Serveur de prêt démarré"
  );

  console.log(
  `🌐 http://localhost:${PORT}`
  );

  console.log(
    "📦 Base de données : MongoDB"
  );

  console.log(
    "======================================"
  );
});