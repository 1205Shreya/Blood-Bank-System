/**
 * public/js/api.js — Centralised HTTP client for LifeFlow API
 */
// API base: allow runtime override via `window.__LIFEFLOW_API_BASE`.
// Fallback: use same hostname with backend port 5000 (works for localhost/127.0.0.1).
const API_BASE = window.__LIFEFLOW_API_BASE || `${location.protocol}//${location.hostname}:5000/api`;

/* ── Token helpers ──────────────────────────────────────────────────────── */
const Auth = {
  getToken : ()       => localStorage.getItem('lf_token'),
  getUser  : ()       => JSON.parse(localStorage.getItem('lf_user') || 'null'),
  setSession: (token, user) => {
    localStorage.setItem('lf_token', token);
    localStorage.setItem('lf_user',  JSON.stringify(user));
  },
  clearSession: () => {
    localStorage.removeItem('lf_token');
    localStorage.removeItem('lf_user');
  },
  isLoggedIn  : ()    => !!localStorage.getItem('lf_token'),
  hasRole     : (roleOrRoles)=> {
    const u = Auth.getUser();
    if (!u) return false;
    if (Array.isArray(roleOrRoles)) return roleOrRoles.includes(u.role);
    return u.role === roleOrRoles;
  },
  requireAuth : (redirect = '../pages/login.html') => {
    if (!Auth.isLoggedIn()) { window.location.href = redirect; return false; }
    return true;
  },
  requireRole : (roleOrRoles, redirect = '../pages/login.html') => {
    if (!Auth.hasRole(roleOrRoles)) { window.location.href = redirect; return false; }
    return true;
  }
};

/* ── Core request ───────────────────────────────────────────────────────── */
async function apiRequest(method, endpoint, data = null) {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (data && method !== 'GET') options.body = JSON.stringify(data);

  try {
    const res    = await fetch(`${API_BASE}${endpoint}`, options);
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || `HTTP ${res.status}`);
    return result;
  } catch (err) {
    // Re-throw so callers can handle
    throw err;
  }
}

/* ── Convenience wrappers ───────────────────────────────────────────────── */
const API = {
  get   : (ep)         => apiRequest('GET',    ep),
  post  : (ep, data)   => apiRequest('POST',   ep, data),
  put   : (ep, data)   => apiRequest('PUT',    ep, data),
  delete: (ep)         => apiRequest('DELETE', ep),

  /* Auth */
  login    : (d)      => API.post('/auth/login',    d),
  register : (d)      => API.post('/auth/register', d),
  getMe    : ()       => API.get('/auth/me'),

  /* Donors */
  getDonors      : (q = '')   => API.get(`/donors${q}`),
  getDonor       : (id)       => API.get(`/donors/${id}`),
  getMyDonorProfile: ()       => API.get('/donors/me'),
  createDonor    : (d)        => API.post('/donors', d),
  updateDonor    : (id, d)    => API.put(`/donors/${id}`, d),
  updateMyDonorProfile: (d)   => API.put('/donors/me', d),
  deleteDonor    : (id)       => API.delete(`/donors/${id}`),
  searchDonors   : (bg)       => API.get(`/donors/search/bloodgroup?bloodGroup=${encodeURIComponent(bg)}`),

  /* Donations */
  getDonations   : (q = '')   => API.get(`/donations${q}`),
  getDonation    : (id)       => API.get(`/donations/${id}`),
  createDonation : (d)        => API.post('/donations', d),
  updateScreening: (id, d)    => API.put(`/donations/${id}/screening`, d),
  getDonorDonations: (donorId)=> API.get(`/donations/donor/${donorId}`),
  getDonationsByDonor: (donorId) => API.get(`/donations/donor/${donorId}`),

  /* Stock */
  getStock       : ()         => API.get('/stock'),
  updateStock    : (bg, d)    => API.put(`/stock/${encodeURIComponent(bg)}`, d),
  getLowStock    : ()         => API.get('/stock/alerts/low'),


  /* Reports */
  getPublicStats       : ()       => API.get('/reports/public-stats'),
  getStats             : ()       => API.get('/stats'),
  getDashboardStats    : ()       => API.get('/reports/dashboard'),
  getBloodDistribution : ()       => API.get('/reports/blood-distribution'),
  getMonthlyDonations  : (year)   => API.get(`/reports/monthly-donations?year=${year}`),
  getBloodUsage        : ()       => API.get('/reports/blood-usage'),
  getFullReport        : (params = '') => {
    if (typeof params === 'string') return API.get(`/reports/full${params}`);
    const query = new URLSearchParams();
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    if (params.type) query.set('type', params.type);
    const q = query.toString();
    return API.get(`/reports/full${q ? `?${q}` : ''}`);
  },

  /* Requests */
  getRequests   : (q = '')   => API.get(`/requests${q}`),
  getRequest    : (id)       => API.get(`/requests/${id}`),
  getRecentRequests: ()      => API.get('/requests?limit=5'),
  submitRequest : (d)        => API.post('/requests', d),
  updateRequestStatus: (id, s) => API.put(`/requests/${id}/status`, { status: s }),
  issueBlood    : (id)       => API.post(`/requests/${id}/issue`),
  getIssues     : ()         => API.get('/requests/issues/all')
};

/* ── Toast notification ─────────────────────────────────────────────────── */
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container') ||
    (() => {
      const el = document.createElement('div');
      el.id = 'toast-container';
      el.className = 'toast-container position-fixed top-0 end-0 p-3';
      document.body.appendChild(el);
      return el;
    })();

  const id   = 'toast-' + Date.now();
  const icon = type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : 'info-circle';
  const html = `
    <div id="${id}" class="toast align-items-center text-bg-${type} border-0" role="alert">
      <div class="d-flex">
        <div class="toast-body">
          <i class="fas fa-${icon} me-2"></i>${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>`;
  container.insertAdjacentHTML('beforeend', html);
  const toastEl = document.getElementById(id);
  const toast   = new bootstrap.Toast(toastEl, { delay: 3500 });
  toast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/* ── Format helpers ─────────────────────────────────────────────────────── */
const Fmt = {
  date : (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—',
  datetime: (d) => d ? new Date(d).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—',
  statusBadge: (s) => {
    const map = {
      Passed   : 'badge-passed',
      Failed   : 'badge-failed'
    };
    return `<span class="badge-status ${map[s] || 'badge-pending'}">${s}</span>`;
  },
  bloodBadge: (bg) => `<span class="badge-blood">${bg}</span>`,
  urgencyBadge: (u) => {
    const map = { Critical: 'bg-danger', Urgent: 'bg-warning text-dark', Normal: 'bg-info text-dark' };
    return `<span class="badge ${map[u] || 'bg-secondary'}">${u}</span>`;
  },
  reqStatusBadge: (s) => {
    const map = { Pending: 'bg-secondary', Approved: 'bg-success', Issued: 'bg-info', Rejected: 'bg-danger' };
    return `<span class="badge ${map[s] || 'bg-secondary'}">${s}</span>`;
  }
};
