const TOKEN_KEY = 'pharmora_admin_token'
const ADMIN_KEY = 'pharmora_admin_user'
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setAuthSession(token, admin, pharmacy) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (admin || pharmacy) localStorage.setItem(ADMIN_KEY, JSON.stringify({ admin, pharmacy }))
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(ADMIN_KEY)
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(ADMIN_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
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

export const adminApi = {
  login: (payload) => apiRequest('/api/admin/login', { method: 'POST', body: payload, auth: false }),
  bundle: () => apiRequest('/api/admin/dashboard/bundle'),
  updateProfile: (payload) => apiRequest('/api/admin/profile', { method: 'PUT', body: payload }),
  changePassword: (payload) => apiRequest('/api/admin/change-password', { method: 'POST', body: payload }),
  createMedicine: (payload) => apiRequest('/api/medicines', { method: 'POST', body: payload }),
  adjustStock: (id, quantity) => apiRequest(`/api/medicines/${id}/adjust-stock`, { method: 'PATCH', body: { quantity } }),
  createCustomer: (payload) => apiRequest('/api/customers', { method: 'POST', body: payload }),
  createSale: (payload) => apiRequest('/api/sales', { method: 'POST', body: payload }),
  publicPlans: () => apiRequest('/api/pharmacy/public-plans', { auth: false }),
  mySubscription: () => apiRequest('/api/pharmacy/subscription'),
  renewSubscription: (plan) => apiRequest('/api/pharmacy/subscription/renew', { method: 'POST', body: { plan } }),
}

