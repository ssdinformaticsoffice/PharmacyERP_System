import React, { useMemo, useState } from 'react'
import { Mail, MessageSquareText, Phone, Search, Trash2 } from 'lucide-react'

const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'resolved', label: 'Resolved' },
]

const Enquiries = ({ enquiries, onUpdateEnquiry, onDeleteEnquiry }) => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return enquiries.filter((enquiry) => {
      const matchesSearch = !query || [enquiry.name, enquiry.phone, enquiry.email, enquiry.question]
        .some((value) => String(value || '').toLowerCase().includes(query))
      return matchesSearch && (filter === 'all' || enquiry.status === filter)
    })
  }, [enquiries, search, filter])

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-extrabold text-[#0f1f2e]">Website Contact Enquiries</h2>
        <p className="text-xs text-[#64748b]">
          Review and manage messages submitted through your pharmacy website.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <div className="flex flex-wrap gap-2">
          {[{ value: 'all', label: 'All' }, ...STATUSES].map((status) => (
            <button
              key={status.value}
              type="button"
              onClick={() => setFilter(status.value)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
                filter === status.value
                  ? 'bg-[#0b7a48] text-white'
                  : 'border border-slate-200 bg-white text-[#4b5d6b]'
              }`}
            >
              {status.label}
              {status.value === 'all' ? ` (${enquiries.length})` : ` (${enquiries.filter((item) => item.status === status.value).length})`}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, phone or message"
            className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-[#0c854e]"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((enquiry) => (
          <article key={enquiry._id || enquiry.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#0f1f2e]">{enquiry.name}</h3>
                  <span className="rounded-full bg-[#edf9f3] px-2.5 py-1 text-[11px] font-bold capitalize text-[#0b7a48]">
                    {enquiry.status}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#526575]">
                  <a className="inline-flex items-center gap-1.5 hover:text-[#0b7a48]" href={`tel:${enquiry.phone}`}>
                    <Phone className="h-3.5 w-3.5" />{enquiry.phone}
                  </a>
                  {enquiry.email && (
                    <a className="inline-flex items-center gap-1.5 hover:text-[#0b7a48]" href={`mailto:${enquiry.email}`}>
                      <Mail className="h-3.5 w-3.5" />{enquiry.email}
                    </a>
                  )}
                  <span>{enquiry.createdAt ? new Date(enquiry.createdAt).toLocaleString() : ''}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#334155]">{enquiry.question}</p>
                {enquiry.notes && (
                  <p className="mt-3 rounded-xl bg-[#f8fbf9] p-3 text-xs text-[#526575]">
                    <strong className="text-[#0f1f2e]">Admin notes:</strong> {enquiry.notes}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <label className="sr-only" htmlFor={`enquiry-status-${enquiry._id || enquiry.id}`}>Enquiry status</label>
                <select
                  id={`enquiry-status-${enquiry._id || enquiry.id}`}
                  value={enquiry.status}
                  onChange={(event) => onUpdateEnquiry(enquiry._id || enquiry.id, { status: event.target.value })}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold capitalize text-[#334155] outline-none focus:border-[#0c854e]"
                >
                  {STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                </select>
                <button
                  type="button"
                  title="Delete enquiry"
                  onClick={() => {
                    if (window.confirm(`Delete the enquiry from ${enquiry.name}?`)) {
                      onDeleteEnquiry(enquiry._id || enquiry.id)
                    }
                  }}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-red-100 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-[#64748b]">
            <MessageSquareText className="mx-auto mb-2 h-7 w-7 text-slate-300" />
            No contact enquiries match this view.
          </div>
        )}
      </div>
    </div>
  )
}

export default Enquiries
