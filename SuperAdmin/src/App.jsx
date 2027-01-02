import React, { useState, useCallback, useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './Routes/AppRoutes'
import { ToastContainer } from './Pages/SharedUI'
import {
  superAdminApi,
  getAuthToken,
  setAuthToken,
  clearAuthToken,
  normalizeTenant,
  normalizePlan,
  normalizeUser,
  normalizePayment,
  normalizeProfile,
  normalizeAuditLog,
  normalizeOverview,
  normalizeReports,
} from './services/api'

const AUTH_STORAGE_KEY = 'pharmasmart_demo_auth'

function loadAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export default function App() {
  const [authUser, setAuthUser] = useState(loadAuthUser)
  const [tenants, setTenants] = useState([])
  const [plans, setPlans] = useState([])
  const [users, setUsers] = useState([])
  const [payments, setPayments] = useState([])
  const [overview, setOverview] = useState({ stats: {}, series: [], planBreakdown: [], recentTenants: [], recentPayments: [] })
  const [reports, setReports] = useState({ summary: {}, planBreakdown: [], monthlyRevenue: [], recentPurchases: [] })
  const [auditLogs, setAuditLogs] = useState([])
  const [platformSettings, setPlatformSettings] = useState(null)
  const [globalSearch, setGlobalSearch] = useState('')
  const [toasts, setToasts] = useState([])
  const [loading, setLoading] = useState(false)

  const addToast = useCallback((message) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const loadBootstrap = useCallback(async () => {
    setLoading(true)
    try {
      const [pharmaciesRes, plansRes, usersRes, paymentsRes, overviewRes, reportsRes, auditRes, settingsRes] =
        await Promise.allSettled([
          superAdminApi.pharmacies(),
          superAdminApi.plans(),
          superAdminApi.users(),
          superAdminApi.payments(),
          superAdminApi.bootstrap(),
          superAdminApi.reports(),
          superAdminApi.auditLogs(),
          superAdminApi.settings(),
        ])

      setTenants(pharmaciesRes.status === 'fulfilled' ? (pharmaciesRes.value.data || []).map(normalizeTenant) : [])
      setPlans(plansRes.status === 'fulfilled' ? (plansRes.value.data || []).map(normalizePlan) : [])
      setUsers(usersRes.status === 'fulfilled' ? (usersRes.value.data || []).map(normalizeUser) : [])
      setPayments(paymentsRes.status === 'fulfilled' ? (paymentsRes.value.data || []).map(normalizePayment) : [])
      if (overviewRes.status === 'fulfilled') {
        setOverview(normalizeOverview(overviewRes.value.data || {}))
      }
      if (reportsRes.status === 'fulfilled') {
        setReports(normalizeReports(reportsRes.value.data || {}))
      }
      if (auditRes.status === 'fulfilled') {
        setAuditLogs((auditRes.value.data || []).map(normalizeAuditLog))
      }
      if (settingsRes.status === 'fulfilled') {
        setPlatformSettings(settingsRes.value.data || null)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const onFocus = () => {
      if (getAuthToken()) loadBootstrap().catch(() => {})
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [loadBootstrap])

  useEffect(() => {
    if (!getAuthToken()) return
    let active = true
    superAdminApi.profile()
      .then((data) => {
        if (!active) return
        const profile = normalizeProfile(data.profile || data.superAdmin)
        setAuthUser(profile)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile))
        loadBootstrap().catch(() => {})
      })
      .catch(() => {
        if (!active) return
        clearAuthToken()
        localStorage.removeItem(AUTH_STORAGE_KEY)
        setAuthUser(null)
      })
    return () => {
      active = false
    }
  }, [loadBootstrap])

  const handleLogin = useCallback(
    async (payload) => {
      const data = payload.mode === 'signup'
        ? await superAdminApi.signup({ name: payload.name, email: payload.email, password: payload.password })
        : await superAdminApi.login({ email: payload.email, password: payload.password })

      setAuthToken(data.token)
      const profile = normalizeProfile(data.profile || data.superAdmin || payload)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile))
      setAuthUser(profile)
      addToast(`Welcome back, ${profile.name}`)
      await loadBootstrap().catch(() => {})
      return profile
    },
    [addToast, loadBootstrap]
  )

  const handleLogout = useCallback(() => {
    clearAuthToken()
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setAuthUser(null)
    addToast('Logged out successfully')
  }, [addToast])

  const handleProfileUpdate = useCallback((profile) => {
    setAuthUser(profile)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile))
  }, [])

  return (
    <BrowserRouter>
      <AppRoutes
        authUser={authUser}
        onProfileUpdate={handleProfileUpdate}
        onLogin={handleLogin}
        onLogout={handleLogout}
        tenants={tenants}
        setTenants={setTenants}
        plans={plans}
        setPlans={setPlans}
        users={users}
        setUsers={setUsers}
        payments={payments}
        setPayments={setPayments}
        overview={overview}
        reports={reports}
        auditLogs={auditLogs}
        platformSettings={platformSettings}
        globalSearch={globalSearch}
        setGlobalSearch={setGlobalSearch}
        loading={loading}
        onToast={addToast}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </BrowserRouter>
  )
}
