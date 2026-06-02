const { timingSafeEqual } = require('crypto');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

function parseBearerToken(header) {
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }

  return header.slice('Bearer '.length).trim();
}

function safeEquals(value, expected) {
  const valueBuffer = Buffer.from(value || '');
  const expectedBuffer = Buffer.from(expected || '');

  if (valueBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(valueBuffer, expectedBuffer);
}

function requireAdminKey(req, res, next) {
  const adminKey = req.get('x-admin-key') || parseBearerToken(req.get('authorization'));

  if (!adminKey || !safeEquals(adminKey, env.ADMIN_API_KEY)) {
    next(new AppError('Unauthorized admin request', 401));
    return;
  }

  next();
}

module.exports = { requireAdminKey };
