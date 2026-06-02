const { supabaseAdmin } = require('../config/supabase');
const { AppError } = require('../utils/AppError');
const { inferNameFromAuthUser, inferProviderFromAuthUser, normalizeProvider } = require('../utils/providers');

const PROFILE_COLUMNS = 'id,email,name,provider,welcome_sent,created_at,last_login_at,updated_at';

async function getAuthUserById(userId) {
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);

  if (error || !data?.user) {
    throw new AppError('Supabase user not found', 404, error?.message);
  }

  return data.user;
}

async function getProfileById(userId) {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new AppError('Failed to fetch profile', 500, error.message);
  }

  return data;
}

async function upsertProfileFromAuthUser(user, providerOverride = undefined) {
  const provider = normalizeProvider(providerOverride || inferProviderFromAuthUser(user));
  const payload = {
    id: user.id,
    email: user.email,
    name: inferNameFromAuthUser(user),
    provider,
    created_at: user.created_at,
    last_login_at: user.last_sign_in_at || null
  };

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select(PROFILE_COLUMNS)
    .single();

  if (error) {
    throw new AppError('Failed to save profile', 500, error.message);
  }

  return data;
}

async function ensureProfile(userId, authUser = undefined, providerOverride = undefined) {
  const existingProfile = await getProfileById(userId);

  if (existingProfile) {
    return existingProfile;
  }

  const user = authUser || (await getAuthUserById(userId));
  return upsertProfileFromAuthUser(user, providerOverride);
}

async function claimWelcomeEmail(userId, authUser = undefined) {
  await ensureProfile(userId, authUser);

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({
      welcome_sent: true,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .eq('welcome_sent', false)
    .select(PROFILE_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new AppError('Failed to update welcome status', 500, error.message);
  }

  if (!data) {
    return {
      claimed: false,
      profile: await getProfileById(userId)
    };
  }

  return {
    claimed: true,
    profile: data
  };
}

async function rollbackWelcomeClaim(userId) {
  const { error } = await supabaseAdmin
    .from('profiles')
    .update({
      welcome_sent: false,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId);

  if (error) {
    console.error('Failed to rollback welcome email claim', error);
  }
}

async function updateLoginActivity(userId, provider, authUser = undefined) {
  const normalizedProvider = normalizeProvider(provider);
  const profile = await ensureProfile(userId, authUser, normalizedProvider);

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({
      provider: normalizedProvider,
      last_login_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', profile.id)
    .select(PROFILE_COLUMNS)
    .single();

  if (error) {
    throw new AppError('Failed to update login activity', 500, error.message);
  }

  return data;
}

module.exports = {
  claimWelcomeEmail,
  ensureProfile,
  getProfileById,
  rollbackWelcomeClaim,
  updateLoginActivity
};
