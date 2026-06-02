const { getAdminStats, listAdminUsers } = require('../services/adminService');

async function getStats(req, res) {
  const stats = await getAdminStats();
  res.json({ success: true, stats });
}

async function getUsers(req, res) {
  const users = await listAdminUsers({
    page: req.query.page,
    limit: req.query.limit
  });

  res.json({ success: true, ...users });
}

module.exports = {
  getStats,
  getUsers
};
