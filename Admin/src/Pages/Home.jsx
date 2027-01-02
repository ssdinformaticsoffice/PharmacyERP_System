import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi, setAuthSession } from '../StoreAdmin/services/api'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Globe,
  Handshake,
  Headphones,
  Package,
  Play,
  ReceiptText,
  Rocket,
  ShieldCheck,
  ShoppingCart,
  Star,
  TrendingUp,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Navbar from '../Components/Navbar'
import SubscriptionPlan from '../Components/SubscriptionPlan'
import Footer from '../Components/Footer'
import DashboardMockup from '../Components/DashboardMockup'
import CreatePharmacyModal from '../Components/CreatePharmacyModal'
import heroPharmacist from '../assets/hero-pharmacist.jpg'
import rajeshImg from '../assets/testimonial-rajesh.jpg'
import priyaImg from '../assets/testimonial-priya.jpg'
import amitImg from '../assets/testimonial-amit.jpg'

const HERO_CHECKLIST = [
  'Smart Billing & POS',
  'Your Own Pharmacy Website',
  'Batch-wise Inventory',
  'Multi-User Access',
  'GST Ready Reports',
  'Secure & Reliable',
]

const FEATURES = [
  {
    title: 'Smart POS & Billing',
    icon: ReceiptText,
    iconBg: 'bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8]',
    iconColor: 'text-white',
    ring: 'bg-[#e8f1ff]',
  },
  {
    title: 'Inventory Management',
    icon: Package,
    iconBg: 'bg-gradient-to-br from-[#f59e0b] to-[#d97706]',
    iconColor: 'text-white',
    ring: 'bg-[#fff4e0]',
  },
  {
    title: 'Purchase & Supplier Management',
    icon: ShoppingCart,
    iconBg: 'bg-gradient-to-br from-[#2563eb] to-[#0ea5e9]',
    iconColor: 'text-white',
    ring: 'bg-[#e6f3ff]',
  },
  {
    title: 'Advanced Reports & Analytics',
    icon: BarChart3,
    iconBg: 'bg-gradient-to-br from-[#10b981] to-[#047857]',
    iconColor: 'text-white',
    ring: 'bg-[#e4f7ef]',
  },
  {
    title: 'Your Own Website',
    icon: Globe,
    iconBg: 'bg-[#e4f7ef]',
    iconColor: 'text-[#0a824d]',
    ring: 'bg-[#e4f7ef]',
    soft: true,
  },
  {
    title: 'Multi-Tenant SaaS Platform',
    icon: ShieldCheck,
    iconBg: 'bg-gradient-to-br from-[#0f9b5e] to-[#066d40]',
    iconColor: 'text-white',
    ring: 'bg-[#e4f7ef]',
  },
  {
    title: 'Cloud Access Anywhere',
    icon: CloudUpload,
    iconBg: 'bg-gradient-to-br from-[#38bdf8] to-[#0284c7]',
    iconColor: 'text-white',
    ring: 'bg-[#e6f5ff]',
  },
  {
    title: '24/7 Support',
    icon: Headphones,
    iconBg: 'bg-[#e8f0ff]',
    iconColor: 'text-[#1d4ed8]',
    ring: 'bg-[#e8f0ff]',
    soft: true,
  },
]

const WHY_PILLARS = [
  {
    title: 'Boost Your',
    subtitle: 'Business Efficiency',
    icon: Rocket,
  },
  {
    title: 'Ensure Compliance',
    subtitle: '(GST & Audit Ready)',
    icon: ShieldCheck,
  },
  {
    title: 'Access from',
    subtitle: 'Any Device',
    icon: Cloud,
  },
  {
    title: 'Grow with',
    subtitle: 'Our Support',
    icon: Handshake,
  },
]

const TESTIMONIALS = [
  {
    name: 'Rajesh Kumar',
    store: 'MedPlus Pharmacy, Lucknow',
    quote:
      'Pharmora has made our pharmacy business more organized and profitable. Highly recommended!',
    avatar: rajeshImg,
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    store: 'Sharma Medical Store, Delhi',
    quote:
      'Easy to use, powerful features and excellent support. Our sales have grown significantly.',
    avatar: priyaImg,
    rating: 5,
  },
  {
    name: 'Amit Verma',
    store: 'Verma Chemist, Kanpur',
    quote:
      'The best pharmacy ERP with website. Setup was quick and support is outstanding.',
    avatar: amitImg,
    rating: 5,
  },
]

