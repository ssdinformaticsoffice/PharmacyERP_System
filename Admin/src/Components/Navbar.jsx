import React, { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'features', label: 'Features', href: '#features' },
  { id: 'pricing', label: 'Pricing', href: '#pricing' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]

const Navbar = ({ onLoginClick, onGetStartedClick }) => {
  const [activeLink, setActiveLink] = useState('home')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12)

      const scrollPosition = window.scrollY + 140
      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_LINKS[i].id)
        if (el && el.offsetTop <= scrollPosition) {
          setActiveLink(NAV_LINKS[i].id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (id) => {
    setActiveLink(id)
    setMobileOpen(false)
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_6px_24px_-14px_rgba(15,31,46,0.18)] border-b border-emerald-950/5'
          : 'bg-white/90 backdrop-blur-sm border-b border-emerald-950/[0.04]'
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeLink === link.id
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => handleNavClick(link.id)}
                className={`rounded-full px-5 py-2 text-[14.5px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#0b7a48] text-white shadow-[0_6px_16px_-6px_rgba(11,122,72,0.55)]'
                    : 'text-[#1c2f3f] hover:bg-[#edf9f3] hover:text-[#0b7a48]'
                }`}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={onLoginClick}
            className="cursor-pointer rounded-full border border-[#8fb3a2] bg-white px-6 py-2 text-[14.5px] font-semibold text-[#0b4a33] transition-all duration-200 hover:border-[#0b7a48] hover:bg-[#edf9f3]"
          >
            Login
          </button>
          <button
            type="button"
            onClick={onGetStartedClick}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#0c854e] to-[#08693e] px-6 py-2.5 text-[14.5px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(8,105,62,0.75)] transition-all duration-200 hover:from-[#0e9357] hover:to-[#097445] hover:shadow-[0_14px_26px_-10px_rgba(8,105,62,0.85)]"
          >
            <span>Get Started</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-[#0f1f2e] transition hover:bg-[#edf9f3] hover:text-[#0b7a48] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-5 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeLink === link.id
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => handleNavClick(link.id)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#0b7a48] text-white'
                      : 'text-[#1c2f3f] hover:bg-[#edf9f3] hover:text-[#0b7a48]'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onLoginClick?.()
              }}
              className="w-full cursor-pointer rounded-full border border-[#8fb3a2] bg-white px-5 py-2.5 text-sm font-semibold text-[#0b4a33] transition hover:bg-[#edf9f3]"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onGetStartedClick?.()
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0c854e] to-[#08693e] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
