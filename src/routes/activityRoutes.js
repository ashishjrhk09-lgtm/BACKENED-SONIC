const express = require('express');
const { trackLogin, trackLoginSchema } = require('../controllers/activityController');
const { asyncHandler } = require('../utils/asyncHandler');
const { requireMatchingUserId, requireSupabaseUser } = require('../middleware/supabaseAuth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/track-login',
  requireSupabaseUser,
  validateBody(trackLoginSchema),
  requireMatchingUserId,
  asyncHandler(trackLogin)
);

module.exports = router;
