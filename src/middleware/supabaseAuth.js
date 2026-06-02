const { supabaseAdmin } = require('../config/supabase');
const { AppError } = require('../utils/AppError');

function getBearerToken(req) {
  const header = req.get('authorization');

  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }

  return header.slice('Bearer '.length).trim();
}

async function requireSupabaseUser(req, res, next) {
  try {
    const token = getBearerToken(req);

    if (!token) {
      throw new AppError('Missing Supabase access token', 401);
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      throw new AppError('Invalid Supabase access token', 401);
    }

    req.user = data.user;
    next();
  } catch (error) {
    next(error);
  }
}

function requireMatchingUserId(req, res, next) {
  if (!req.user || req.user.id !== req.body.userId) {
    next(new AppError('You can only perform this action for your own account', 403));
    return;
  }

  next();
}

module.exports = {
  requireMatchingUserId,
  requireSupabaseUser
};