const MINI_BARS = [24, 34, 46, 58, 72, 90]

const Home = () => {
  const navigate = useNavigate()
  const [authModal, setAuthModal] = useState(null) // { mode: 'login' | 'register', planName?: string }
  const [demoOpen, setDemoOpen] = useState(false)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const openAuth = (mode, planName) => {
    setAuthModal({ mode, planName })
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      const data = await adminApi.login({ email: loginEmail, password: loginPassword })
      setAuthSession(data.token, data.admin, data.pharmacy)
      setAuthModal(null)
      setLoginPassword('')
      navigate(data?.requiresPlanSelection ? '/admin?renew=1' : '/admin')
    } catch (err) {
      setLoginError(err?.message || 'Login failed')
    } finally {
      setLoginLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f9fbfa] text-[#0f1f2e]">
      <Navbar
        onLoginClick={() => openAuth('login')}
        onGetStartedClick={() => openAuth('register')}
      />

      <main>
        {/* ================= HERO SECTION ================= */}
        <section
          id="home"
          className="relative scroll-mt-10 overflow-hidden bg-gradient-to-b from-[#f7fbf9] via-white to-[#eef7f2]"
        >
          {/* Background Hero Image (fills right side seamlessly on desktop) */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            <img
              src={heroPharmacist}
              alt="Smiling Indian pharmacist standing in a modern pharmacy"
              className="h-full w-full object-cover object-[76%_18%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f8fcfa] via-[#f8fcfa]/92 via-42% to-transparent to-68%" />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#f2f8f5] to-transparent" />
          </div>

          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8  lg:grid-cols-12 lg:py-10">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="z-10 lg:col-span-6 xl:col-span-6"
            >
              <span className="inline-flex items-center rounded-full bg-[#dff5ea] px-4 py-1.5 text-[13px] font-bold text-[#0b6f42] ring-1 ring-[#b8e5cf]">
                Next-Gen Pharmacy Management Solution
              </span>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0e2030] sm:text-3xl xl:text-4xl">
                Complete{' '}
                <span className="text-[#0c854e]">Pharmacy</span>
                <br />
                ERP &amp; Website Platform
              </h1>

              <p className="mt-4 max-w-[515px] text-[16px] leading-relaxed text-[#3f5261] sm:text-[17px]">
                Manage your pharmacy business efficiently with billing, inventory, GST reports and a
                professional online presence â€” all in one powerful platform.
              </p>

              {/* 2x3 Checklist */}
              <ul className="mt-6 grid max-w-[515px] grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {HERO_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-[15px] font-semibold text-[#182d3d]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0e8b53] text-white shadow-xs">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => openAuth('register')}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0d8c53] to-[#07663c] px-7 py-3.5 text-[15.5px] font-bold text-white shadow-[0_14px_26px_-10px_rgba(7,102,60,0.72)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#109a5c] hover:to-[#087344]"
                >
                  <span>Start Free Registration</span>
                  <ArrowRight className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#8fb3a2] bg-white px-6 py-3.5 text-[15.5px] font-bold text-[#0f2636] shadow-xs transition-all duration-200 hover:border-[#0c854e] hover:bg-[#edf9f3]"
                >
                  <span className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-[#0e8b53] text-white transition-transform duration-200 group-hover:scale-105">
                    <Play className="ml-0.5 h-3 w-3 fill-current" />
                  </span>
                  <span>Watch Demo</span>
                </button>
              </div>
            </motion.div>

            {/* Right Visual Slot: Floating Cards on Desktop + Full Card on Mobile */}
            <div className="relative lg:col-span-6 lg:min-h-[430px]">
              {/* Mobile/Tablet Pharmacist Image */}
              <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-lg lg:hidden">
                <img
                  src={heroPharmacist}
                  alt="Smiling Indian pharmacist standing in a modern pharmacy"
                  className="h-[300px] w-full object-cover object-[78%_15%] sm:h-[360px]"
                />
              </div>

              {/* Floating Card 1: Custom Pharmacy Domain Pill */}
              <motion.div
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
                className="hero-card-shadow mt-4 flex w-fit items-center gap-2 rounded-2xl border border-white/90 bg-white/95 px-3.5 py-2 backdrop-blur-md lg:absolute lg:-left-2 lg:top-2 lg:mt-0 xl:left-0"
              >
                <span className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ee] text-[#0c854e]">
                  <Globe className="h-3.5 w-3.5" />
                </span>
                <span className="text-[13px] font-bold tracking-tight text-[#122636]">
                  medplus.pharmacy.com
                </span>
                <CheckCircle2 className="ml-0.5 h-4 w-4 shrink-0 fill-[#0e8b53] text-white" />
              </motion.div>

              {/* Floating Card 2: Sales Overview */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25 }}
                className="hero-card-shadow mt-3 rounded-2xl border border-white/90 bg-white/95 p-3.5 backdrop-blur-md lg:absolute lg:-left-4 lg:top-[84px] lg:mt-0 lg:w-[228px] xl:-left-2 xl:w-[238px]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12.5px] font-bold text-[#142a3a]">Sales Overview</span>
                  <span className="text-[10.5px] font-semibold text-[#0b7a48]">Today</span>
                </div>
                <div className="flex items-end justify-between gap-2.5">
                  <div className="flex h-[50px] flex-1 items-end gap-1">
                    {MINI_BARS.map((height, idx) => (
                      <motion.div
                        key={height}
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 0.5, delay: 0.35 + idx * 0.06 }}
                        className={`flex-1 rounded-t-sm ${idx >= 4
                          ? 'bg-gradient-to-t from-[#086c40] to-[#17ad6a]'
                          : idx >= 2
                            ? 'bg-gradient-to-t from-[#24a168] to-[#56ce96]'
                            : 'bg-[#9ae0c0]'
                          }`}
                      />
                    ))}
                  </div>
                  <div className="text-right">
                    <div className="text-[1.12rem] font-extrabold leading-none tracking-tight text-[#0f1f2e]">
                      â‚¹48,250
                    </div>
                    <div className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#0e9458]">
                      <TrendingUp className="h-3 w-3" />
                      <span>12.5%</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 3: Stock Alert */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.38 }}
                className="hero-card-shadow mt-3 flex w-fit items-center gap-3 rounded-2xl border border-white/90 bg-white/95 px-4 py-2.5 backdrop-blur-md lg:absolute lg:bottom-[46px] lg:left-2 lg:mt-0 xl:left-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div className="leading-tight">
                  <div className="text-[13px] font-extrabold text-[#122636]">Stock Alert</div>
                  <div className="text-[12.5px] font-semibold text-[#334155]">Amoxicillin</div>
                  <div className="text-[11.5px] font-medium text-[#64748b]">(5 units left)</div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= POWERFUL FEATURES ================= */}
        <section id="features" className="scroll-mt-20 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="text-center">
              <div className="section-eyebrow">Powerful Features</div>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0f1f2e] sm:text-[2.15rem]">
                Everything You Need to Grow Your Pharmacy
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-8">
              {/* 4x2 Feature Grid */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:col-span-7">
                {FEATURES.map((feat, idx) => {
                  const Icon = feat.icon
                  return (
                    <motion.div
                      key={feat.title}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: idx * 0.04 }}
                      className="soft-card-shadow group flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white px-3.5 py-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#a9dec5]"
                    >
                      <div
                        className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${feat.ring} transition-transform duration-200 group-hover:scale-105`}
                      >
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${feat.iconBg} ${feat.iconColor} ${feat.soft ? '' : 'shadow-sm'
                            }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={2.2} />
                        </div>
                      </div>
                      <h3 className="text-[13px] font-bold leading-snug text-[#152838]">
                        {feat.title}
                      </h3>
                    </motion.div>
                  )
                })}
              </div>

              {/* Laptop Dashboard Preview */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5 }}
                className="lg:col-span-5"
              >
                <DashboardMockup />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= WHY CHOOSE PHARMORA ================= */}
        <section id="about" className="scroll-mt-20 py-4 sm:py-6">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left Mint Banner Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45 }}
                className="rounded-3xl border border-[#cdeadd] bg-gradient-to-br from-[#eaf7f0] via-[#e3f4ec] to-[#d9f0e5] p-7 sm:p-8 lg:col-span-8 xl:col-span-9"
              >
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0d2131] sm:text-[1.85rem]">
                  Why Choose Pharmora?
                </h2>
                <p className="mt-1.5 text-[15px] font-medium text-[#3b5563]">
                  A trusted and future-ready solution for modern pharmacies
                </p>

                <div className="mt-7 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0">
                  {WHY_PILLARS.map((pillar, idx) => {
                    const Icon = pillar.icon
                    return (
                      <div
                        key={pillar.title}
                        className={`flex flex-col items-center px-3 text-center ${idx !== 0 ? 'sm:border-l sm:border-[#b9dfcd]' : ''
                          }`}
                      >
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-[#0c854e] shadow-xs">
                          <Icon className="h-6 w-6" strokeWidth={2.2} />
                        </div>
                        <div className="text-[13.5px] font-bold leading-snug text-[#112636]">
                          {pillar.title}
                        </div>
                        <div className="text-[13px] font-semibold leading-snug text-[#27404e]">
                          {pillar.subtitle}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>

              {/* Right Trust Badge Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="flex flex-col items-center justify-center rounded-3xl border border-[#ece6d2] bg-gradient-to-br from-[#fcfbf5] via-[#f8f5ea] to-[#f4f0e0] px-6 py-8 text-center shadow-xs lg:col-span-4 xl:col-span-3"
              >
                {/* Golden Laurel Shield SVG */}
                <svg
                  viewBox="0 0 120 96"
                  className="mb-3 h-[76px] w-[96px]"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="goldGrad" x1="20" y1="10" x2="100" y2="86" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#f5c74c" />
                      <stop offset="50%" stopColor="#d99a1e" />
                      <stop offset="100%" stopColor="#b97b11" />
                    </linearGradient>
                  </defs>
                  {/* Left Laurel */}
                  <g fill="url(#goldGrad)">
                    <ellipse cx="26" cy="30" rx="4.5" ry="9" transform="rotate(-32 26 30)" />
                    <ellipse cx="19" cy="43" rx="4.5" ry="9" transform="rotate(-48 19 43)" />
                    <ellipse cx="19" cy="57" rx="4.5" ry="9" transform="rotate(-70 19 57)" />
                    <ellipse cx="26" cy="69" rx="4.5" ry="9" transform="rotate(-95 26 69)" />
                    <ellipse cx="38" cy="77" rx="4.5" ry="8.5" transform="rotate(-118 38 77)" />
                    {/* Right Laurel */}
                    <ellipse cx="94" cy="30" rx="4.5" ry="9" transform="rotate(32 94 30)" />
                    <ellipse cx="101" cy="43" rx="4.5" ry="9" transform="rotate(48 101 43)" />
                    <ellipse cx="101" cy="57" rx="4.5" ry="9" transform="rotate(70 101 57)" />
                    <ellipse cx="94" cy="69" rx="4.5" ry="9" transform="rotate(95 94 69)" />
                    <ellipse cx="82" cy="77" rx="4.5" ry="8.5" transform="rotate(118 82 77)" />
                  </g>
                  {/* Shield */}
                  <path
                    d="M60 12L84 21V44C84 60 73.5 72.5 60 78C46.5 72.5 36 60 36 44V21L60 12Z"
                    fill="url(#goldGrad)"
                    stroke="#fdf6df"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M60 19L77 25.5V43.5C77 55.2 69.5 64.5 60 69C50.5 64.5 43 55.2 43 43.5V25.5L60 19Z"
                    fill="#f8d264"
                    opacity="0.4"
                  />
                  <path
                    d="M50 45L57 52L71 37"
                    stroke="#ffffff"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="text-[1.15rem] font-extrabold leading-snug text-[#112433]">
                  Trusted by
                  <br />
                  1,000+ Pharmacies
                  <br />
                  Across India
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= PRICING SECTION ================= */}
        <SubscriptionPlan onSelectPlan={(plan) => openAuth('register', plan.name)} />

        {/* ================= TESTIMONIALS ================= */}
        <section className="pb-14 pt-2 sm:pb-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="text-center">
              <div className="section-eyebrow">What Our Customers Say</div>
              <p className="mt-2 text-[15.5px] font-medium text-[#3b5060]">
                Trusted by pharmacy owners across India
              </p>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t, idx) => (
                <motion.article
                  key={t.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="soft-card-shadow flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5 sm:p-6"
                >
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-15 w-15 shrink-0 rounded-full object-cover ring-2 ring-[#dff3e8]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-medium leading-relaxed text-[#1f3344]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="mt-3.5 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[13.5px] font-bold text-[#0f1f2e]">{t.name}</div>
                        <div className="text-[11.5px] font-medium text-[#5a6d7d]">{t.store}</div>
                      </div>
                      <div className="flex items-center gap-0.5 text-[#f5b423]" aria-label={`${t.rating} out of 5 stars`}>
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= BOTTOM CTA BANNER ================= */}
        <section className="relative overflow-hidden bg-gradient-to-r from-[#022c1e] via-[#065c3b] to-[#0b7e4f] py-9 sm:py-10">
          {/* Decorative ECG Pulse & Cross SVG */}
          <svg
            viewBox="0 0 600 120"
            className="pointer-events-none absolute right-0 top-1/2 hidden h-[130px] w-[520px] -translate-y-1/2 opacity-35 md:block"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 70 H190 L212 70 L226 30 L246 105 L268 18 L286 85 L302 70 H420"
              stroke="#4fe3a2"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M485 18 H520 V45 H547 V80 H520 V107 H485 V80 H458 V45 H485 Z"
              fill="#4fe3a2"
              opacity="0.55"
            />
          </svg>

          <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-[1.85rem]">
                Ready to Transform Your Pharmacy Business?
              </h2>
              <p className="mt-1.5 text-[15px] font-medium text-emerald-100/90">
                Join Pharmora today and experience the next level of pharmacy management.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openAuth('register')}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15.5px] font-bold text-[#074d30] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ecfaf3]"
            >
              <span>Register Now</span>
              <ArrowRight className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </section>
      </main>

      <Footer />

      {/* ================= 3-STEP REGISTRATION MODAL ================= */}
      <CreatePharmacyModal
        isOpen={authModal?.mode === 'register'}
        initialPlan={authModal?.planName}
        onClose={() => setAuthModal(null)}
        onComplete={() => {
          setAuthModal(null)
          navigate('/admin')
        }}
        onSwitchToLogin={() => openAuth('login')}
      />

      {/* ================= LOGIN MODAL ================= */}
      <AnimatePresence>
        {authModal?.mode === 'login' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/55 p-4 backdrop-blur-xs"
            onClick={() => setAuthModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAuthModal(null)}
                className="absolute right-4 top-4 cursor-pointer rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="text-xl font-extrabold text-[#0f1f2e]">Login to Pharmora</h3>
              <p className="mt-1 text-sm text-[#4b5d6b]">
                Access your Store Admin dashboard and live pharmacy website.
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1e3141]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@pharmacy.com"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1e3141]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="********"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15"
                  />
                </div>

                {loginError && <p className="text-xs font-semibold text-red-600">{loginError}</p>}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0d8c53] to-[#07663c] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:from-[#109a5c] hover:to-[#087344] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{loginLoading ? 'Signing in...' : 'Sign In to Admin'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-[#4b5d6b]">
                New to Pharmora?{' '}
                <button
                  type="button"
                  onClick={() => openAuth('register')}
                  className="cursor-pointer font-bold text-[#0b7a48] underline underline-offset-2"
                >
                  Create Pharmacy Account
                </button>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= DEMO PREVIEW MODAL ================= */}
      <AnimatePresence>
        {demoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/60 p-4 backdrop-blur-xs"
            onClick={() => setDemoOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close demo preview"
                onClick={() => setDemoOpen(false)}
                className="absolute right-4 top-4 cursor-pointer rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="text-xl font-extrabold text-[#0f1f2e]">
                Interactive Pharmora Dashboard Preview
              </h3>
              <p className="mt-1 text-sm text-[#4b5d6b]">
                Hover over the Sales Overview graph to inspect monthly revenue performance.
              </p>

              <div className="mt-5">
                <DashboardMockup />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-[#1e3141] hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDemoOpen(false)
                    openAuth('register')
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a48] px-6 py-2 text-sm font-bold text-white hover:bg-[#09643b]"
                >
                  <span>Start Free Trial</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Home


