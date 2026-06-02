const { transporter } = require('../config/mailer');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const { welcomeEmailTemplate, welcomeEmailText } = require('../templates/welcomeEmail');

async function sendWelcomeEmail({ to, name }) {
  try {
    return await transporter.sendMail({
      from: `"Sonic Vault" <${env.SMTP_FROM}>`,
      to,
      subject: '🎵 Welcome to Sonic Vault',
      html: welcomeEmailTemplate(name),
      text: welcomeEmailText(name)
    });
  } catch (error) {
    throw new AppError('Failed to send welcome email', 502, error.message);
  }
}

async function verifyEmailConnection() {
  return transporter.verify();
}

module.exports = {
  sendWelcomeEmail,
  verifyEmailConnection
};
