const { z } = require('zod');
const { sendWelcomeForUser } = require('../services/welcomeService');

const sendWelcomeSchema = z.object({
  userId: z.string().uuid()
});

async function sendWelcome(req, res) {
  await sendWelcomeForUser(req.body.userId, req.user);
  res.json({ success: true });
}

module.exports = {
  sendWelcome,
  sendWelcomeSchema
};
