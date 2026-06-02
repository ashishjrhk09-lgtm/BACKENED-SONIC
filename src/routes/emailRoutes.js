const express = require('express');
const { sendWelcome, sendWelcomeSchema } = require('../controllers/emailController');
const { asyncHandler } = require('../utils/asyncHandler');
const { emailLimiter } = require('../middleware/rateLimiters');
const { requireMatchingUserId, requireSupabaseUser } = require('../middleware/supabaseAuth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/send-welcome',
  emailLimiter,
  requireSupabaseUser,
  validateBody(sendWelcomeSchema),
  requireMatchingUserId,
  asyncHandler(sendWelcome)
);

module.exports = router;
