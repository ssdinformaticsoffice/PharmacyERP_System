import React from 'react'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { FaFacebookF, FaLinkedinIn, FaXTwitter, FaYoutube } from 'react-icons/fa6'
import BrandLogo from './BrandLogo'

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const PLATFORM_LINKS = [
  { label: 'Smart POS & Billing', href: '#features' },
  { label: 'Inventory & Batch Tracking', href: '#features' },
  { label: 'GST Ready Reports', href: '#features' },
  { label: 'Public Website & QR', href: '#features' },
  { label: 'Customer History', href: '#features' },
]

const SOCIALS = [
  { label: 'Facebook', icon: FaFacebookF, href: '#contact' },
  { label: 'YouTube', icon: FaYoutube, href: '#contact' },
  { label: 'LinkedIn', icon: FaLinkedinIn, href: '#contact' },
  { label: 'X', icon: FaXTwitter, href: '#contact' },
]

const Footer = () => {
  return (
    <footer id="contact" className="scroll-mt-20 border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <BrandLogo size="sm" />
            <p className="max-w-xs text-sm leading-relaxed text-[#4b5d6b]">
              Complete Pharmacy ERP &amp; website platform built to simplify billing, inventory,
              GST compliance, and your online presence.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIALS.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full bg-[#edf3f0] text-[#0f2930] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0b7a48] hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-[#0f1f2e]">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-[#4b5d6b] transition hover:text-[#0b7a48]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-[#0f1f2e]">
              Platform
            </h3>
            <ul className="space-y-2.5">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-[#4b5d6b] transition hover:text-[#0b7a48]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Support */}
          <div>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-[#0f1f2e]">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-[#4b5d6b]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a48]" />
                <a href="tel:+919876543210" className="font-medium transition hover:text-[#0b7a48]">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a48]" />
                <a
                  href="mailto:support@pharmora.in"
                  className="font-medium transition hover:text-[#0b7a48]"
                >
                  support@pharmora.in
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a48]" />
                <span>Lucknow, Uttar Pradesh, India</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a48]" />
                <span>Mon – Sat: 9:00 AM – 8:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-slate-100 bg-[#f9fbfa]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-4 text-xs font-medium text-[#5a6d7d] sm:flex-row sm:px-8">
          <p>&copy; 2026 Pharmora. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#contact" className="transition hover:text-[#0b7a48]">
              Privacy Policy
            </a>
            <span className="h-3 w-px bg-slate-300" aria-hidden="true" />
            <a href="#contact" className="transition hover:text-[#0b7a48]">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
