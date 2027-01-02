import React, { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { adminApi } from '../../StoreAdmin/services/api'
import {
  Activity,
  Award,
  Baby,
  BriefcaseMedical,
  CheckCircle2,
  ChevronRight,
  Clock,
  Droplets,
  FileText,
  HeartPulse,
  IdCard,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Store,
  User,
  Users,
  Wind,
} from 'lucide-react'
import StoreMapCard from '../StoreMapCard'
import pharmacistHero from '../../assets/public-pharmacist-hero.jpg'

const CATEGORIES = [
  { label: 'Cold & cough', query: 'Cold & Cough', icon: Wind },
  { label: 'Everyday essentials', query: 'Wellness', icon: Sparkles },
  { label: 'Baby care', query: 'Baby', icon: Baby },
  { label: 'Vitamins', query: 'Vitamins', icon: Pill },
  { label: 'First aid', query: 'Fever & Pain', icon: BriefcaseMedical },
  { label: 'Prescription medicines', query: 'Antibiotic', icon: FileText },
]

const HEALTH_SERVICES = [
  { label: 'Basic health checkups', icon: Stethoscope },
  { label: 'Blood pressure check', icon: Activity },
  { label: 'Blood sugar (Blood glucose) check', icon: Droplets },
  { label: 'Health and medication guidance', icon: HeartPulse },
  { label: 'Prescription support & counseling', icon: Pill },
]

const PublicHome = () => {
  const navigate = useNavigate()
  const { store, medicines, locationLabel, basePath, waHref, cleanPhone } = useOutletContext()
  const [searchQuery, setSearchQuery] = useState('')
  const [enquiry, setEnquiry] = useState({ name: '', phone: '', question: '' })
  const [enquirySent, setEnquirySent] = useState(false)
  const [enquirySubmitting, setEnquirySubmitting] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')

  const handleCatalogSearch = (e) => {
    e.preventDefault()
    const q = searchQuery.trim()
    navigate(q ? `${basePath}/medicines?q=${encodeURIComponent(q)}` : `${basePath}/medicines`)
  }

  const handleEnquirySubmit = async (e) => {
    e.preventDefault()
    setEnquirySubmitting(true)
    setEnquiryError('')
    try {
      await adminApi.submitPublicEnquiry({ ...enquiry, subdomain: store.subdomain })
      setEnquirySent(true)
    } catch (err) {
      setEnquiryError(err.message || 'Could not send your enquiry. Please try again.')
    } finally {
      setEnquirySubmitting(false)
    }
  }

  const isOrderMode = store.shopMode === 'online_orders'

  return (
    <div className="bg-[#fdf9f4]">
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#ebf3f0] via-[#eff5f2] to-[#e4eee9]">
        {/* Pharmacist Photo Backdrop on Desktop */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          <img
            src={pharmacistHero}
            alt={`Pharmacist at ${store.name}`}
            className="h-full w-full object-cover object-[78%_14%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#ebf3f0] via-[#ebf3f0]/95 via-44% to-transparent to-72%" />
        </div>

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 py-11 sm:px-8 lg:min-h-[430px] lg:grid-cols-12 lg:py-12">
          <div className="z-10 lg:col-span-7">
            <h1 className="font-serif text-[2.45rem] font-bold leading-[1.08] tracking-tight text-[#0e4741] sm:text-[3.1rem] lg:text-[3.35rem]">
              Your neighborhood
              <br />
              pharmacy, here to{' '}
              <span className="relative inline-block">
                <span>help.</span>
                <svg
                  viewBox="0 0 130 16"
                  className="absolute -bottom-1.5 left-0 h-3.5 w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 12C35 3 88 2 127 9"
                    stroke="#eb633c"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-4 max-w-[465px] text-[16px] leading-relaxed text-[#2f4945] sm:text-[17px]">
              Browse our medicines and health essentials, or contact us to check availability.
            </p>

            {/* Search Catalog Bar */}
            <form
              onSubmit={handleCatalogSearch}
              className="mt-6 flex max-w-[485px] items-center gap-2 rounded-full border border-[#d6ddd8] bg-white p-1.5 shadow-[0_12px_28px_-14px_rgba(14,71,65,0.22)]"
            >
              <Search className="ml-3 h-4.5 w-4.5 shrink-0 text-[#5a6f6c]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isOrderMode ? 'Search medicines to order...' : 'Search our catalog (browse only)'
                }
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#14302d] placeholder:text-[#6f827f] outline-none"
              />
              <button
                type="submit"
                className="shrink-0 cursor-pointer rounded-full bg-[#eb633c] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#d8522d]"
              >
                Search catalog
              </button>
            </form>

            <p className="mt-2.5 max-w-[475px] text-[11.5px] italic text-[#4d625f]">
              {isOrderMode
                ? 'Online ordering enabled — add items to cart and pay at the shop or on delivery.'
                : 'Browse medicines, health essentials and more. This is for information only (not for ordering, booking or reservation).'}
            </p>
          </div>

          {/* Right Slot: Mobile Image + Licensed Pharmacist Pill */}
          <div className="relative lg:col-span-5 lg:min-h-[340px]">
            <div className="overflow-hidden rounded-3xl border border-white/80 bg-white shadow-md lg:hidden">
              <img
                src={pharmacistHero}
                alt={`Pharmacist at ${store.name}`}
                className="h-[260px] w-full object-cover object-[78%_14%]"
              />
            </div>

            <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-white/90 bg-white/95 px-3.5 py-2 shadow-md backdrop-blur-xs lg:absolute lg:left-[8%] lg:top-8 lg:mt-0">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fef1eb] text-[#eb633c]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[11.5px] font-bold text-[#0e4741]">Licensed</p>
                <p className="text-[11px] font-semibold text-[#5b6f6c]">pharmacist</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TRUST STRIP ================= */}
      <section className="border-y border-[#ebe2d6] bg-[#fffaf4]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:gap-0">
          {[
            { icon: Award, line1: 'Genuine medicines', line2: 'from trusted sources' },
            { icon: Users, line1: 'Personal guidance', line2: 'from a qualified pharmacist' },
            { icon: Store, line1: 'Your neighborhood pharmacy', line2: `in ${locationLabel.split(',')[0]}` },
            { icon: HeartPulse, line1: 'Trusted by', line2: 'local families' },
          ].map((item, idx) => {
            const Icon = item.icon
            return (
              <div
                key={item.line1}
                className={`flex items-center gap-3 px-2 lg:justify-center lg:px-4 ${
                  idx !== 0 ? 'lg:border-l lg:border-[#e7ddd0]' : ''
                }`}
              >
                <Icon className="h-6 w-6 shrink-0 text-[#eb633c]" strokeWidth={1.8} />
                <div className="text-xs leading-snug">
                  <p className="font-bold text-[#153430]">{item.line1}</p>
                  <p className="font-medium text-[#5a6d6a]">{item.line2}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ================= BROWSE BY CATEGORY ================= */}
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-11 sm:px-8">
        <h2 className="font-serif text-[1.65rem] font-bold tracking-tight text-[#0e4741] sm:text-[1.85rem]">
          Browse by category
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            return (
              <Link
                key={cat.label}
                to={`${basePath}/medicines?category=${encodeURIComponent(cat.query)}`}
                className="group flex flex-col items-center justify-center rounded-2xl border border-[#e7dfd3] bg-white px-3 py-5 text-center shadow-[0_6px_18px_-12px_rgba(14,71,65,0.16)] transition hover:-translate-y-0.5 hover:border-[#eb633c]/60"
              >
                <Icon
                  className="mb-2.5 h-8 w-8 text-[#0e4741] transition group-hover:scale-105 group-hover:text-[#eb633c]"
                  strokeWidth={1.8}
                />
                <span className="text-[13px] font-bold leading-snug text-[#153430]">
                  {cat.label}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ================= POPULAR MEDICINES ================= */}
      <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-[1.65rem] font-bold tracking-tight text-[#0e4741] sm:text-[1.85rem]">
            Popular medicines
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef0e9] px-3 py-1 text-xs font-semibold text-[#b84625]">
            <MapPin className="h-3.5 w-3.5 text-[#eb633c]" />
            In demand in {locationLabel}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {medicines.slice(0, 4).map((med) => (
            <div
              key={med.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#e7dfd3] bg-white shadow-[0_10px_24px_-16px_rgba(14,71,65,0.22)] transition hover:-translate-y-1 hover:border-[#b7d6cd]"
            >
              <div className="flex h-[170px] items-center justify-center bg-[#f6f7f6] p-3">
                {med.image ? (
                  <img src={med.image} alt={med.name} className="h-full w-full rounded-xl object-contain" />
                ) : (
                  <Pill className="h-12 w-12 text-[#9ab8ae]" aria-hidden="true" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[15px] font-extrabold leading-snug text-[#0e4741]">
                  {med.name}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-[#526764]">
                  {med.description || med.salt || med.brand || med.category}
                </p>
                <Link
                  to={`${basePath}/medicines?q=${encodeURIComponent(med.name)}`}
                  className="mt-3.5 inline-flex w-fit items-center gap-1 border-b border-[#0e4741] pb-0.5 text-xs font-bold text-[#0e4741] transition hover:border-[#eb633c] hover:text-[#eb633c]"
                >
                  <span>{isOrderMode ? 'View & order' : 'Ask about availability'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
          {medicines.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed border-[#d8d0c4] bg-white p-8 text-center text-sm text-[#5b6f6c]">
              No medicines have been published yet.
            </p>
          )}
        </div>
      </section>

      {/* ================= OUR HEALTH SERVICES ================= */}
      <section className="mx-auto max-w-6xl px-5 py-7 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-[1.65rem] font-bold tracking-tight text-[#0e4741] sm:text-[1.85rem]">
            Our health services
          </h2>
          <Link
            to={`${basePath}/services`}
            className="text-xs font-bold text-[#0e4741] underline decoration-[#eb633c] underline-offset-4 hover:text-[#eb633c]"
          >
            View all details
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {HEALTH_SERVICES.map((svc, idx) => {
            const Icon = svc.icon
            const isTeal = idx === 1 || idx === 2
            return (
              <Link
                key={svc.label}
                to={`${basePath}/services`}
                className="flex items-center gap-3 rounded-2xl border border-[#e3eae7] bg-[#eef4f2]/75 px-4 py-3.5 transition hover:border-[#0e4741]/40 hover:bg-white"
              >
                <Icon
                  className={`h-6 w-6 shrink-0 ${isTeal ? 'text-[#0e4741]' : 'text-[#eb633c]'}`}
                  strokeWidth={1.8}
                />
                <span className="text-[12.5px] font-bold leading-snug text-[#153430]">
                  {svc.label}
                </span>
              </Link>
            )
          })}
        </div>

        {/* Pharmacist & Prescription Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex items-center gap-4 rounded-2xl border border-[#cfe1dc] bg-[#edf5f2] p-5 lg:col-span-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#0e4741] shadow-2xs">
              <IdCard className="h-6 w-6" />
            </span>
            <div className="text-xs leading-snug">
              <p className="text-sm font-extrabold text-[#0e4741]">Our pharmacist</p>
              <p className="mt-0.5 text-[13px] font-bold text-[#153430]">Mr. {store.owner}</p>
              <p className="text-[#4a625e]">Registered Pharmacist (B.Pharm)</p>
              <p className="text-[#4a625e]">License No. {store.drugLicense}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-[#f5d6ca] bg-[#fef2ec] p-5 lg:col-span-7">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#eb633c] shadow-2xs">
              <FileText className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#0e4741]">
                Prescription medicines require a valid prescription and pharmacist review.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#5c4842]">
                Medicines such as antibiotics and other prescription-only medicines will be dispensed
                only against a valid prescription from a registered medical practitioner, subject to
                the pharmacist&apos;s review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= DARK TEAL CTA STRIP ================= */}
      <section className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0c4a43] via-[#10574f] to-[#0a3c37] px-6 py-5 text-white shadow-md md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
              <path
                d="M15 5H25V15H35V25H25V35H15V25H5V15H15V5Z"
                fill="#eb633c"
              />
            </svg>
            <p className="font-serif text-lg font-bold tracking-tight text-white sm:text-[1.35rem]">
              Need a medicine? Talk to our pharmacist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#0e4741] shadow-xs transition hover:bg-[#f4f8f6]"
            >
              <Phone className="h-3.5 w-3.5 text-[#0e4741]" />
              <span>Call {store.phone}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#0e4741] shadow-xs transition hover:bg-[#eef9f2]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#1fa855]" />
              <span>WhatsApp enquiry</span>
            </a>
          </div>
        </div>
      </section>

      {/* ================= ENQUIRY + VISIT STORE ================= */}
      <section className="mx-auto max-w-6xl px-5 pb-14 pt-9 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Enquiry Form */}
          <div className="lg:col-span-5">
            <h2 className="font-serif text-[1.65rem] font-bold text-[#0e4741]">
              Have a question?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4f6461]">
              Ask about a medicine, its availability, suitable alternatives, or our shop services.
            </p>

            {enquirySent ? (
              <div className="mt-4 rounded-2xl border border-[#cbe6dc] bg-[#eef7f4] p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#0e6b61]" />
                <p className="mt-2 text-sm font-bold text-[#0e4741]">Enquiry sent!</p>
                <p className="mt-1 text-xs text-[#4b605c]">
                  We&apos;ll reply on {enquiry.phone} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEnquirySent(false)
                    setEnquiry({ name: '', phone: '', question: '' })
                  }}
                  className="mt-3 cursor-pointer text-xs font-bold text-[#eb633c] underline"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#647875]" />
                    <input
                      required
                      type="text"
                      value={enquiry.name}
                      onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#dcd4c8] bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#0e4741]"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#647875]" />
                    <input
                      required
                      type="tel"
                      value={enquiry.phone}
                      onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })}
                      placeholder="Mobile number"
                      className="w-full rounded-xl border border-[#dcd4c8] bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#0e4741]"
                    />
                  </div>
                </div>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-[#647875]" />
                  <textarea
                    required
                    rows={2}
                    value={enquiry.question}
                    onChange={(e) => setEnquiry({ ...enquiry, question: e.target.value })}
                    placeholder="Your question (e.g., about a medicine, availability, or a service)"
                    className="w-full resize-none rounded-xl border border-[#dcd4c8] bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#0e4741]"
                  />
                </div>
                {enquiryError && <p role="alert" className="text-xs font-medium text-red-600">{enquiryError}</p>}
                <button
                  type="submit"
                  disabled={enquirySubmitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0e4741] py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#145e56] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{enquirySubmitting ? 'Sending...' : 'Send enquiry'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Visit Store + Map */}
          <div className="lg:col-span-7">
            <h2 className="font-serif text-[1.65rem] font-bold text-[#0e4741]">Visit our store</h2>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-3.5 text-xs text-[#3f5552]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#eb633c]" />
                  <div>
                    <p className="font-extrabold text-[#0e4741]">{store.name}</p>
                    <p className="mt-0.5 leading-relaxed">{store.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#eb633c]" />
                  <div>
                    <p className="font-extrabold text-[#0e4741]">Store hours</p>
                    <p>Mon – Sat : 8:00 AM – 10:00 PM</p>
                    <p>Sunday : 9:00 AM – 9:00 PM</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#eb633c]" />
                  <div>
                    <p className="font-extrabold text-[#0e4741]">Call the store</p>
                    <a
                      href={`tel:${cleanPhone}`}
                      className="text-sm font-extrabold text-[#153430] hover:text-[#eb633c]"
                    >
                      {store.phone}
                    </a>
                  </div>
                </div>
              </div>

              <StoreMapCard
                storeName={store.name}
                locationLabel={locationLabel}
                className="h-[190px]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PublicHome
