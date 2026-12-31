import React, { useState } from 'react'
import { CheckCircle2, Save, ShieldCheck } from 'lucide-react'

const Settings = ({ store, onUpdateStore }) => {
  const [form, setForm] = useState(store)
  const [saved, setSaved] = useState(false)
  const [prefs, setPrefs] = useState({
    lowStockAlert: true,
    expiryAlert: true,
    whatsappInvoice: true,
    dailySummary: false,
  })

  const handleSave = (e) => {
    e.preventDefault()
    onUpdateStore?.(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[#0f1f2e]">Store Settings</h2>
          <p className="text-xs text-[#64748b]">
            Manage store details, invoice numbering, GST defaults &amp; notifications
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f5ec] px-4 py-1.5 text-xs font-bold text-[#0b7a48]">
            <CheckCircle2 className="h-4 w-4" /> Settings saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Store & Invoice Info */}
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-8">
          <h3 className="border-b border-slate-100 pb-3 text-base font-bold text-[#0f1f2e]">
            Pharmacy &amp; Billing Preferences
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155]">Store Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155]">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155]">
                Drug License No.
              </label>
              <input
                type="text"
                value={form.drugLicense}
                onChange={(e) => setForm({ ...form, drugLicense: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155]">GST Number</label>
              <input
                type="text"
                value={form.gstNumber}
                onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155]">
                Invoice Prefix
              </label>
              <input
                type="text"
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155]">
                Default GST (%)
              </label>
              <select
                value={form.gstRate}
                onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              >
                <option value={0}>0% (Exempt)</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#334155]">
                Store Address
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a48] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#09643b]"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>

        {/* Notifications & Plan Card */}
        <div className="space-y-5 xl:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-sm font-bold text-[#0f1f2e]">Alert Preferences</h3>
            <div className="space-y-3">
              {[
                { key: 'lowStockAlert', label: 'Low stock alerts' },
                { key: 'expiryAlert', label: 'Batch expiry reminders (60 days)' },
                { key: 'whatsappInvoice', label: 'Share invoices on WhatsApp' },
                { key: 'dailySummary', label: 'Daily email sales summary' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between text-sm text-[#334155]"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[item.key]}
                    onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                    className="h-4 w-4 accent-[#0c854e]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-[#fffdf4] to-[#fff4d9] p-5 shadow-xs">
            <div className="flex items-center gap-2 text-amber-800">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="text-sm font-extrabold">{store.plan} Active</h3>
            </div>
            <p className="mt-1.5 text-xs text-amber-900/80">
              {store.trialDaysLeft} days remaining on your free trial. Upgrade to Monthly (₹999/mo)
              or Yearly (₹4,999/yr — Save 58%).
            </p>
            <a
              href="/#pricing"
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#0b7a48] py-2.5 text-xs font-bold text-white transition hover:bg-[#09643b]"
            >
              View Upgrade Plans
            </a>
          </div>
        </div>
      </form>
    </div>
  )
}

export default Settings
