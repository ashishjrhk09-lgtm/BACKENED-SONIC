const express = require('express');
const { getStats, getUsers } = require('../controllers/adminController');
const { adminLimiter } = require('../middleware/rateLimiters');
const { requireAdminKey } = require('../middleware/adminAuth');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.use(adminLimiter);
router.use(requireAdminKey);

router.get('/stats', asyncHandler(getStats));
router.get('/users', asyncHandler(getUsers));

module.exports = router;
