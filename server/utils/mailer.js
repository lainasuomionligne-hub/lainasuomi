const nodemailer = require("nodemailer");

const mailer =
  process.env.EMAIL_USER && process.env.EMAIL_PASS
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      })
    : null;

const notifyEmail = process.env.EMAIL_NOTIFY_TO || process.env.EMAIL_USER;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendMail({ to, subject, html }) {
  if (!mailer || !to) {
    return;
  }

  try {
    await mailer.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
  } catch (emailError) {
    console.error("Erreur envoi e-mail :", emailError.message);
  }
}

module.exports = {
  escapeHtml,
  notifyEmail,
  sendMail,
};
