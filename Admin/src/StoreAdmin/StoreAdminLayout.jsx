import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  Gem,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ReceiptText,
  Search,
  Settings as SettingsIcon,
  User,
  Users,
  X,
} from 'lucide-react'
import BrandLogo from '../Components/BrandLogo'
import Dashboard from './Pages/Dashboard'
import Billing from './Pages/Billing'
import MedicinesStock from './Pages/MedicinesStock'
import Customers from './Pages/Customers'
import Reports from './Pages/Reports'
import Website from './Pages/Website'
import Enquiries from './Pages/Enquiries'
import Settings from './Pages/Settings'
import Profile from './Pages/Profile'
import {
  INITIAL_CUSTOMERS,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_STORE,
} from './data/mockData'
import { loadStoreData, saveMedicinesData, saveStoreData } from '../PublicSite/storeStorage'
import { adminApi, clearAuthSession, getAuthToken } from './services/api'

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'billing', label: 'Billing', icon: ReceiptText },
  { id: 'medicines', label: 'Medicines & Stock', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'enquiries', label: 'Contact Enquiries', icon: MessageSquareText },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'website', label: 'Website', icon: Globe },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  { id: 'profile', label: 'Profile', icon: User },
]

const EMPTY_STORE = {
  ...INITIAL_STORE,
  name: 'Pharmacy',
  owner: 'Admin',
  initials: 'PH',
  ownerInitials: 'A',
  subdomain: '',
  domain: '',
  email: '',
  phone: '',
  drugLicense: '',
  gstNumber: '',
  address: '',
  whatsapp: '',
  trialDaysLeft: 0,
}

