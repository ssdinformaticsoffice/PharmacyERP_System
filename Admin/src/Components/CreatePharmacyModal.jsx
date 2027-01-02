import React, { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Globe,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { apiRequest, setAuthSession } from '../StoreAdmin/services/api'

const FALLBACK_PLANS = [
  { key: 'free_trial', name: 'Free Trial', priceLabel: 'Free', period: '/14 days', tagline: 'Try billing, inventory & website' },
  { key: 'monthly', name: 'Monthly Plan', priceLabel: '₹1,999', period: '/month', tagline: 'Full ERP, GST reports & priority support', popular: true },
  { key: 'yearly', name: 'Yearly Plan', priceLabel: '₹14,999', period: '/year', tagline: 'All monthly features & yearly savings' },
]

const formatPlan = (p) => {
  const amount = Number(p.monthlyPrice ?? p.amount ?? 0)
  const days = Number(p.durationDays || 0)
  const isFree = amount === 0 || p.key === 'free_trial'
  const period = isFree ? (days ? `/${days} days` : '/trial') : (days >= 365 ? '/year' : '/month')
  return {
    key: p.key,
    name: p.name || 'Plan',
    priceLabel: isFree ? 'Free' : `₹${amount.toLocaleString('en-IN')}`,
    period,
    tagline: p.tagline || 'Subscription plan',
    popular: Boolean(p.popular),
  }
}

const STEP_META = [
  {
    step: 1,
    title: 'Pharmacy Information',
    subtitle: 'Basic information to create your pharmacy account.',
  },
  {
    step: 2,
    title: 'Store & Security Details',
    subtitle: 'Add your store location, compliance details and password.',
  },
  {
    step: 3,
    title: 'Choose Plan & Launch',
    subtitle: 'Review your setup and pick a subscription plan to get started.',
  },
]

const RESERVED_SUBDOMAINS = new Set(['admin', 'www', 'api', 'app', 'support', 'pharmora'])

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 28)

const INITIAL_FORM = {
  pharmacyName: '',
  ownerName: '',
  email: '',
  mobile: '',
  subdomain: '',
  drugLicense: '',
  gstNumber: '',
  city: '',
  state: '',
  address: '',
  password: '',
  confirmPassword: '',
  planKey: 'monthly',
  agreeTerms: true,
}


