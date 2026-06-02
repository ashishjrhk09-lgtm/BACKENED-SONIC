const keyForm = document.querySelector('#key-form');
const keyInput = document.querySelector('#admin-key');
const refreshButton = document.querySelector('#refresh');
const statusEl = document.querySelector('#status');
const usersTable = document.querySelector('#users-table');
const paginationEl = document.querySelector('#pagination');

const statIds = [
  'totalUsers',
  'totalGoogleUsers',
  'totalEmailUsers',
  'welcomeEmailsSent',
  'newUsersToday',
  'newUsersThisWeek',
  'newUsersThisMonth'
];

keyInput.value = localStorage.getItem('sonicVaultAdminKey') || '';

keyForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  localStorage.setItem('sonicVaultAdminKey', keyInput.value.trim());
  await loadDashboard();
});

refreshButton.addEventListener('click', loadDashboard);

if (keyInput.value) {
  loadDashboard();
}

async function loadDashboard() {
  const adminKey = keyInput.value.trim();

  if (!adminKey) {
    setStatus('Enter your admin key to load dashboard data.', false);
    return;
  }

  setStatus('Loading dashboard data...', false);

  try {
    const [statsResponse, usersResponse] = await Promise.all([
      fetchJson('/api/admin/stats', adminKey),
      fetchJson('/api/admin/users?limit=50', adminKey)
    ]);

    renderStats(statsResponse.stats);
    renderUsers(usersResponse.users);
    renderPagination(usersResponse.pagination);
    setStatus('Dashboard is up to date.', true);
  } catch (error) {
    setStatus(error.message, false);
  }
}

async function fetchJson(url, adminKey) {
  const response = await fetch(url, {
    headers: {
      'x-admin-key': adminKey
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

function renderStats(stats = {}) {
  statIds.forEach((id) => {
    document.querySelector(`#${id}`).textContent = Number(stats[id] || 0).toLocaleString();
  });
}

function renderUsers(users = []) {
  if (!users.length) {
    usersTable.innerHTML = '<tr><td colspan="6">No users found.</td></tr>';
    return;
  }

  usersTable.innerHTML = users
    .map(
      (user) => `<tr>
        <td>${escapeHtml(user.email || '-')}</td>
        <td>${escapeHtml(user.name || '-')}</td>
        <td><span class="pill">${escapeHtml(user.provider || 'email')}</span></td>
        <td>${formatDate(user.createdAt)}</td>
        <td>${formatDate(user.lastLogin)}</td>
        <td class="${user.welcomeSent ? 'yes' : 'no'}">${user.welcomeSent ? 'Sent' : 'Pending'}</td>
      </tr>`
    )
    .join('');
}

function renderPagination(pagination = {}) {
  paginationEl.textContent = `${pagination.total || 0} users`;
}

function formatDate(value) {
  if (!value) {
    return '-';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function setStatus(message, isSuccess) {
  statusEl.textContent = message;
  statusEl.style.color = isSuccess ? 'var(--good)' : 'var(--muted)';
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
