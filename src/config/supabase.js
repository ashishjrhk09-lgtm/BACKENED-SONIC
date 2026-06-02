const { createClient } = require('@supabase/supabase-js');
const { env } = require('./env');

const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    detectSessionInUrl: false,
    persistSession: false
  },
  global: {
    headers: {
      'X-Client-Info': 'sonic-vault-backend'
    }
  }
});

module.exports = { supabaseAdmin };
