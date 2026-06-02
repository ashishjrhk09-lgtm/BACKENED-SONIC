const { z } = require('zod');
const { updateLoginActivity } = require('../services/profileService');

const trackLoginSchema = z.object({
  userId: z.string().uuid(),
  provider: z.string().min(1).max(50).default('email')
});

async function trackLogin(req, res) {
  const profile = await updateLoginActivity(req.body.userId, req.body.provider, req.user);

  res.json({
    success: true,
    user: {
      id: profile.id,
      email: profile.email,
      provider: profile.provider,
      lastLogin: profile.last_login_at
    }
  });
}

module.exports = {
  trackLogin,
  trackLoginSchema
};
