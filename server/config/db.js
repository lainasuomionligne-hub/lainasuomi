const mongoose = require("mongoose");

async function connectDB(mongoUri) {
  mongoose.connection.on("error", (error) => {
    console.error("Erreur MongoDB :", error.message);
  });

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connecté");
  } catch (error) {
    console.error("Erreur MongoDB :", error.message);
  }
}

module.exports = connectDB;
