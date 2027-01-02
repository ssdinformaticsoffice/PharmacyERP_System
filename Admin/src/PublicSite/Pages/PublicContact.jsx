import React, { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { adminApi } from '../../StoreAdmin/services/api'
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  User,
} from 'lucide-react'
import StoreMapCard from '../StoreMapCard'

const FAQS = [
  {
    q: 'Can I check if a medicine is in stock before visiting?',
    a: 'Yes! Use the Medicines page to browse stock or tap WhatsApp Enquiry to ask our pharmacist directly for instant confirmation.',
  },
  {
    q: 'Do I need a prescription for antibiotics?',
    a: 'Yes. Prescription-only medicines (including antibiotics) are dispensed strictly against a valid prescription reviewed by our registered pharmacist.',
  },
  {
    q: 'What are your store timings on Sunday?',
    a: 'We are open Monday to Saturday from 8:00 AM to 10:00 PM, and on Sunday from 9:00 AM to 9:00 PM.',
  },
  {
    q: 'Can I request a monthly refill reminder?',
    a: 'Certainly. Just share your medicine list via the enquiry form or WhatsApp and we will keep your refill ready on time.',
  },
]

const PublicContact = () => {
  const { store, locationLabel, waHref, cleanPhone } = useOutletContext()
  const [form, setForm] = useState({ name: '', phone: '', email: '', question: '' })
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [openFaq, setOpenFaq] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await adminApi.submitPublicEnquiry({ ...form, subdomain: store.subdomain })
      setSent(true)
    } catch (err) {
      setError(err.message || 'Could not send your enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-[#fdf9f4]">
      {/* Hero */}
      <section className="border-b border-[#e8dfd2] bg-gradient-to-br from-[#eaf3f0] via-[#f5f7f3] to-[#fdf9f4] py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <span className="inline-flex rounded-full bg-[#fef1eb] px-3.5 py-1 text-xs font-bold text-[#c84b28] ring-1 ring-[#f6cfc2]">
            Visit or Message Us
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0e4741] sm:text-4xl">
            Contact {store.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#425a56] sm:text-base">
            Have a question about a medicine, its availability, suitable alternatives, or our
            in-store health services? We&apos;re happy to help.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Form */}
          <div className="rounded-3xl border border-[#e6dfd4] bg-white p-6 shadow-xs sm:p-7 lg:col-span-6">
            <h2 className="font-serif text-2xl font-bold text-[#0e4741]">Have a question?</h2>
            <p className="mt-1 text-sm text-[#526764]">
              Leave your details and our pharmacist will get back to you shortly.
            </p>

            {sent ? (
              <div className="mt-6 rounded-2xl border border-[#cbe6dc] bg-[#eef7f4] p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#0e6b61]" />
                <h3 className="mt-3 font-serif text-xl font-bold text-[#0e4741]">Enquiry sent!</h3>
                <p className="mt-1 text-xs text-[#4b605c]">
                  Thank you, {form.name}. Our team will contact you at {form.phone} soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false)
                    setForm({ name: '', phone: '', email: '', question: '' })
                  }}
                  className="mt-4 cursor-pointer rounded-full bg-[#0e4741] px-5 py-2 text-xs font-bold text-white"
                >
                  Send another question
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647875]" />
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#dcd4c8] bg-[#fdfcfa] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#0e4741]"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647875]" />
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Mobile number"
                      className="w-full rounded-xl border border-[#dcd4c8] bg-[#fdfcfa] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#0e4741]"
                    />
                  </div>
                </div>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647875]" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email address (optional)"
                    className="w-full rounded-xl border border-[#dcd4c8] bg-[#fdfcfa] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#0e4741]"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  placeholder="Your question (e.g., about a medicine, availability, or a service)"
                  className="w-full resize-none rounded-xl border border-[#dcd4c8] bg-[#fdfcfa] p-3.5 text-sm outline-none focus:border-[#0e4741]"
                />
                {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0e4741] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#145e56] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Sending...' : 'Send enquiry'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Info + Map */}
          <div className="space-y-5 lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#e6dfd4] bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0e4741]">
                  <Phone className="h-4 w-4 text-[#eb633c]" /> Call us
                </div>
                <a
                  href={`tel:${cleanPhone}`}
                  className="mt-1.5 block text-sm font-extrabold text-[#14302d] hover:text-[#eb633c]"
                >
                  {store.phone}
                </a>
              </div>
              <div className="rounded-2xl border border-[#e6dfd4] bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0e4741]">
                  <MessageCircle className="h-4 w-4 text-[#1fa855]" /> WhatsApp
                </div>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 block text-sm font-extrabold text-[#1fa855] hover:underline"
                >
                  Chat with pharmacist
                </a>
              </div>
              <div className="rounded-2xl border border-[#e6dfd4] bg-white p-4 sm:col-span-2">
                <div className="flex items-start gap-2.5 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#eb633c]" />
                  <div>
                    <p className="font-bold text-[#0e4741]">{store.name}</p>
                    <p className="mt-0.5 text-xs text-[#4f6461]">{store.address}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-start gap-2.5 border-t border-[#f0e9df] pt-3 text-xs text-[#4f6461]">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#eb633c]" />
                  <div>
                    <p><strong className="text-[#0e4741]">Mon – Sat:</strong> 8:00 AM – 10:00 PM</p>
                    <p><strong className="text-[#0e4741]">Sunday:</strong> 9:00 AM – 9:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <StoreMapCard storeName={store.name} locationLabel={locationLabel} className="h-[225px]" />
          </div>
        </div>

        {/* FAQs */}
        <div className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-[#0e4741]">
            Frequently asked questions
          </h2>
          <div className="mt-4 space-y-2.5">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-2xl border border-[#e6dfd4] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#0e4741]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#eb633c] transition ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-[#f0e9df] px-5 py-3.5 text-xs leading-relaxed text-[#4b605c]">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}

export default PublicContact
