import React, { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useParams } from 'react-router-dom'
import { Mail, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react'
import { FaInstagram, FaWhatsapp } from 'react-icons/fa6'
import { extractCityArea, loadStoreData, saveStoreData } from './storeStorage'
import { adminApi } from '../StoreAdmin/services/api'

const OrangeCross = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    <path
      d="M18 7C18 5.34 19.34 4 21 4H27C28.66 4 30 5.34 30 7V18H41C42.66 18 44 19.34 44 21V27C44 28.66 42.66 30 41 30H30V41C30 42.66 28.66 44 27 44H21C19.34 44 18 42.66 18 41V30H7C5.34 30 4 28.66 4 27V21C4 19.34 5.34 18 7 18H18V7Z"
      fill="#eb633c"
    />
    <rect x="21" y="13" width="6" height="22" rx="3" fill="#ffffff" opacity="0.95" />
    <rect x="13" y="21" width="22" height="6" rx="3" fill="#ffffff" opacity="0.95" />
  </svg>
)

const PublicSiteLayout = () => {
  const { subdomain = 'sudheer' } = useParams()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [store, setStore] = useState(() => loadStoreData(subdomain))
  const [medicineState, setMedicineState] = useState({ subdomain, medicines: [] })
  const medicines = medicineState.subdomain === subdomain ? medicineState.medicines : []
  const [siteError, setSiteError] = useState('')

  useEffect(() => {
    let active = true
    adminApi.publicSite(subdomain)
      .then(({ pharmacy, medicines: publicMedicines = [] }) => {
        if (!active) return
        const address = String(pharmacy.address || '').trim()
        const city = String(pharmacy.city || '').trim()
        const state = String(pharmacy.state || '').trim()
        const addressSuffix = [city, state].filter(Boolean).join(', ')
        const fullAddress = !address
          ? addressSuffix
          : addressSuffix && address.toLowerCase().endsWith(addressSuffix.toLowerCase())
            ? address
            : [address, city, state].filter(Boolean).join(', ')
        const websiteStore = {
          ...loadStoreData(subdomain),
          name: pharmacy.website?.name || pharmacy.name,
          websiteName: pharmacy.website?.name || pharmacy.name,
          logo: pharmacy.website?.logo || '',
          tagline: pharmacy.website?.tagline || '',
          phone: pharmacy.phone || '',
          email: pharmacy.email || '',
          address: fullAddress,
          whatsapp: pharmacy.website?.whatsapp || pharmacy.phone || '',
          shopMode: pharmacy.website?.shopMode || 'stock_only',
          subdomain: pharmacy.subdomain,
          domain: `${pharmacy.subdomain}.pharmacy.com`,
        }
        const medicinesWithIds = publicMedicines.map((medicine) => ({
          ...medicine,
          id: String(medicine._id || medicine.id),
        }))
        setStore(websiteStore)
        setMedicineState({ subdomain, medicines: medicinesWithIds })
        setSiteError('')
        saveStoreData(websiteStore)
      })
      .catch((error) => {
        if (active) setSiteError(error.message || 'Could not load live pharmacy website data.')
      })
    return () => {
      active = false
    }
  }, [subdomain])

  const locationLabel = useMemo(() => extractCityArea(store.address), [store.address])
  const basePath = `/site/${store.subdomain}`

  const navLinks = [
    { label: 'Home', to: basePath, end: true },
    { label: 'Medicines', to: `${basePath}/medicines` },
    { label: 'Health services', to: `${basePath}/services` },
    { label: 'About', to: `${basePath}/about` },
    { label: 'Contact', to: `${basePath}/contact` },
  ]

  const cleanPhone = store.phone.replace(/\s+/g, '')
  const waHref = `https://wa.me/${store.whatsapp || cleanPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello ${store.name}, I would like to ask about medicine availability.`
  )}`

  return (
    <div className="flex min-h-screen flex-col bg-[#fdf9f4] text-[#14302d]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e9e2d8] bg-[#fdfaf6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          {/* Store Logo */}
          <NavLink to={basePath} className="inline-flex items-center gap-2.5">
            {store.logo ? (
              <img src={store.logo} alt={`${store.name} logo`} className="h-9 w-9 shrink-0 rounded-lg object-contain" />
            ) : (
              <OrangeCross className="h-9 w-9 shrink-0" />
            )}
            <div className="leading-tight">
              <div className="font-serif text-[1.15rem] font-bold tracking-tight text-[#0e4741]">
                {store.name}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5b6f6c]">
                <span>{locationLabel}</span>
                <span className="inline-block h-[2px] w-4 rounded-full bg-[#eb633c]" />
              </div>
              {store.tagline && (
                <div className="mt-0.5 max-w-[230px] truncate text-[10px] font-medium text-[#5b6f6c]">
                  {store.tagline}
                </div>
              )}
            </div>
          </NavLink>

          {/* Desktop 5-Page Nav */}
          <nav aria-label="Pharmacy website navigation" className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `relative py-1.5 text-[14.5px] font-semibold transition ${
                    isActive
                      ? 'text-[#0e4741]'
                      : 'text-[#3f5552] hover:text-[#0e4741]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full bg-[#eb633c]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Call Button */}
          <a
            href={`tel:${cleanPhone}`}
            className="hidden items-center gap-2.5 rounded-full bg-[#0e4741] px-5 py-2.5 text-white shadow-sm transition hover:bg-[#135c54] sm:inline-flex"
          >
            <Phone className="h-4 w-4 shrink-0" />
            <span className="leading-tight">
              <span className="block text-[11px] font-medium text-emerald-100/90">
                Call the store
              </span>
              <span className="block text-xs font-extrabold tracking-wide">{store.phone}</span>
            </span>
          </a>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            aria-label="Toggle website menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#d8d0c4] bg-white text-[#0e4741] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="border-t border-[#e9e2d8] bg-[#fdfaf6] px-5 pb-5 pt-3 shadow-lg lg:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#e6f1ee] text-[#0e4741]'
                        : 'text-[#3f5552] hover:bg-[#f2ece3]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <a
              href={`tel:${cleanPhone}`}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0e4741] py-2.5 text-sm font-bold text-white"
            >
              <Phone className="h-4 w-4" /> Call {store.phone}
            </a>
          </div>
        )}
      </header>

      {/* Active Page */}
      <main className="flex-1">
        {siteError && (
          <div role="alert" className="bg-amber-50 px-5 py-2 text-center text-xs font-medium text-amber-900">
            Live website data could not be refreshed: {siteError}
          </div>
        )}
        <Outlet context={{ store, medicines, locationLabel, basePath, waHref, cleanPhone }} />
      </main>

      {/* Footer */}
      <footer className="bg-[#0d443e] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-12">
          {/* Logo */}
          <div className="lg:col-span-3">
            <div className="inline-flex items-center gap-2.5">
              {store.logo ? (
                <img src={store.logo} alt={`${store.name} logo`} className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain" />
              ) : (
                <OrangeCross className="h-9 w-9 shrink-0" />
              )}
              <div className="leading-tight">
                <div className="font-serif text-lg font-bold text-white">{store.name}</div>
                <div className="text-[11px] font-medium text-emerald-100/80">{locationLabel}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="lg:border-l lg:border-white/15 lg:pl-6 lg:col-span-3">
            <p className="text-xs leading-relaxed text-emerald-100/85">
              Your neighborhood pharmacy in {locationLabel}, for genuine medicines, everyday health
              essentials and trusted pharmacist guidance.
            </p>
          </div>

          {/* Quick links */}
          <div className="lg:border-l lg:border-white/15 lg:pl-6 lg:col-span-2">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-white">
              Quick links
            </h4>
            <ul className="space-y-1.5 text-xs text-emerald-100/85">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <NavLink to={link.to} end={link.end} className="transition hover:text-[#f89b7e]">
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:border-l lg:border-white/15 lg:pl-6 lg:col-span-3">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-white">
              Contact
            </h4>
            <ul className="space-y-2 text-xs text-emerald-100/85">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#f38b6b]" />
                <span>{store.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#f38b6b]" />
                <span className="truncate">{store.email}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f38b6b]" />
                <span>{store.address}</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="lg:border-l lg:border-white/15 lg:pl-6 lg:col-span-1">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-white">
              Follow
            </h4>
            <div className="flex items-center gap-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#eb633c]"
              >
                <FaInstagram className="h-4 w-4" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#25d366]"
              >
                <FaWhatsapp className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-3.5 text-center text-[11px] text-emerald-100/70">
          © 2026 {store.name}. Powered by Pharmora ERP.
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-lg transition hover:scale-105 hover:bg-[#199449]"
      >
        <MessageCircle className="h-6 w-6 fill-white/20" />
      </a>
    </div>
  )
}

export default PublicSiteLayout
