const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const adminEmail = process.env.ADMIN_EMAIL || "admin@lainasuomi.local";
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email et mot de passe obligatoires.",
      });
    }

    const validPassword = adminPasswordHash
      ? await bcrypt.compare(password, adminPasswordHash)
      : false;

    if (email.trim().toLowerCase() !== adminEmail.toLowerCase() || !validPassword) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect.",
      });
    }

    const token = jwt.sign(
      {
        email: adminEmail,
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "24h",
      }
    );

    res.status(200).json({
      message: "Connexion administrateur réussie.",
      token,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Erreur du serveur.",
    });
  }
};

module.exports = {
  loginAdmin,
};