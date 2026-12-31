import React from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Activity,
  CheckCircle2,
  Droplets,
  FileText,
  HeartPulse,
  MessageCircle,
  Phone,
  Pill,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'

const SERVICES = [
  {
    title: 'Basic health checkups',
    desc: 'Quick walk-in screenings for temperature, pulse rate, SpO2 oxygen level, and weight monitoring with personalized advice.',
    timing: 'Mon – Sun • 8:30 AM to 9:00 PM',
    badge: 'Walk-in',
    icon: Stethoscope,
    points: ['Digital thermometer & pulse check', 'Oxygen saturation (SpO2) reading', 'Immediate pharmacist referral advice'],
  },
  {
    title: 'Blood pressure check',
    desc: 'Accurate automated digital BP monitoring for regular hypertension tracking and elderly care.',
    timing: 'Mon – Sun • All store hours',
    badge: 'Free / ₹20',
    icon: Activity,
    points: ['Automated cuff calibration', 'BP log recorded on request', 'Lifestyle & timing guidance'],
  },
  {
    title: 'Blood sugar (Blood glucose) check',
    desc: 'Fasting and random blood glucose testing with single-use sterile lancets for fast, hygienic readings.',
    timing: 'Morning fasting slots from 8:00 AM',
    badge: 'Instant Result',
    icon: Droplets,
    points: ['Hygienic single-use strips', 'Results in under 60 seconds', 'Diabetes refill reminders'],
  },
  {
    title: 'Health and medication guidance',
    desc: 'One-on-one counseling on dosage timing, food interactions, generic alternatives, and home care essentials.',
    timing: 'Always available',
    badge: 'By Pharmacist',
    icon: HeartPulse,
    points: ['Clear before/after food instructions', 'Side-effect awareness checks', 'Safe OTC symptom support'],
  },
  {
    title: 'Prescription support & counseling',
    desc: 'Upload or bring your valid prescription for careful pharmacist verification, batch checking, and complete course explanation.',
    timing: 'Mon – Sun • Verified review',
    badge: 'Rx Verified',
    icon: Pill,
    points: ['Strict valid prescription compliance', 'Batch & expiry verification', 'Monthly refill scheduling'],
  },
]

const PublicServices = () => {
  const { store, locationLabel, waHref, cleanPhone } = useOutletContext()

  return (
    <div className="bg-[#fdf9f4]">
      {/* Page Hero */}
      <section className="border-b border-[#e8dfd2] bg-gradient-to-br from-[#eaf3f0] via-[#f5f7f3] to-[#fdf9f4] py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <span className="inline-flex rounded-full bg-[#fef1eb] px-3.5 py-1 text-xs font-bold text-[#c84b28] ring-1 ring-[#f6cfc2]">
            In-Store Care • {locationLabel}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0e4741] sm:text-4xl">
            Our health services
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#425a56] sm:text-base">
            More than a medicine counter — visit {store.name} for friendly health screenings,
            prescription review, and everyday wellness guidance from a qualified pharmacist.
          </p>
        </div>
      </section>

      {/* Service Cards */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SERVICES.map((svc) => {
            const Icon = svc.icon
            return (
              <div
                key={svc.title}
                className="flex flex-col rounded-3xl border border-[#e6dfd4] bg-white p-6 shadow-xs transition hover:border-[#b9d9d1]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fef1eb] text-[#eb633c]">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-[#ebf4f1] px-3 py-1 text-[11px] font-bold text-[#0e4741]">
                    {svc.badge}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-xl font-bold text-[#0e4741]">{svc.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4b605c]">{svc.desc}</p>

                <ul className="mt-4 space-y-2 border-t border-[#f0e9df] pt-4 text-xs font-medium text-[#2c4440]">
                  {svc.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0e6b61]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-[11.5px] font-semibold text-[#647875]">{svc.timing}</span>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e4741] underline decoration-[#eb633c] decoration-2 underline-offset-4 hover:text-[#eb633c]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
            )
          })}
        </div>

        {/* Prescription Safety Note */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex items-start gap-4 rounded-3xl border border-[#f5d6ca] bg-[#fef4ef] p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#eb633c] shadow-2xs">
              <FileText className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#0e4741]">
                Valid prescription required for Rx medicines
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5c4842]">
                Antibiotics, Schedule H, and prescription-only medicines are dispensed strictly
                against a valid prescription from a registered medical practitioner after pharmacist
                review.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-3xl border border-[#cfe1dc] bg-[#edf5f2] p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0e4741] shadow-2xs">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#0e4741]">
                Speak with {store.owner}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#3e5652]">
                Registered Pharmacist (B.Pharm) • License No. {store.drugLicense}. Have a question
                about dosages or substitutes? Call or message us directly.
              </p>
              <a
                href={`tel:${cleanPhone}`}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0e4741] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#145e56]"
              >
                <Phone className="h-3.5 w-3.5" /> {store.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PublicServices
