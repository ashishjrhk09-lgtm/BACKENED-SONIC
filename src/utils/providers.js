const EMAIL_PROVIDERS = new Set(['email', 'password', 'magiclink', 'otp', 'mail']);

function normalizeProvider(provider) {
  const value = String(provider || 'email').trim().toLowerCase();

  if (value === 'google') {
    return 'google';
  }

  if (EMAIL_PROVIDERS.has(value)) {
    return 'email';
  }

  return value.slice(0, 50) || 'email';
}

function inferProviderFromAuthUser(user) {
  return normalizeProvider(
    user?.app_metadata?.provider ||
      user?.app_metadata?.providers?.[0] ||
      user?.identities?.[0]?.provider ||
      'email'
  );
}

function inferNameFromAuthUser(user) {
  return (
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.user_metadata?.display_name ||
    user?.identities?.[0]?.identity_data?.full_name ||
    user?.identities?.[0]?.identity_data?.name ||
    null
  );
}

module.exports = {
  inferNameFromAuthUser,
  inferProviderFromAuthUser,
  normalizeProvider
};
