const { AppError } = require('../utils/AppError');
const { sendWelcomeEmail } = require('./emailService');
const { claimWelcomeEmail, rollbackWelcomeClaim } = require('./profileService');

async function sendWelcomeForUser(userId, authUser = undefined) {
  const { claimed, profile } = await claimWelcomeEmail(userId, authUser);

  if (!profile) {
    throw new AppError('Profile not found', 404);
  }

  if (!claimed) {
    return { alreadySent: true };
  }

  if (!profile.email) {
    await rollbackWelcomeClaim(userId);
    throw new AppError('Profile email is missing', 422);
  }

  try {
    await sendWelcomeEmail({
      to: profile.email,
      name: profile.name || 'Music Lover'
    });

    return { alreadySent: false };
  } catch (error) {
    await rollbackWelcomeClaim(userId);
    throw error;
  }
}

module.exports = { sendWelcomeForUser };
