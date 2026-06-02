const { supabaseAdmin } = require('../config/supabase');
const { AppError } = require('../utils/AppError');
const { startOfUtcDay, startOfUtcMonth, startOfUtcWeek } = require('../utils/dates');

async function countProfiles(applyFilters = (query) => query) {
  const query = applyFilters(supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }));
  const { count, error } = await query;

  if (error) {
    throw new AppError('Failed to calculate admin stats', 500, error.message);
  }

  return count || 0;
}

async function getAdminStats() {
  const now = new Date();
  const [totalUsers, totalGoogleUsers, totalEmailUsers, welcomeEmailsSent, newUsersToday, newUsersThisWeek, newUsersThisMonth] =
    await Promise.all([
      countProfiles(),
      countProfiles((query) => query.eq('provider', 'google')),
      countProfiles((query) => query.eq('provider', 'email')),
      countProfiles((query) => query.eq('welcome_sent', true)),
      countProfiles((query) => query.gte('created_at', startOfUtcDay(now))),
      countProfiles((query) => query.gte('created_at', startOfUtcWeek(now))),
      countProfiles((query) => query.gte('created_at', startOfUtcMonth(now)))
    ]);

  return {
    totalUsers,
    totalGoogleUsers,
    totalEmailUsers,
    welcomeEmailsSent,
    newUsersToday,
    newUsersThisWeek,
    newUsersThisMonth
  };
}

async function listAdminUsers({ page = 1, limit = 50 } = {}) {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const from = (safePage - 1) * safeLimit;
  const to = from + safeLimit - 1;

  const { data, error, count } = await supabaseAdmin
    .from('profiles')
    .select('id,email,name,provider,created_at,last_login_at,welcome_sent', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw new AppError('Failed to fetch admin users', 500, error.message);
  }

  return {
    users: (data || []).map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      provider: user.provider,
      createdAt: user.created_at,
      lastLogin: user.last_login_at,
      welcomeSent: user.welcome_sent
    })),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / safeLimit)
    }
  };
}

module.exports = {
  getAdminStats,
  listAdminUsers
};
