const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const loanRoutes = require("./routes/loanRoutes");
const adminRoutes = require("./routes/adminRoutes");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = (
  process.env.CLIENT_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!MONGO_URI || !JWT_SECRET || !ADMIN_EMAIL || !ADMIN_PASSWORD_HASH) {
  console.error("Variables d'environnement obligatoires manquantes.");
  process.exit(1);
}

if (isProduction && JWT_SECRET.length < 32) {
  console.error("JWT_SECRET doit contenir au moins 32 caractères en production.");
  process.exit(1);
}

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  next();
});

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

app.use(express.json({ limit: "32kb" }));

app.use((error, req, res, next) => {
  if (error.message === "Origine CORS non autorisée.") {
    return res.status(403).json({
      success: false,
      message: "Origine CORS non autorisée.",
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Requête trop volumineuse.",
    });
  }

  return next(error);
});

connectDB(MONGO_URI);

app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "Serveur de prêt opérationnel",
  });
});

app.get("/api/health", (req, res) => {
  const mongodbConnected = mongoose.connection.readyState === 1;

  res.status(mongodbConnected ? 200 : 503).json({
    success: mongodbConnected,
    server: "online",
    mongodb: mongodbConnected ? "connected" : "disconnected",
  });
});

app.use("/api", loanRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route introuvable.",
  });
});

app.use((error, req, res, _next) => {
  console.error("Erreur serveur :", error.message);
  res.status(500).json({
    success: false,
    message: "Erreur serveur.",
  });
});

app.listen(PORT, () => {
  console.log(`LainaSuomi API disponible sur le port ${PORT}`);
});
