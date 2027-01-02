import React, { useMemo, useState } from 'react'
import { CalendarDays, ImagePlus, Minus, Package, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { formatINR } from '../data/mockData'

const FILTERS = ['All', 'In Stock', 'Low Stock', 'Out of Stock', 'Expiring Soon']

const CATEGORIES = [
  'General',
  'Antibiotic',
  'Fever & Pain',
  'Gastro',
  'Diabetes',
  'Allergy',
  'Vitamins',
  'Cardiac',
  'Cold & Cough',
  'Wellness',
  'Dermatology',
  'Ayurvedic',
  'Surgical',
  'Other',
]

const emptyForm = () => ({
  name: '',
  brand: '',
  salt: '',
  category: 'General',
  batch: '',
  expiry: '',
  image: '',
  stock: 25,
  minStock: 10,
  mrp: 100,
  gst: 12,
  rack: 'A-01',
})

const expiryMonth = (value) => String(value || '').slice(0, 7)

const nextExpiryCutoff = () => {
  const d = new Date()
  d.setMonth(d.getMonth() + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const MedicinesStock = ({
  medicines,
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
  onAdjustStock,
  onUploadMedicineImage,
}) => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const cutoff = nextExpiryCutoff()
    return medicines.filter((m) => {
      const matchesSearch =
        !q ||
        (m.name || '').toLowerCase().includes(q) ||
        (m.brand || '').toLowerCase().includes(q) ||
        (m.salt || '').toLowerCase().includes(q) ||
        (m.batch || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)

      if (!matchesSearch) return false
      if (filter === 'In Stock') return m.stock > m.minStock
      if (filter === 'Low Stock') return m.stock > 0 && m.stock <= m.minStock
      if (filter === 'Out of Stock') return m.stock === 0
      if (filter === 'Expiring Soon') {
        const exp = expiryMonth(m.expiry)
        return Boolean(exp) && exp <= cutoff
      }
      return true
    })
  }, [medicines, search, filter])

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm())
    setImageFile(null)
    setImagePreview('')
    setSubmitError('')
    setShowForm(true)
  }

  const openEdit = (med) => {
    setEditing(med)
    setForm({
      name: med.name || '',
      brand: med.brand || '',
      salt: med.salt || '',
      category: med.category || 'General',
      batch: med.batch || '',
      expiry: med.expiry ? String(med.expiry).slice(0, 10) : '',
      image: med.image || '',
      stock: med.stock ?? 0,
      minStock: med.minStock ?? 10,
      mrp: med.mrp ?? 0,
      gst: med.gst ?? 12,
      rack: med.rack || '',
    })
    setImageFile(null)
    setImagePreview('')
    setSubmitError('')
    setShowForm(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setSubmitError('Choose a JPG, PNG, or WebP image.')
      e.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Image must be 5 MB or smaller.')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setImageFile(file)
      setImagePreview(String(reader.result || ''))
      setSubmitError('')
    }
    reader.onerror = () => setSubmitError('Could not read the selected image.')
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      let image = form.image
      if (imageFile) {
        const uploaded = await onUploadMedicineImage?.(imageFile)
        image = uploaded?.data?.url || uploaded?.url || uploaded
        if (!image) throw new Error('Image upload did not return a URL.')
        setForm((previous) => ({ ...previous, image }))
        setImageFile(null)
        setImagePreview('')
      }
      const payload = {
        ...form,
        image,
        name: form.name.trim(),
        brand: form.brand.trim(),
        salt: form.salt.trim(),
        batch: form.batch.trim(),
        expiry: form.expiry,
        rack: form.rack.trim(),
        category: form.category || 'General',
        stock: Number(form.stock) || 0,
        minStock: Number(form.minStock) || 10,
        mrp: Number(form.mrp) || 0,
        purchasePrice: Math.round((Number(form.mrp) || 0) * 0.72),
        gst: Number(form.gst) || 12,
      }
      const saved = editing
        ? await onUpdateMedicine?.(editing.id, payload)
        : await onAddMedicine?.(payload)
      if (saved === false) return
      setShowForm(false)
      setEditing(null)
      setForm(emptyForm())
      setImageFile(null)
      setImagePreview('')
    } catch (error) {
      setSubmitError(error.message || 'Could not save medicine.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = (med) => {
    if (!window.confirm(`Delete "${med.name}" from inventory?`)) return
    onDeleteMedicine?.(med.id)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[#0f1f2e]">Medicines &amp; Stock</h2>
          <p className="text-xs text-[#64748b]">
            {medicines.length} SKUs tracked • Manage batches, expiry dates &amp; stock levels
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0b7a48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#09643b]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Medicine</span>
        </button>
      </div>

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

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-[#f7faf8] text-xs font-semibold uppercase tracking-wide text-[#526575]">
              <tr>
                <th className="px-5 py-3.5">Medicine</th>
                <th className="px-4 py-3.5">Salt</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Batch / Rack</th>
                <th className="px-4 py-3.5">Expiry</th>
                <th className="px-4 py-3.5">MRP</th>
                <th className="px-4 py-3.5">Stock Level</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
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
                      <div className="flex items-center gap-3">
                        {med.image ? (
                          <img
                            src={med.image}
                            alt={`${med.name} medicine`}
                            className="h-11 w-11 shrink-0 rounded-lg border border-slate-100 bg-white object-contain p-1"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
                            <ImagePlus className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-[#0f1f2e]">{med.name}</div>
                          <div className="text-xs text-[#64748b]">{med.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#4b5d6b]">
                      {med.salt || '—'}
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
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status.cls}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(med)}
                          title="Update medicine"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0b7a48] transition hover:border-[#9ed6bc] hover:bg-[#edf9f3]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Update</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(med)}
                          title="Delete medicine"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-100 bg-white px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-sm text-[#64748b]">
                    <Package className="mx-auto mb-2 h-7 w-7 text-slate-300" />
                    No medicines match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowForm(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="absolute right-4 top-4 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-extrabold text-[#0f1f2e]">
              {editing ? 'Update Medicine' : 'Add New Medicine'}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Medicine Image</label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                  {imagePreview || form.image ? (
                    <img
                      src={imagePreview || form.image}
                      alt="Medicine preview"
                      className="h-16 w-16 rounded-lg bg-slate-50 object-contain"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
                      <ImagePlus className="h-6 w-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf9f3] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0b7a48]"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">JPG, PNG, or WebP; max 5 MB</p>
                  </div>
                  {(imagePreview || form.image) && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm((previous) => ({ ...previous, image: '' }))
                        setImageFile(null)
                        setImagePreview('')
                      }}
                      className="cursor-pointer text-xs font-semibold text-red-600"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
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
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Salt / Composition</label>
                <input
                  type="text"
                  value={form.salt}
                  onChange={(e) => setForm({ ...form, salt: e.target.value })}
                  placeholder="e.g. Ibuprofen 400mg"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                >
                  {!CATEGORIES.includes(form.category) && (
                    <option value={form.category}>{form.category}</option>
                  )}
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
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
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#334155]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#0b7a48]" />
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={form.expiry}
                  onChange={(e) => setForm({ ...form, expiry: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Opening Stock</label>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Min Stock Alert</label>
                <input
                  type="number"
                  min="0"
                  value={form.minStock}
                  onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">MRP (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">GST (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.gst}
                  onChange={(e) => setForm({ ...form, gst: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#334155]">Rack / Shelf</label>
                <input
                  type="text"
                  value={form.rack}
                  onChange={(e) => setForm({ ...form, rack: e.target.value })}
                  placeholder="e.g. A-01"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
                />
              </div>
            </div>
            {submitError && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {submitError}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowForm(false)}
                className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-full bg-[#0b7a48] px-6 py-2 text-sm font-bold text-white hover:bg-[#09643b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Saving...' : editing ? 'Update Medicine' : 'Save Medicine'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default MedicinesStock
