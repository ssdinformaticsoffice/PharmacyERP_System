import React, { useMemo, useState } from 'react'
import { History, Mail, MapPin, Phone, Plus, Search, X } from 'lucide-react'
import { formatINR } from '../data/mockData'

const Customers = ({ customers, invoices, onAddCustomer }) => {
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(customers[0]?.id || null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(q) ||
        String(c.phone || '').includes(q) ||
        (c.address || '').toLowerCase().includes(q)
    )
  }, [customers, search])

  const selectedCustomer = customers.find((c) => c.id === selectedId) || filtered[0] || null
  const customerHistory = useMemo(() => {
    if (!selectedCustomer) return []
    return invoices.filter(
      (inv) =>
        inv.customerId === selectedCustomer.id || inv.customerName === selectedCustomer.name
    )
  }, [invoices, selectedCustomer])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
    }
    const created = await onAddCustomer?.(payload)
    if (created?.id) setSelectedId(created.id)
    setShowAdd(false)
    setForm({ name: '', phone: '', email: '', address: '', notes: '' })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[#0f1f2e]">Customers &amp; History</h2>
          <p className="text-xs text-[#64748b]">
            Click any customer to view their complete billing &amp; prescription history
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0b7a48] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#09643b]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Directory List */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs xl:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0f1f2e]">Customer List</h3>
            <span className="rounded-full bg-[#edf9f3] px-2.5 py-0.5 text-xs font-bold text-[#0b7a48]">
              {filtered.length} customers
            </span>
          </div>
          <div className="relative mb-3.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer by name or phone..."
              className="w-full rounded-full border border-slate-200 bg-[#f8fafb] py-2 pl-9 pr-4 text-sm outline-none focus:border-[#0c854e] focus:bg-white"
            />
          </div>

          <div className="space-y-2.5">
            {filtered.map((cust) => {
              const active = selectedCustomer?.id === cust.id
              return (
                <button
                  key={cust.id}
                  type="button"
                  onClick={() => setSelectedId(cust.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[#0c854e] bg-[#effaf4] ring-1 ring-[#0c854e]/20'
                      : 'border-slate-200/80 bg-white hover:border-[#9ed6bc]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e3f5ec] text-sm font-extrabold text-[#0b7a48]">
                       {(cust.name || 'C')
                         .split(' ')
                         .filter(Boolean)
                         .map((w) => w[0])
                         .join('')
                         .slice(0, 2)}
                     </span>
                     <div>
                       <p className="text-sm font-bold text-[#0f1f2e]">{cust.name}</p>
                       <p className="text-xs text-[#64748b]">{cust.phone} • {cust.visits || 0} visits</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-[#0f1f2e]">
                      {formatINR(cust.totalSpent)}
                    </p>
                    {(cust.pendingDue || 0) > 0 ? (
                      <span className="text-[11px] font-bold text-amber-700">
                        Due {formatINR(cust.pendingDue)}
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#0b7a48]">Settled</span>
                    )}
                  </div>
                </button>
              )
            })}
            {filtered.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-[#64748b]">
                No customers yet. Add one here or from the Billing page.
              </div>
            )}
          </div>
        </div>

        {/* Selected Customer History */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-6">
          {selectedCustomer ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-extrabold text-[#0f1f2e]">{selectedCustomer.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-[#526575]">
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#0b7a48]" />
                      +91 {selectedCustomer.phone}
                    </p>
                    {selectedCustomer.email && (
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#0b7a48]" />
                        {selectedCustomer.email}
                      </p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#0b7a48]" />
                      {selectedCustomer.address || 'Lucknow'}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-xl bg-[#edf9f3] px-3.5 py-2">
                    <p className="text-[10px] font-bold uppercase text-[#0b7a48]">Lifetime</p>
                    <p className="text-sm font-extrabold text-[#0f1f2e]">
                      {formatINR(selectedCustomer.totalSpent)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50 px-3.5 py-2">
                    <p className="text-[10px] font-bold uppercase text-amber-700">Pending</p>
                    <p className="text-sm font-extrabold text-[#0f1f2e]">
                      {formatINR(selectedCustomer.pendingDue)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedCustomer.notes && (
                <div className="mt-3 rounded-xl bg-[#f8fbf9] px-3.5 py-2 text-xs text-[#4b5d6b]">
                  <span className="font-bold text-[#0f1f2e]">Notes:</span> {selectedCustomer.notes}
                </div>
              )}

              <div className="mt-4">
                <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#0f1f2e]">
                  <History className="h-4 w-4 text-[#0b7a48]" />
                  <span>Purchase History ({customerHistory.length})</span>
                </h4>

                {customerHistory.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-[#64748b]">
                    No past invoices found for this customer yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customerHistory.map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-xl border border-slate-200/80 bg-[#fcfdfd] p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm font-bold text-[#0b7a48]">{inv.id}</span>
                            <span className="ml-2 text-xs text-[#64748b]">
                              {inv.date} • {inv.time}
                            </span>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              inv.status === 'Paid'
                                ? 'bg-[#e3f5ec] text-[#0b7a48]'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                        <ul className="mt-2 space-y-1 text-xs text-[#4b5d6b]">
                          {inv.items.map((item) => (
                            <li key={item.name} className="flex justify-between">
                              <span>
                                {item.name} × {item.qty}
                              </span>
                              <span>{formatINR(item.price * item.qty)}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-bold text-[#0f1f2e]">
                          <span>Paid via {inv.paymentMode}</span>
                          <span className="text-sm text-[#0b7a48]">{formatINR(inv.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-10 text-center text-sm text-[#64748b]">
              Select a customer to view their purchase history.
            </div>
          )}
        </div>
      </div>

      {/* Add Customer Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="absolute right-4 top-4 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-extrabold text-[#0f1f2e]">Add New Customer</h3>
            <div className="mt-4 space-y-3">
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Customer Full Name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit Mobile Number"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email (optional)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Area / Address"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Notes (e.g. monthly BP refill)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#0b7a48] px-6 py-2 text-sm font-bold text-white hover:bg-[#09643b]"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Customers