const StoreAdminLayout = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [showNotif, setShowNotif] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const [store, setStore] = useState(EMPTY_STORE)
  const [medicines, setMedicines] = useState([])
  const [customers, setCustomers] = useState([])
  const [invoices, setInvoices] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [stats, setStats] = useState(null)
  const [salesTrends, setSalesTrends] = useState(null)
  const [loading, setLoading] = useState(true)
  const [planGate, setPlanGate] = useState({ open: false, message: '' })
  const [plans, setPlans] = useState([])
  const [subscriptionInfo, setSubscriptionInfo] = useState(null)
  const [renewingPlan, setRenewingPlan] = useState('')

  useEffect(() => {
    let mounted = true
    const load = async () => {
      const token = getAuthToken()
      if (!token) {
        navigate('/', { replace: true })
        return
      }
      try {
        setLoading(true)
        const data = await adminApi.bundle()
        if (!mounted) return
        setStore((prev) => ({ ...prev, ...data.store }))
        setMedicines(data.medicines || [])
        setCustomers(data.customers || [])
        setInvoices(data.invoices || [])
        const enquiryData = await adminApi.getEnquiries()
        if (!mounted) return
        setEnquiries(enquiryData.data || [])
        setStats(data.stats || null)
        setSalesTrends(data.salesTrends || null)
        if (data.store) saveStoreData({ ...loadStoreData(data.store.subdomain || INITIAL_STORE.subdomain), ...data.store })
        if (data.store?.subdomain) saveMedicinesData(data.store.subdomain, data.medicines || [])
        const lowCount = data.stats?.lowStockMedicines || 0
        const outCount = data.stats?.outOfStockCount || 0
        const sysNotes = []
        if (lowCount > 0) sysNotes.push({ id: 'sys-low', title: `Low stock: ${lowCount} medicines`, desc: `${outCount} out of stock. Review Medicines & Stock.`, time: 'Now', type: 'alert', unread: true })
        if (data.subscription && data.subscription.daysRemaining <= 7) sysNotes.push({ id: 'sys-sub', title: 'Subscription reminder', desc: `${data.subscription.daysRemaining} day(s) remaining on ${data.subscription.plan}.`, time: 'Now', type: 'info', unread: true })
        setNotifications((prev) => {
          const keep = prev.filter((n) => !String(n.id).startsWith('sys-'))
          return [...sysNotes, ...keep].slice(0, 12)
        })
      } catch (err) {
        if (err?.status === 401) {
          clearAuthSession()
          navigate('/', { replace: true })
          return
        }
        if (err?.status === 403) {
          const msg = err?.data?.message || err?.message || ''
          if (msg.toLowerCase().includes('subscription') || msg.toLowerCase().includes('renew') || msg.toLowerCase().includes('plan') || msg.toLowerCase().includes('expired')) {
            if (mounted) {
              setPlanGate({ open: true, message: msg })
              try { const sub = await adminApi.mySubscription(); if (mounted) setSubscriptionInfo(sub.subscription || null) } catch {}
              try { const pl = await adminApi.publicPlans(); if (mounted) setPlans((pl.data || []).filter(x=>x.isActive !== false).sort((x,y)=>Number(x.sortOrder??0)-Number(y.sortOrder??0))) } catch {}
            }
            return
          }
          clearAuthSession()
          navigate('/', { replace: true })
          return
        }
        setNotifications((prev) => [{ id: `err-${Date.now()}`, title: 'Could not load dashboard data', desc: err?.message || 'Check backend connection.', time: 'Now', type: 'alert', unread: true }, ...prev].slice(0, 12))
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [navigate])

  const unreadCount = notifications.filter((n) => n.unread).length
  const currentMenu = MENU_ITEMS.find((item) => item.id === activeTab) || MENU_ITEMS[0]

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return null
    return {
      medicines: medicines
        .filter((m) => (m.name || '').toLowerCase().includes(q) || (m.brand || '').toLowerCase().includes(q))
        .slice(0, 3),
      customers: customers
        .filter((c) => (c.name || '').toLowerCase().includes(q) || (c.phone || '').includes(q))
        .slice(0, 3),
      invoices: invoices
        .filter((i) => (i.id || '').toLowerCase().includes(q) || (i.customerName || '').toLowerCase().includes(q))
        .slice(0, 2),
    }
  }, [globalSearch, medicines, customers, invoices])

  const refreshBundle = async () => {
    const data = await adminApi.bundle()
    setStore((prev) => ({ ...prev, ...data.store }))
    setMedicines(data.medicines || [])
    setCustomers(data.customers || [])
    setInvoices(data.invoices || [])
    setStats(data.stats || null)
    setSalesTrends(data.salesTrends || null)
    if (data.store?.subdomain) saveMedicinesData(data.store.subdomain, data.medicines || [])
    return data
  }

  const handleUpdateStore = async (patch) => {
    const prev = store
    const next = { ...prev, ...patch }
    setStore(next)
    try {
      const payload = {
        name: next.name,
        ownerName: next.owner || next.ownerName,
        phone: next.phone,
        avatar: next.avatar || '',
        drugLicense: next.drugLicense,
        gstNumber: next.gstNumber,
        address: next.address,
        website: {
          ...(prev.website || {}),
          name: next.websiteName || next.name,
          logo: next.logo || '',
          tagline: next.tagline,
          whatsapp: next.whatsapp,
          shopMode: next.shopMode,
          invoicePrefix: next.invoicePrefix,
          gstRate: next.gstRate,
        },
      }
      await adminApi.updateProfile(payload)
      saveStoreData(next)
      return true
    } catch (err) {
      setStore(prev)
      window.alert(err?.message || 'Failed to update profile')
      return false
    }
  }

  const handleCreateInvoice = async (invoice) => {
    try {
      const payload = {
        customerId: invoice.customerId || undefined,
        customerName: invoice.customerName,
        customerPhone: invoice.customerPhone,
        items: invoice.items.map((it) => ({ medicineId: it.id, qty: it.qty, price: it.price })),
        discount: invoice.discount || 0,
        gst: invoice.gst || 0,
        paymentMode: invoice.paymentMode,
        paymentStatus: invoice.status,
      }
      const res = await adminApi.createSale(payload)
      await refreshBundle()
      const created = res?.data
      const inv = res?.invoice
      const mapped = inv ? {
        ...inv,
        id: inv.invoiceNumber || inv._id,
        date: inv.date ? String(inv.date).slice(0, 10) : invoice.date,
        time: inv.date ? new Date(inv.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : invoice.time,
        status: inv.status || inv.paymentStatus,
        items: (inv.items || []).map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      } : { ...invoice, id: created?.invoiceNumber || invoice.id }
      setNotifications((prev) => [{ id: 'n-' + Date.now(), title: 'New bill ' + mapped.id + ' created', desc: 'Rs ' + (mapped.total ?? invoice.total) + ' - ' + (mapped.customerName || invoice.customerName) + ' (' + (mapped.paymentMode || invoice.paymentMode) + ')', time: 'Just now', type: 'success', unread: true }, ...prev].slice(0, 12))
      return mapped
    } catch (err) {
      window.alert(err?.message || 'Failed to create bill')
      return null
    }
  }

  const handleAddMedicine = async (med) => {
    try {
      const payload = { ...med }
      delete payload.id
      await adminApi.createMedicine(payload)
      await refreshBundle()
      return true
    } catch (err) {
      window.alert(err?.message || 'Failed to add medicine')
      return false
    }
  }

  const handleUploadMedicineImage = async (file) => {
    const result = await adminApi.uploadMedicineImage(file)
    if (!result.data?.url) throw new Error('Image upload did not return a URL.')
    return result.data.url
  }

  const handleUpdateMedicine = async (id, med) => {
    try {
      const payload = { ...med }
      delete payload.id
      await adminApi.updateMedicine(id, payload)
      await refreshBundle()
      return true
    } catch (err) {
      window.alert(err?.message || 'Failed to update medicine')
      return false
    }
  }

  const handleDeleteMedicine = async (id) => {
    try {
      await adminApi.deleteMedicine(id)
      await refreshBundle()
    } catch (err) {
      window.alert(err?.message || 'Failed to delete medicine')
    }
  }

  const handleAdjustStock = async (id, delta) => {
    try {
      await adminApi.adjustStock(id, delta)
      await refreshBundle()
    } catch (err) {
      window.alert(err?.message || 'Failed to adjust stock')
    }
  }

  const handleAddCustomer = async (cust) => {
    try {
      const payload = { ...cust }
      delete payload.id
      delete payload.lastVisit
      delete payload.visits
      delete payload.totalSpent
      delete payload.pendingDue
      const res = await adminApi.createCustomer(payload)
      await refreshBundle()
      const created = res?.data
      return created ? { ...created, id: created._id || created.id } : null
    } catch (err) {
      window.alert(err?.message || 'Failed to add customer')
      return null
    }
  }

  const refreshEnquiries = async () => {
    const res = await adminApi.getEnquiries()
    setEnquiries(res.data || [])
  }

  const handleUpdateEnquiry = async (id, updates) => {
    try {
      await adminApi.updateEnquiry(id, updates)
      await refreshEnquiries()
    } catch (err) {
      window.alert(err?.message || 'Failed to update enquiry')
    }
  }

  const handleDeleteEnquiry = async (id) => {
    try {
      await adminApi.deleteEnquiry(id)
      await refreshEnquiries()
    } catch (err) {
      window.alert(err?.message || 'Failed to delete enquiry')
    }
  }
  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  useEffect(() => {
    if (searchParams.get('renew') === '1') {
      setPlanGate({ open: true, message: 'Your subscription has expired. Please choose a plan to continue.' })
      adminApi.mySubscription().then((r)=>setSubscriptionInfo(r.subscription||null)).catch(()=>{})
      adminApi.publicPlans().then((r)=>setPlans((r.data||[]).filter(x=>x.isActive!==false).sort((x,y)=>Number(x.sortOrder??0)-Number(y.sortOrder??0)))).catch(()=>{})
    }
  }, [searchParams])

  const handleRenewPlan = async (planKey) => {
    try {
      setRenewingPlan(planKey)
      await adminApi.renewSubscription(planKey)
      setPlanGate({ open: false, message: '' })
      navigate('/admin', { replace: true })
      window.location.reload()
    } catch (e) {
      window.alert(e?.message || 'Could not activate plan')
    } finally {
      setRenewingPlan('')
    }
  }

  const handleLogout = () => {
    clearAuthSession()
    navigate('/')
  }

  const handleNav = (id) => {
    setActiveTab(id)
    setSidebarOpen(false)
    setShowNotif(false)
    setShowProfileMenu(false)
    setGlobalSearch('')
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'billing':
        return (
          <Billing
            medicines={medicines}
            customers={customers}
            store={store}
            onAddCustomer={handleAddCustomer}
            onCreateInvoice={handleCreateInvoice}
          />
        )
      case 'medicines':
        return (
          <MedicinesStock
            medicines={medicines}
            onAddMedicine={handleAddMedicine}
            onUpdateMedicine={handleUpdateMedicine}
            onDeleteMedicine={handleDeleteMedicine}
            onAdjustStock={handleAdjustStock}
            onUploadMedicineImage={handleUploadMedicineImage}
          />
        )
      case 'customers':
        return (
          <Customers
            customers={customers}
            invoices={invoices}
            onAddCustomer={handleAddCustomer}
          />
        )
      case 'enquiries':
        return (
          <Enquiries
            enquiries={enquiries}
            onUpdateEnquiry={handleUpdateEnquiry}
            onDeleteEnquiry={handleDeleteEnquiry}
          />
        )
        case 'reports':
        return <Reports invoices={invoices} medicines={medicines} salesTrends={salesTrends} />
      case 'website':
        return (
          <Website
            store={store}
            medicines={medicines}
            onUpdateStore={handleUpdateStore}
          />
        )
      case 'settings':
        return <Settings store={store} onUpdateStore={handleUpdateStore} />
      case 'profile':
        return <Profile store={store} onUpdateStore={handleUpdateStore} />
      case 'dashboard':
      default:
        return (
          <Dashboard
            medicines={medicines}
            customers={customers}
            invoices={invoices}
            store={store}
            onNavigate={handleNav}
            stats={stats}
            salesTrends={salesTrends}
          />
        )
    }
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-[68px] shrink-0 items-center justify-between px-5">
        <BrandLogo size="sm" showTagline={false} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Store Card */}
      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={() => handleNav('profile')}
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-slate-200/80 bg-[#f8fbf9] p-3 text-left transition hover:border-[#9ed6bc]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d8b53] to-[#08633b] text-xs font-extrabold text-white">
            {store.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-[#0f1f2e]">{store.name}</p>
            <p className="text-[11px] font-medium text-[#64748b]">{store.plan}</p>
          </div>
        </button>
      </div>

      {/* Nav Links */}
      <nav aria-label="Store Admin sidebar" className="flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-[#e6f6ee] text-[#0b7a48]'
                  : 'text-[#3f5261] hover:bg-slate-100 hover:text-[#0f1f2e]'
              }`}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Bottom User Card */}
      <div className="shrink-0 border-t border-slate-100 p-3.5">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/70 bg-[#fbfdfc] p-2.5">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
          >
            {store.avatar ? (
              <img src={store.avatar} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e3f5ec] text-sm font-extrabold text-[#0b7a48]">
                {store.ownerInitials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-[#0f1f2e]">
                {store.owner.split(' ')[0]}
              </p>
              <p className="truncate text-[11px] font-medium text-[#64748b]">{store.role}</p>
            </div>
          </button>
          <button
            type="button"
            title="Logout to Home"
            onClick={handleLogout}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )

  const PlanGateModal = () => {
    if (!planGate.open) return null
    const formatPlan = (p) => {
      const amount = Number(p.monthlyPrice ?? p.amount ?? 0)
      const days = Number(p.durationDays || 0)
      const isFree = amount === 0 || p.key === 'free_trial'
      const period = isFree ? (days ? `/${days} days` : '/trial') : (days >= 365 ? '/year' : '/month')
      return { ...p, priceLabel: isFree ? 'Free' : `Rs.${amount.toLocaleString('en-IN')}`, period, isFree }
    }
    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
        <div className="w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
          <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0f1f2e]">Choose a Plan to Continue</h2>
              <p className="text-sm text-[#526575] mt-1">{planGate.message || 'Your plan has expired. Select a plan to reactivate your pharmacy dashboard and website.'}</p>
              {subscriptionInfo?.endDate && <p className="text-xs text-amber-700 mt-2 font-semibold">Previous plan: {subscriptionInfo.plan} | Ended: {new Date(subscriptionInfo.endDate).toLocaleDateString('en-IN')}</p>}
            </div>
            <button type="button" onClick={handleLogout} className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">Logout</button>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {(plans || []).map((raw) => {
              const plan = formatPlan(raw)
              return (
                <div key={plan.key || plan._id} className={`rounded-2xl border p-5 ${plan.popular ? 'border-[#0e8a52] ring-2 ring-[#0e8a52]/10' : 'border-slate-200'}`}>
                  {plan.popular && <div className="inline-flex mb-3 rounded-full bg-[#0b7a48] px-2.5 py-1 text-[10px] font-bold text-white">Most Popular</div>}
                  <h3 className="text-lg font-bold text-[#0f1f2e]">{plan.name}</h3>
                  <p className="text-xs text-[#64748b] mt-1">{plan.tagline || 'Subscription plan'}</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#075e38]">{plan.priceLabel}</span>
                    <span className="text-sm text-[#64748b]">{plan.period}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-[#334155]">
                    {(plan.features || []).slice(0,5).map((f) => <li key={f} className="flex gap-2"><span className="text-[#0c854e]">?</span><span>{f}</span></li>)}
                  </ul>
                  <button type="button" disabled={renewingPlan===plan.key} onClick={()=>handleRenewPlan(plan.key)} className={`mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer disabled:opacity-60 ${plan.popular ? 'bg-[#0d8b53] text-white hover:bg-[#0a7445]' : 'border border-slate-200 text-[#0f2434] hover:bg-slate-50'}`}>
                    {renewingPlan===plan.key ? 'Activating...' : (plan.isFree ? 'Start Free Trial' : 'Choose Plan')}
                  </button>
                </div>
              )
            })}
            {!plans.length && <div className="md:col-span-3 text-sm text-slate-500 p-6 text-center border border-dashed border-slate-200 rounded-xl">No active plans found. Please contact support.</div>}
          </div>
        </div>
      </div>
    )
  }

  if (planGate.open) {
    return <div className="min-h-screen bg-[#f5f8f7]"><PlanGateModal /></div>
  }

  return (
    <div className="flex min-h-screen bg-[#f5f8f7] text-[#0f1f2e]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-slate-200/80 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#061812]/45 backdrop-blur-2xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[258px] shadow-2xl">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-[#1e3141] hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold text-[#0f1f2e] sm:text-lg">
                {currentMenu.label}
              </h1>
              <p className="hidden truncate text-[11.5px] font-medium text-[#0b7a48] sm:block">
                {store.name} â€¢ {store.domain}
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative hidden max-w-sm flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search medicines, customers, bills..."
              className="w-full rounded-full border border-slate-200 bg-[#f6f9f8] py-2 pl-10 pr-12 text-sm outline-none transition focus:border-[#0c854e] focus:bg-white focus:ring-2 focus:ring-[#0c854e]/15"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
              âŒ˜K
            </span>

            {searchResults && (
              <div className="absolute left-0 right-0 top-12 z-40 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                {searchResults.medicines.length === 0 &&
                searchResults.customers.length === 0 &&
                searchResults.invoices.length === 0 ? (
                  <p className="p-2 text-xs text-[#64748b]">No matching records found.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {searchResults.medicines.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleNav('medicines')}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-[#edf9f3]"
                      >
                        <span className="font-bold text-[#0f1f2e]">{m.name}</span>
                        <span className="text-[#0b7a48]">Medicine</span>
                      </button>
                    ))}
                    {searchResults.customers.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleNav('customers')}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-[#edf9f3]"
                      >
                        <span className="font-bold text-[#0f1f2e]">{c.name}</span>
                        <span className="text-[#1d4ed8]">Customer</span>
                      </button>
                    ))}
                    {searchResults.invoices.map((i) => (
                      <button
                        key={i.id}
                        type="button"
                        onClick={() => handleNav('billing')}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-[#edf9f3]"
                      >
                        <span className="font-bold text-[#0f1f2e]">{i.id}</span>
                        <span className="text-[#64748b]">Invoice</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 sm:inline-flex">
              <Gem className="h-3.5 w-3.5" />
              <span>Trial â€¢ {store.trialDaysLeft}d left</span>
            </span>

            <button
              type="button"
              title="Open Website & QR"
              onClick={() => handleNav('website')}
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-[#3f5261] transition hover:bg-[#edf9f3] hover:text-[#0b7a48] sm:inline-flex"
            >
              <Globe className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setShowNotif((prev) => !prev)
                  setShowProfileMenu(false)
                }}
                className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-[#3f5261] transition hover:bg-[#edf9f3] hover:text-[#0b7a48]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 top-11 z-40 w-[300px] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0f1f2e]">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="cursor-pointer text-[11px] font-bold text-[#0b7a48] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl p-2.5 text-xs ${
                          n.unread ? 'bg-[#edf9f3]' : 'bg-slate-50'
                        }`}
                      >
                        <p className="font-bold text-[#0f1f2e]">{n.title}</p>
                        <p className="mt-0.5 text-[#526575]">{n.desc}</p>
                        <p className="mt-1 text-[10px] font-medium text-[#64748b]">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-label="Profile menu"
                onClick={() => {
                  setShowProfileMenu((prev) => !prev)
                  setShowNotif(false)
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#0e8e55] to-[#07633b] text-xs font-extrabold text-white shadow-xs transition hover:scale-105"
              >
                {store.avatar ? (
                  <img src={store.avatar} alt="" className="h-full w-full object-cover" />
                ) : store.ownerInitials}
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 top-11 z-40 w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-bold text-[#0f1f2e]">{store.owner}</p>
                    <p className="truncate text-[11px] text-[#64748b]">{store.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNav('profile')}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#edf9f3] hover:text-[#0b7a48]"
                  >
                    <User className="h-3.5 w-3.5" /> Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('settings')}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#edf9f3] hover:text-[#0b7a48]"
                  >
                    <SettingsIcon className="h-3.5 w-3.5" /> Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Horizontal Quick Tab Strip (matching reference screenshot) */}
        <div className="border-b border-slate-200/70 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {MENU_ITEMS.map((item) => {
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`shrink-0 cursor-pointer border-b-2 px-3.5 py-2.5 text-xs font-bold transition ${
                    isActive
                      ? 'border-[#0b7a48] text-[#0b7a48]'
                      : 'border-transparent text-[#526575] hover:text-[#0f1f2e]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Active Page */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 p-4 sm:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default StoreAdminLayout



