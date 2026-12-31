import React, { useMemo, useState } from 'react'
import { Minus, Package, Plus, Search, X } from 'lucide-react'
import { formatINR } from '../data/mockData'

const FILTERS = ['All', 'In Stock', 'Low Stock', 'Out of Stock', 'Expiring Soon']

const MedicinesStock = ({ medicines, onAddMedicine, onAdjustStock }) => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    name: '',
    brand: '',
    category: 'General',
    batch: '',
    expiry: '2027-12',
    stock: 25,
    minStock: 10,
    mrp: 100,
    gst: 12,
    rack: 'A-01',
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return medicines.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.batch.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)

      if (!matchesSearch) return false
      if (filter === 'In Stock') return m.stock > m.minStock
      if (filter === 'Low Stock') return m.stock > 0 && m.stock <= m.minStock
      if (filter === 'Out of Stock') return m.stock === 0
      if (filter === 'Expiring Soon') return m.expiry <= '2027-02'
      return true
    })
  }, [medicines, search, filter])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onAddMedicine?.({
      ...form,
      id: `MED-${Math.floor(200 + Math.random() * 799)}`,
      stock: Number(form.stock) || 0,
      minStock: Number(form.minStock) || 10,
      mrp: Number(form.mrp) || 0,
      purchasePrice: Math.round((Number(form.mrp) || 0) * 0.72),
      gst: Number(form.gst) || 12,
    })
    setShowAdd(false)
    setForm({
      name: '',
      brand: '',
      category: 'General',
      batch: '',
      expiry: '2027-12',
      stock: 25,
      minStock: 10,
      mrp: 100,
      gst: 12,
      rack: 'A-01',
    })
  }

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[#0f1f2e]">Medicines &amp; Stock</h2>
          <p className="text-xs text-[#64748b]">
            {medicines.length} SKUs tracked • Manage batches, expiry dates &amp; stock levels
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0b7a48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#09643b]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Medicine</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
                filter === f
                  ? 'bg-[#0b7a48] text-white'
                  : 'border border-slate-200 bg-white text-[#4b5d6b] hover:border-[#9ed6bc]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicines..."
            className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-[#0c854e]"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-[#f7faf8] text-xs font-semibold uppercase tracking-wide text-[#526575]">
              <tr>
                <th className="px-5 py-3.5">Medicine</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Batch / Rack</th>
                <th className="px-4 py-3.5">Expiry</th>
                <th className="px-4 py-3.5">MRP</th>
                <th className="px-4 py-3.5">Stock Level</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((med) => {
                const status =
                  med.stock === 0
                    ? { label: 'Out of Stock', cls: 'bg-red-100 text-red-700' }
                    : med.stock <= med.minStock
                      ? { label: 'Low Stock', cls: 'bg-amber-100 text-amber-800' }
                      : { label: 'In Stock', cls: 'bg-[#e3f5ec] text-[#0b7a48]' }

                return (
                  <tr key={med.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#0f1f2e]">{med.name}</div>
                      <div className="text-xs text-[#64748b]">{med.brand}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#4b5d6b]">
                      {med.category}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-semibold text-[#1e3141]">{med.batch}</div>
                      <div className="text-[#64748b]">Rack {med.rack}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#1e3141]">
                      {med.expiry}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0f1f2e]">
                      {formatINR(med.mrp)}
                      <span className="ml-1 text-[10px] font-medium text-[#64748b]">
                        ({med.gst}% GST)
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAdjustStock?.(med.id, -1)}
                          className="flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-[#0f1f2e]">
                          {med.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustStock?.(med.id, 10)}
                          className="flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          title="Add 10 units"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status.cls}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-sm text-[#64748b]">
                    <Package className="mx-auto mb-2 h-7 w-7 text-slate-300" />
                    No medicines match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Medicine Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="absolute right-4 top-4 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-extrabold text-[#0f1f2e]">Add New Medicine</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Medicine Name</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Ibuprofen 400mg Tablet"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Brand</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. Brufen"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Category</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Batch No.</label>
                <input
                  required
                  type="text"
                  value={form.batch}
                  onChange={(e) => setForm({ ...form, batch: e.target.value })}
                  placeholder="BT-1029"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Expiry (YYYY-MM)</label>
                <input
                  type="text"
                  value={form.expiry}
                  onChange={(e) => setForm({ ...form, expiry: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Opening Stock</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">MRP (₹)</label>
                <input
                  type="number"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#0b7a48] px-6 py-2 text-sm font-bold text-white hover:bg-[#09643b]"
              >
                Save Medicine
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default MedicinesStock
