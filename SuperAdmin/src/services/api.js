const TOKEN_KEY = 'pharmasmart_token'
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function parseJson(res) {
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    return { success: false, message: text || 'Invalid server response' }
  }
}

export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getAuthToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    cache: 'no-store',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const data = await parseJson(res)
  if (!res.ok || data?.success === false) {
    const err = new Error(data?.message || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

async function uploadImage(path, file) {
  const headers = { 'Content-Type': file.type }
  const token = getAuthToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers,
    body: file,
  })
  const data = await parseJson(res)
  if (!res.ok || data?.success === false) {
    const err = new Error(data?.message || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

const PLAN_KEY_TO_UI = { free_trial: 'Starter', monthly: 'Growth', yearly: 'Enterprise' }
const PLAN_TYPE_TO_UI = PLAN_KEY_TO_UI
const PLAN_COLORS = ['bg-teal-600', 'bg-sky-600', 'bg-indigo-600', 'bg-emerald-600', 'bg-cyan-600', 'bg-amber-600', 'bg-violet-600', 'bg-rose-600']

const STATUS_TO_UI = {
  active: 'Active',
  pending_payment: 'Pending',
  pending: 'Pending',
  suspended: 'Suspended',
  expired: 'Expired',
  draft: 'Pending',
}

const formatDate = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toISOString().slice(0, 10)
}

const formatDateTime = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const initialsOf = (name = '', fallback = 'PX') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return fallback
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const keyOf = (p) => String(p?.key || p?._id || p?.id || '')

export const normalizePlanName = (plan) => {
  if (!plan) return 'Starter'
  const p = typeof plan === 'string' ? { key: plan, name: plan } : plan
  if (PLAN_KEY_TO_UI[p.key]) return PLAN_KEY_TO_UI[p.key]
  if (PLAN_TYPE_TO_UI[p.planType]) return PLAN_TYPE_TO_UI[p.planType]
  if (['Starter', 'Growth', 'Enterprise'].includes(p.name)) return p.name
  if (p.monthlyPrice === 499 || p.amount === 499) return 'Enterprise'
  if (p.monthlyPrice === 199 || p.amount === 199) return 'Growth'
  return 'Starter'
}

export const normalizeTenant = (p, index = 0) => ({
  id: `TEN-${String(p._id || p.id || index + 1041).slice(-4).toUpperCase()}`,
  _id: p._id || p.id,
  name: p.name || 'Unknown Pharmacy',
  domain: p.subdomain || '',
  owner: p.ownerName || p.owner || '',
  email: p.email || '',
  phone: p.phone || '',
  city: p.city || '—',
  plan: normalizePlanName(p.subscription || p),
  branches: Number(p.branches) || 1,
  users: Number(p.users) || 1,
  mrr: Number(p.subscription?.amount ?? p.amount ?? 0),
  status: STATUS_TO_UI[p.status] || 'Active',
  dbStatus: p.status,
  joinedDate: formatDate(p.createdAt),
  lastBilling: formatDate(p.subscription?.verifiedAt || p.subscription?.updatedAt),
  prescriptionsMonth: Number(p.prescriptionsMonth) || 0,
  initials: initialsOf(p.name, 'PX'),
  color: PLAN_COLORS[index % PLAN_COLORS.length],
})

export const normalizePlan = (p, index = 0) => ({
  id: p._id || p.id || keyOf(p),
  key: p.key,
  planType: p.planType || (['free_trial', 'monthly', 'yearly'].includes(p.key) ? p.key : 'monthly'),
  name: normalizePlanName(p),
  planName: p.name || '',
  tagline: p.tagline || 'Custom pharmacy tier',
  monthlyPrice: Number(p.monthlyPrice ?? p.amount ?? 0),
  annualPrice: Number(p.annualPrice ?? Math.round(Number(p.monthlyPrice ?? p.amount ?? 0) * 0.8)),
  durationDays: Number(p.durationDays) || ({ free_trial: 14, monthly: 30, yearly: 365 }[p.planType || p.key] || 30),
  branchesLimit: p.branchesLimit || 'Flexible branches',
  usersLimit: p.usersLimit || 'Flexible staff users',
  storage: p.storage || 'Standard cloud storage',
  isActive: p.isActive !== false,
  sortOrder: Number(p.sortOrder) || 0,
  activeTenants: Number(p.activeTenants) || 0,
  popular: Boolean(p.popular),
  accent: ['border-slate-200', 'border-teal-500 ring-2 ring-teal-500/15', 'border-sky-300'][index % 3],
  badge: ['bg-slate-100 text-slate-700', 'bg-teal-50 text-teal-700', 'bg-sky-50 text-sky-700'][index % 3],
  features: Array.isArray(p.features) && p.features.length ? p.features : ['POS & e-Prescription Billing', 'Batch & Expiry Tracking'],
})

export const normalizeUser = (u, index = 0) => ({
  id: u._id || u.id || `USR-${String(index + 1).padStart(3, '0')}`,
  _id: u._id || u.id,
  name: u.name || 'Unknown User',
  email: u.email || '',
  role: u.invitedRole || (u.role === 'superadmin' ? 'Super Admin' : 'Tenant Owner'),
  tenant: u.pharmacyId?.name || 'PharmaSmart HQ',
  pharmacyId: u.pharmacyId?._id || u.pharmacyId,
  lastActive: u.lastLogin ? formatDateTime(u.lastLogin) : (u.isActive ? 'Active' : 'Pending invite'),
  twoFactor: Boolean(u.twoFactor),
  status: u.status || (u.isActive ? 'Active' : 'Suspended'),
})

export const normalizePayment = (p, index = 0) => ({
  id: p.id || p.paymentId || `INV-${String(index + 8841)}`,
  tenant: p.tenant || 'Unknown Pharmacy',
  tenantId: p.tenantId || p.pharmacyId || '',
  subscriptionId: p.subscriptionId,
  plan: normalizePlanName(p),
  amount: Number(p.amount) || 0,
  date: formatDate(p.date || p.createdAt),
  method: p.method || p.paymentGateway || 'Online Payment',
  status: p.status || 'Pending',
  rawStatus: p.paymentStatus || '',
})

export const normalizeProfile = (sa = {}) => ({
  fullName: sa.fullName || sa.name || 'Super Admin',
  name: sa.name || sa.fullName || 'Super Admin',
  email: sa.email || '',
  mobile: sa.mobile || sa.phone || '',
  gender: sa.gender || 'Male',
  avatar: sa.avatar || '',
  adminId: sa.adminId || 'SA-0001',
  role: sa.role || 'Super Admin',
  status: sa.status || 'Active',
  createdAt: formatDate(sa.createdAt),
})

export const normalizeAuditLog = (l, index = 0) => ({
  id: l._id || l.id || `AUD-${901 + index}`,
  actor: l.actorName || l.actor || 'Super Admin',
  action: l.action || '',
  target: l.target || '',
  ip: l.ip || 'System',
  timestamp: formatDateTime(l.createdAt || l.timestamp),
  severity: l.severity || 'Info',
})

export const normalizeOverview = (data = {}) => ({
  stats: data.stats || {},
  series: (data.series || []).map((s) => ({ label: s.label, revenue: Number(s.revenue) || 0, tenants: Number(s.tenants) || 0 })),
  planBreakdown: (data.planBreakdown || []).map((p) => ({
    plan: normalizePlanName(p.plan),
    key: p.plan,
    count: Number(p.count) || 0,
    active: Number(p.active) || 0,
    revenue: Number(p.revenue) || 0,
  })),
  recentTenants: (data.recentTenants || []).map((t, i) => normalizeTenant(t, i)),
  recentPayments: (data.recentPayments || []).map((p, i) => normalizePayment(p, i)),
})

export const normalizeReports = (data = {}) => ({
  summary: {
    totalRevenue: Number(data.summary?.totalRevenue) || 0,
    paidCount: Number(data.summary?.paidCount) || 0,
    pendingCount: Number(data.summary?.pendingCount) || 0,
    failedCount: Number(data.summary?.failedCount) || 0,
    activeCount: Number(data.summary?.activeCount) || 0,
    totalPurchases: Number(data.summary?.totalPurchases) || 0,
  },
  planBreakdown: (data.planBreakdown || []).map((p) => ({
    plan: normalizePlanName(p.plan),
    key: p.plan,
    count: Number(p.count) || 0,
    revenue: Number(p.revenue) || 0,
    active: Number(p.active) || 0,
  })),
  monthlyRevenue: (data.monthlyRevenue || []).map((m) => ({ label: m.label, revenue: Number(m.revenue) || 0, payments: Number(m.payments) || 0 })),
  recentPurchases: (data.recentPurchases || []).map((p, i) => ({
    id: p.id || `SUB-${i}`,
    tenant: p.tenant || 'Unknown Pharmacy',
    plan: normalizePlanName(p.plan),
    amount: Number(p.amount) || 0,
    status: p.status || 'Pending',
    method: p.paymentGateway || p.method || 'Online Payment',
    date: formatDate(p.date),
  })),
})

export const superAdminApi = {
  login: (payload) => apiRequest('/api/super-admin/auth/login', { method: 'POST', body: payload, auth: false }),
  signup: (payload) => apiRequest('/api/super-admin/auth/create', { method: 'POST', body: payload, auth: false }),
  profile: () => apiRequest('/api/super-admin/auth/profile'),
  uploadProfileAvatar: (file) => uploadImage('/api/super-admin/auth/profile/avatar', file),
  updateProfile: (payload) => apiRequest('/api/super-admin/auth/profile', { method: 'PATCH', body: payload }),
  changePassword: (payload) => apiRequest('/api/super-admin/auth/change-password', { method: 'POST', body: payload }),
  bootstrap: () => apiRequest('/api/super-admin/dashboard/overview'),
  stats: () => apiRequest('/api/super-admin/dashboard/stats'),
  reports: () => apiRequest('/api/super-admin/reports/summary'),
  pharmacies: () => apiRequest('/api/super-admin/pharmacies'),
  createPharmacy: (payload) => apiRequest('/api/super-admin/pharmacies', { method: 'POST', body: payload }),
  updatePharmacyStatus: (id, status) => apiRequest(`/api/super-admin/pharmacies/${id}/status`, { method: 'PATCH', body: { status } }),
  deletePharmacy: (id) => apiRequest(`/api/super-admin/pharmacies/${id}`, { method: 'DELETE' }),
  plans: () => apiRequest('/api/super-admin/plans'),
  createPlan: (payload) => apiRequest('/api/super-admin/plans', { method: 'POST', body: payload }),
  updatePlan: (id, payload) => apiRequest(`/api/super-admin/plans/${id}`, { method: 'PATCH', body: payload }),
  deletePlan: (id) => apiRequest(`/api/super-admin/plans/${id}`, { method: 'DELETE' }),
  users: () => apiRequest('/api/super-admin/users'),
  inviteUser: (payload) => apiRequest('/api/super-admin/users', { method: 'POST', body: payload }),
  updateUserStatus: (id, isActive) => apiRequest(`/api/super-admin/users/${id}/status`, { method: 'PATCH', body: { isActive } }),
  payments: () => apiRequest('/api/super-admin/payments'),
  updatePaymentStatus: (id, status) => apiRequest(`/api/super-admin/payments/${id}/status`, { method: 'PATCH', body: { status } }),
  deletePayment: (id) => apiRequest(`/api/super-admin/payments/${id}`, { method: 'DELETE' }),
  settings: () => apiRequest('/api/super-admin/settings'),
  updateSettings: (payload) => apiRequest('/api/super-admin/settings', { method: 'PATCH', body: payload }),
  auditLogs: () => apiRequest('/api/super-admin/audit-logs?limit=50'),
}
