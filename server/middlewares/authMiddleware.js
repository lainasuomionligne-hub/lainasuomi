const jwt = require("jsonwebtoken");

const verifyAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Accès refusé. Token manquant.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Accès refusé. Token invalide.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Accès réservé à l'administrateur.",
      });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    console.error("❌ Erreur authentification :", error);

    return res.status(401).json({
      message: "Token invalide ou expiré.",
    });
  }
};

module.exports = verifyAdmin;