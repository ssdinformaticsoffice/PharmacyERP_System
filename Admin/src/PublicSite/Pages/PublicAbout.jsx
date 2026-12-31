import React from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Award, CheckCircle2, Clock, HeartHandshake, ShieldCheck, Store } from 'lucide-react'
import pharmacistHero from '../../assets/public-pharmacist-hero.jpg'

const STATS = [
  { value: '10+', label: 'Years serving families' },
  { value: '2,500+', label: 'Medicines in catalog' },
  { value: '100%', label: 'Genuine sourced stock' },
  { value: '7 Days', label: 'Open every week' },
]

const PublicAbout = () => {
  const { store, locationLabel, basePath } = useOutletContext()

  return (
    <div className="bg-[#fdf9f4]">
      {/* Intro Hero */}
      <section className="border-b border-[#e8dfd2] bg-gradient-to-br from-[#eaf3f0] via-[#f5f7f3] to-[#fdf9f4] py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex rounded-full bg-[#fef1eb] px-3.5 py-1 text-xs font-bold text-[#c84b28] ring-1 ring-[#f6cfc2]">
              About Our Pharmacy
            </span>
            <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#0e4741] sm:text-4xl">
              Caring for {locationLabel} families with honest guidance &amp; genuine medicines.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#425a56] sm:text-base">
              {store.name} is your trusted neighborhood medical store. Every strip, bottle, and
              prescription we dispense is sourced directly from authorized distributors, stored in
              temperature-checked shelves, and checked carefully for batch and expiry dates.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`${basePath}/medicines`}
                className="rounded-full bg-[#0e4741] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#145e56]"
              >
                Browse medicines
              </Link>
              <Link
                to={`${basePath}/contact`}
                className="rounded-full border border-[#b9cac5] bg-white px-6 py-2.5 text-sm font-bold text-[#0e4741] transition hover:bg-[#edf5f2]"
              >
                Visit our store
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#d6e4df] bg-white shadow-md lg:col-span-5">
            <img
              src={pharmacistHero}
              alt={store.owner}
              className="h-[300px] w-full object-cover object-[78%_18%]"
            />
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#eb633c]">
                Registered Pharmacist
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold text-[#0e4741]">
                Mr. {store.owner}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#526764]">
                B.Pharm • License No. {store.drugLicense}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((st) => (
            <div
              key={st.label}
              className="rounded-2xl border border-[#e6dfd4] bg-white p-5 text-center shadow-2xs"
            >
              <p className="font-serif text-3xl font-bold text-[#0e4741]">{st.value}</p>
              <p className="mt-1 text-xs font-semibold text-[#5b6f6c]">{st.label}</p>
            </div>
          ))}
        </div>

        {/* Values */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: Award,
              title: 'Authorized sources only',
              desc: 'We procure exclusively from licensed stockists and pharmaceutical companies with verified batch invoices.',
            },
            {
              icon: HeartHandshake,
              title: 'Personal neighborhood care',
              desc: 'Our pharmacist knows your family refills and helps explain dosage timing clearly so nothing is missed.',
            },
            {
              icon: Clock,
              title: 'Reliable daily hours',
              desc: 'Open Monday to Saturday 8:00 AM – 10:00 PM and Sunday 9:00 AM – 9:00 PM for your urgent health needs.',
            },
          ].map((val) => {
            const Icon = val.icon
            return (
              <div
                key={val.title}
                className="rounded-3xl border border-[#e6dfd4] bg-white p-6 shadow-2xs"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fef1eb] text-[#eb633c]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-serif text-lg font-bold text-[#0e4741]">{val.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4f6461]">{val.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Compliance Details */}
        <div className="mt-10 rounded-3xl border border-[#cfe1dc] bg-[#edf5f2] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#0e4741]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#0e4741]">
                Licensing &amp; Quality Standards
              </h2>
              <p className="text-xs text-[#4b605c]">Full transparency for our customers</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-semibold text-[#647875]">Drug License No.</p>
              <p className="mt-1 font-bold text-[#0e4741]">{store.drugLicense}</p>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-semibold text-[#647875]">GST Registration</p>
              <p className="mt-1 font-bold text-[#0e4741]">{store.gstNumber}</p>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-semibold text-[#647875]">Store Status</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-bold text-[#0b7a48]">
                <CheckCircle2 className="h-4 w-4" /> Licensed &amp; Active
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#3e5652]">
            <Store className="h-4 w-4 text-[#eb633c]" />
            <span>{store.address}</span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PublicAbout