const CreatePharmacyWizard = ({ initialPlan, onClose, onComplete, onSwitchToLogin }) => {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    planName: initialPlan || 'Monthly Plan',
  }))
  const [subdomainTouched, setSubdomainTouched] = useState(false)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [registrationToken, setRegistrationToken] = useState('')
  const [created, setCreated] = useState(null)
  const [plans, setPlans] = useState(FALLBACK_PLANS)

  useEffect(() => {
    let active = true
    apiRequest('/api/pharmacy/public-plans', { auth: false })
      .then((res) => {
        if (!active) return
        const list = (res?.data || [])
          .filter((p) => p?.isActive !== false)
          .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
          .slice(0, 3)
        if (list.length) setPlans(list.map(formatPlan))
      })
      .catch(() => {})
    return () => { active = false }
  }, [])


  const subdomainStatus = useMemo(() => {
    const clean = form.subdomain.trim()
    if (!clean) return 'empty'
    if (clean.length < 3) return 'short'
    if (RESERVED_SUBDOMAINS.has(clean)) return 'taken'
    return 'available'
  }, [form.subdomain])

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'pharmacyName' && !subdomainTouched) {
        next.subdomain = slugify(value)
      }
      return next
    })
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubdomainChange = (raw) => {
    setSubdomainTouched(true)
    const clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+/, '').slice(0, 28)
    setForm((prev) => ({ ...prev, subdomain: clean }))
    if (errors.subdomain) {
      setErrors((prev) => ({ ...prev, subdomain: '' }))
    }
  }

  const handleMobileChange = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 10)
    updateField('mobile', digits)
  }

  const validateStep = (currentStep) => {
    const nextErrors = {}

    if (currentStep === 1) {
      if (!form.pharmacyName.trim()) {
        nextErrors.pharmacyName = 'Please enter your pharmacy name.'
      }
      if (!form.ownerName.trim()) {
        nextErrors.ownerName = 'Please enter the owner name.'
      }
      if (!form.email.trim()) {
        nextErrors.email = 'Please enter your email address.'
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        nextErrors.email = 'Please enter a valid email address.'
      }
      if (!/^\d{10}$/.test(form.mobile)) {
        nextErrors.mobile = 'Please enter a valid 10-digit mobile number.'
      }
      if (!form.subdomain.trim()) {
        nextErrors.subdomain = 'Please choose a subdomain for your website.'
      } else if (subdomainStatus === 'short') {
        nextErrors.subdomain = 'Subdomain must be at least 3 characters.'
      } else if (subdomainStatus === 'taken') {
        nextErrors.subdomain = 'This subdomain is reserved. Please pick another.'
      }
    }

    if (currentStep === 2) {
      if (!form.drugLicense.trim()) {
        nextErrors.drugLicense = 'Please enter your Drug License number.'
      }
      if (!form.city.trim()) {
        nextErrors.city = 'City is required.'
      }
      if (!form.state.trim()) {
        nextErrors.state = 'State is required.'
      }
      if (!form.password || form.password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.'
      }
      if (form.confirmPassword !== form.password) {
        nextErrors.confirmPassword = 'Passwords do not match.'
      }
    }

    if (currentStep === 3) {
      if (!form.agreeTerms) {
        nextErrors.agreeTerms = 'Please accept the terms to continue.'
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleBack = () => {
    setErrors({})
    setSubmitError('')
    setStep((prev) => Math.max(1, prev - 1))
  }

  const handleNext = async () => {
    if (!validateStep(step) || submitting) return
    setSubmitError('')
    setSubmitting(true)
    try {
      if (step === 1) {
        const sub = await apiRequest(`/api/pharmacy/check-subdomain/${encodeURIComponent(form.subdomain.trim())}`, { auth: false })
        if (!sub?.available) {
          setErrors((prev) => ({ ...prev, subdomain: 'This subdomain is not available. Please choose another.' }))
          return
        }
        const data = await apiRequest('/api/pharmacy/register/step1', {
          method: 'POST',
          auth: false,
          body: {
            name: form.pharmacyName.trim(),
            ownerName: form.ownerName.trim(),
            email: form.email.trim(),
            phone: form.mobile.trim(),
            subdomain: form.subdomain.trim(),
          },
        })
        setRegistrationToken(data.registrationToken || '')
        setStep(2)
        return
      }

      if (step === 2) {
        const data = await apiRequest('/api/pharmacy/register/step2', {
          method: 'POST',
          auth: false,
          body: {
            registrationToken,
            drugLicense: form.drugLicense.trim(),
            gstNumber: form.gstNumber.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            address: form.address.trim(),
            password: form.password,
            confirmPassword: form.confirmPassword,
          },
        })
        setRegistrationToken(data.registrationToken || registrationToken)
        setStep(3)
        return
      }
    } catch (err) {
      const msg = err?.message || 'Something went wrong. Please try again.'
      if (step === 1 && /subdomain|email|mobile/i.test(msg)) {
        const field = /email/i.test(msg) ? 'email' : /mobile|phone/i.test(msg) ? 'mobile' : 'subdomain'
        setErrors((prev) => ({ ...prev, [field]: msg }))
      } else {
        setSubmitError(msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (step < 3) {
      await handleNext()
      return
    }
    if (!validateStep(3) || submitting) return
    setSubmitError('')
    setSubmitting(true)
    try {
      const data = await apiRequest('/api/pharmacy/register/step3', {
        method: 'POST',
        auth: false,
        body: { registrationToken, plan: form.planKey },
      })

      let finalData = data
      if (data?.requiresPayment) {
        // Dev/local auto-verify using server-provided signature (no real gateway integrated).
        finalData = await apiRequest('/api/pharmacy/payment/verify', {
          method: 'POST',
          auth: false,
          body: {
            registrationToken: data.registrationToken || registrationToken,
            paymentId: data.payment?.paymentId,
            signature: data.payment?.signature,
          },
        })
      }

      if (finalData?.token) {
        setAuthSession(finalData.token, finalData.admin, finalData.pharmacy)
      }
      setCreated(finalData)
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err?.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedPlan = plans.find((p) => p.key === form.planKey) || plans.find((p) => p.name === form.planName) || plans[0]
  const currentMeta = STEP_META[step - 1]
  const progressPercent = (step / 3) * 100

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 14 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-[580px] flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl"
      >
            {/* Header */}
            <div className="shrink-0 bg-gradient-to-b from-[#f5fbf8] to-white px-6 pb-4 pt-6 sm:px-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[1.28rem] font-extrabold tracking-tight text-[#0f1f2e] sm:text-[1.38rem]">
                  Create Pharmacy Account
                </h2>
                <div className="flex items-center gap-2.5">
                  {!submitted && (
                    <span className="rounded-full bg-[#e3f5ec] px-3 py-1 text-xs font-bold text-[#0b7a48] ring-1 ring-[#bce6d2]">
                      Step {step} of 3
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Close registration modal"
                    onClick={onClose}
                    className="cursor-pointer rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              {!submitted && (
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <motion.div
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#0d8b53] to-[#17ad6a]"
                  />
                </div>
              )}
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-6 pb-6 pt-2 sm:px-7">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-5 text-center"
                >
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#dff5ea] text-[#0c854e] ring-8 ring-[#effaf4]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#0f1f2e]">
                    Your Pharmacy is Ready!
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-[#4b5d6b]">
                    We&apos;ve created the onboarding request for{' '}
                    <span className="font-bold text-[#0f1f2e]">{form.pharmacyName}</span>. Your ERP
                    and store website details are ready below.
                  </p>

                  <div className="mt-6 space-y-2.5 rounded-2xl border border-[#cce9db] bg-[#f4fbf7] p-4 text-left text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#4b5d6b]">Website URL</span>
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0b7a48]">
                        <Globe className="h-4 w-4" />
                        {(created?.pharmacy?.subdomain || form.subdomain)}.pharmacy.com
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#4b5d6b]">Owner</span>
                      <span className="font-semibold text-[#0f1f2e]">{created?.admin?.name || form.ownerName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#4b5d6b]">Selected Plan</span>
                      <span className="font-semibold text-[#0f1f2e]">
                        {selectedPlan.name} ({selectedPlan.price}
                        {selectedPlan.period})
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => (onComplete ? onComplete() : onClose())}
                    className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0d8c53] to-[#07663c] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:from-[#109a5c] hover:to-[#087344] sm:w-auto sm:px-10"
                  >
                    <span>Open Store Admin</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-5">
                    <h3 className="text-[1.08rem] font-bold text-[#0f1f2e]">
                      {currentMeta.title}
                    </h3>
                    <p className="mt-0.5 text-[13.5px] text-[#526575]">{currentMeta.subtitle}</p>
                  </div>

                  <AnimatePresence mode="wait">
                    {step === 1 && (
                      <motion.div
                        key="step-1"
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        {/* Pharmacy Name */}
                        <div>
                          <label
                            htmlFor="reg-pharmacy-name"
                            className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                          >
                            Pharmacy Name
                          </label>
                          <div className="relative">
                            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                            <input
                              id="reg-pharmacy-name"
                              type="text"
                              value={form.pharmacyName}
                              onChange={(e) => updateField('pharmacyName', e.target.value)}
                              placeholder="Enter pharmacy name"
                              className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                errors.pharmacyName
                                  ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                  : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                              }`}
                            />
                          </div>
                          {errors.pharmacyName && (
                            <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                              {errors.pharmacyName}
                            </p>
                          )}
                        </div>

                        {/* Owner Name */}
                        <div>
                          <label
                            htmlFor="reg-owner-name"
                            className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                          >
                            Owner Name
                          </label>
                          <div className="relative">
                            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                            <input
                              id="reg-owner-name"
                              type="text"
                              value={form.ownerName}
                              onChange={(e) => updateField('ownerName', e.target.value)}
                              placeholder="Enter owner name"
                              className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                errors.ownerName
                                  ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                  : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                              }`}
                            />
                          </div>
                          {errors.ownerName && (
                            <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                              {errors.ownerName}
                            </p>
                          )}
                        </div>

                        {/* Email Address */}
                        <div>
                          <label
                            htmlFor="reg-email"
                            className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                          >
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                            <input
                              id="reg-email"
                              type="email"
                              value={form.email}
                              onChange={(e) => updateField('email', e.target.value)}
                              placeholder="owner@example.com"
                              className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                errors.email
                                  ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                  : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                              }`}
                            />
                          </div>
                          {errors.email && (
                            <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                              {errors.email}
                            </p>
                          )}
                        </div>

                        {/* Mobile Number */}
                        <div>
                          <label
                            htmlFor="reg-mobile"
                            className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                          >
                            Mobile Number
                          </label>
                          <div className="relative">
                            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                            <input
                              id="reg-mobile"
                              type="tel"
                              inputMode="numeric"
                              value={form.mobile}
                              onChange={(e) => handleMobileChange(e.target.value)}
                              placeholder="10-digit mobile number"
                              className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                errors.mobile
                                  ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                  : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                              }`}
                            />
                          </div>
                          {errors.mobile && (
                            <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                              {errors.mobile}
                            </p>
                          )}
                        </div>

                        {/* Choose Your Subdomain */}
                        <div>
                          <label
                            htmlFor="reg-subdomain"
                            className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                          >
                            Choose Your Subdomain
                          </label>
                          <div className="flex items-center gap-2">
                            <div
                              className={`relative flex flex-1 items-center rounded-full border bg-white pl-10 pr-3.5 transition ${
                                errors.subdomain || subdomainStatus === 'taken'
                                  ? 'border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100'
                                  : 'border-slate-200 focus-within:border-[#0c854e] focus-within:ring-2 focus-within:ring-[#0c854e]/15'
                              }`}
                            >
                              <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                              <input
                                id="reg-subdomain"
                                type="text"
                                value={form.subdomain}
                                onChange={(e) => handleSubdomainChange(e.target.value)}
                                placeholder="medplus"
                                className="w-full bg-transparent py-2.5 text-sm font-medium text-[#0f1f2e] placeholder:font-normal placeholder:text-slate-400 outline-none"
                              />
                              {subdomainStatus === 'available' && (
                                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 fill-[#0e8b53] text-white" />
                              )}
                            </div>
                            <span className="shrink-0 text-[13.5px] font-semibold text-[#3f5261]">
                              .pharmacy.com
                            </span>
                          </div>
                          {errors.subdomain ? (
                            <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                              {errors.subdomain}
                            </p>
                          ) : subdomainStatus === 'available' ? (
                            <p className="mt-1.5 pl-3 text-xs font-semibold text-[#0b7a48]">
                              âœ“ https://{form.subdomain}.pharmacy.com is available
                            </p>
                          ) : subdomainStatus === 'taken' ? (
                            <p className="mt-1.5 pl-3 text-xs font-medium text-red-600">
                              This subdomain is reserved. Please try another name.
                            </p>
                          ) : (
                            <p className="mt-1.5 pl-3 text-xs text-[#64748b]">
                              Customers will visit your store at this web address.
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {step === 2 && (
                      <motion.div
                        key="step-2"
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="reg-dl"
                              className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                            >
                              Drug License Number
                            </label>
                            <div className="relative">
                              <FileCheck2 className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                              <input
                                id="reg-dl"
                                type="text"
                                value={form.drugLicense}
                                onChange={(e) => updateField('drugLicense', e.target.value)}
                                placeholder="DL-UP-2026-00123"
                                className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                  errors.drugLicense
                                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                    : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                                }`}
                              />
                            </div>
                            {errors.drugLicense && (
                              <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                                {errors.drugLicense}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="reg-gst"
                              className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                            >
                              GST Number <span className="font-normal text-slate-400">(Optional)</span>
                            </label>
                            <div className="relative">
                              <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                              <input
                                id="reg-gst"
                                type="text"
                                value={form.gstNumber}
                                onChange={(e) =>
                                  updateField('gstNumber', e.target.value.toUpperCase())
                                }
                                placeholder="09AABCU9603R1ZM"
                                className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm uppercase text-[#0f1f2e] placeholder:normal-case placeholder:text-slate-400 outline-none transition focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="reg-city"
                              className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                            >
                              City
                            </label>
                            <div className="relative">
                              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                              <input
                                id="reg-city"
                                type="text"
                                value={form.city}
                                onChange={(e) => updateField('city', e.target.value)}
                                placeholder="Lucknow"
                                className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                  errors.city
                                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                    : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                                }`}
                              />
                            </div>
                            {errors.city && (
                              <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                                {errors.city}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="reg-state"
                              className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                            >
                              State
                            </label>
                            <input
                              id="reg-state"
                              type="text"
                              value={form.state}
                              onChange={(e) => updateField('state', e.target.value)}
                              placeholder="Uttar Pradesh"
                              className={`w-full rounded-full border bg-white px-4 py-2.5 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                errors.state
                                  ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                  : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                              }`}
                            />
                            {errors.state && (
                              <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                                {errors.state}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="reg-address"
                            className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                          >
                            Store Address <span className="font-normal text-slate-400">(Optional)</span>
                          </label>
                          <textarea
                            id="reg-address"
                            rows={2}
                            value={form.address}
                            onChange={(e) => updateField('address', e.target.value)}
                            placeholder="Shop no., street, landmark, PIN code"
                            className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="reg-password"
                              className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                            >
                              Create Password
                            </label>
                            <div className="relative">
                              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                              <input
                                id="reg-password"
                                type={showPassword ? 'text' : 'password'}
                                value={form.password}
                                onChange={(e) => updateField('password', e.target.value)}
                                placeholder="Min. 6 characters"
                                className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-10 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                  errors.password
                                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                    : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                                }`}
                              />
                              <button
                                type="button"
                                aria-label="Toggle password visibility"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                            {errors.password && (
                              <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                                {errors.password}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="reg-confirm-password"
                              className="mb-1.5 block text-[13.5px] font-semibold text-[#182d3d]"
                            >
                              Confirm Password
                            </label>
                            <div className="relative">
                              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                              <input
                                id="reg-confirm-password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={form.confirmPassword}
                                onChange={(e) => updateField('confirmPassword', e.target.value)}
                                placeholder="Re-enter password"
                                className={`w-full rounded-full border bg-white py-2.5 pl-10 pr-10 text-sm text-[#0f1f2e] placeholder:text-slate-400 outline-none transition ${
                                  errors.confirmPassword
                                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                    : 'border-slate-200 focus:border-[#0c854e] focus:ring-2 focus:ring-[#0c854e]/15'
                                }`}
                              />
                              <button
                                type="button"
                                aria-label="Toggle confirm password visibility"
                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                            {errors.confirmPassword && (
                              <p className="mt-1 pl-3 text-xs font-medium text-red-600">
                                {errors.confirmPassword}
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {step === 3 && (
                      <motion.div
                        key="step-3"
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="space-y-2.5">
                          {plans.map((plan) => {
                            const active = form.planName === plan.name
                            return (
                              <button
                                key={plan.name}
                                type="button"
                                onClick={() => setForm((prev) => ({ ...prev, planName: plan.name, planKey: plan.key }))}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                                  active
                                    ? 'border-[#0c854e] bg-[#effaf4] ring-2 ring-[#0c854e]/15'
                                    : 'border-slate-200 bg-white hover:border-[#9ed6bc]'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                      active
                                        ? 'border-[#0c854e] bg-[#0c854e] text-white'
                                        : 'border-slate-300'
                                    }`}
                                  >
                                    {active && <Check className="h-3 w-3" strokeWidth={3} />}
                                  </span>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-bold text-[#0f1f2e]">
                                        {plan.name}
                                      </span>
                                      {plan.popular && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0b7a48] px-2 py-0.5 text-[10px] font-bold text-white">
                                          <Sparkles className="h-2.5 w-2.5" />
                                          Popular
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs text-[#526575]">{plan.tagline}</div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-base font-extrabold text-[#075e38]">
                                    {plan.priceLabel}
                                  </span>
                                  <span className="block text-[11px] font-medium text-[#64748b]">
                                    {plan.period}
                                  </span>
                                </div>
                              </button>
                            )
                          })}
                        </div>

                        {/* Summary */}
                        <div className="rounded-2xl border border-slate-200/80 bg-[#f8fbf9] p-4 text-xs">
                          <div className="mb-2 font-bold uppercase tracking-wide text-[#0b7a48]">
                            Account Summary
                          </div>
                          <div className="grid grid-cols-2 gap-y-1.5 text-[#334155]">
                            <span className="text-[#64748b]">Pharmacy:</span>
                            <span className="text-right font-semibold text-[#0f1f2e]">
                              {form.pharmacyName}
                            </span>
                            <span className="text-[#64748b]">Owner:</span>
                            <span className="text-right font-semibold text-[#0f1f2e]">
                              {form.ownerName}
                            </span>
                            <span className="text-[#64748b]">Website:</span>
                            <span className="text-right font-bold text-[#0b7a48]">
                              {form.subdomain}.pharmacy.com
                            </span>
                            <span className="text-[#64748b]">Location:</span>
                            <span className="text-right font-semibold text-[#0f1f2e]">
                              {form.city}, {form.state}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#4b5d6b]">
                            <input
                              type="checkbox"
                              checked={form.agreeTerms}
                              onChange={(e) => updateField('agreeTerms', e.target.checked)}
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0c854e] accent-[#0c854e]"
                            />
                            <span>
                              I confirm the pharmacy details are accurate and agree to Pharmora&apos;s{' '}
                              <span className="font-semibold text-[#0b7a48]">Terms of Service</span>{' '}
                              and{' '}
                              <span className="font-semibold text-[#0b7a48]">Privacy Policy</span>.
                            </span>
                          </label>
                          {errors.agreeTerms && (
                            <p className="mt-1 pl-6 text-xs font-medium text-red-600">
                              {errors.agreeTerms}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {submitError && (
                    <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {submitError}
                    </p>
                  )}

                  {/* Footer Actions */}
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={handleBack}
                        disabled={submitting}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#1e3141] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onSwitchToLogin}
                        className="cursor-pointer text-xs font-semibold text-[#4b5d6b] transition hover:text-[#0b7a48]"
                      >
                        Already have an account?{' '}
                        <span className="font-bold text-[#0b7a48] underline underline-offset-2">
                          Login
                        </span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#0d8c53] to-[#07663c] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_20px_-8px_rgba(7,102,60,0.65)] transition hover:from-[#109a5c] hover:to-[#087344] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <span>{submitting ? 'Please wait...' : step < 3 ? 'Continue' : 'Create Account'}</span>
                      {!submitting && <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />}
                    </button>
                  </div>
                </form>
              )}
            </div>
      </motion.div>
    </motion.div>
  )
}

const CreatePharmacyModal = ({ isOpen, initialPlan, onClose, onComplete, onSwitchToLogin }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <CreatePharmacyWizard
          key={initialPlan || 'default'}
          initialPlan={initialPlan}
          onClose={onClose}
          onComplete={onComplete}
          onSwitchToLogin={onSwitchToLogin}
        />
      )}
    </AnimatePresence>
  )
}

export default CreatePharmacyModal





