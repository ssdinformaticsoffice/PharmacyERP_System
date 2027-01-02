import React, { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import { formatINR } from '../data/mockData'

const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'Credit']

const Billing = ({ medicines, customers, store, onAddCustomer, onCreateInvoice }) => {
  const [search, setSearch] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || 'new')
  const [customerName, setCustomerName] = useState(customers[0]?.name || '')
  const [customerPhone, setCustomerPhone] = useState(customers[0]?.phone || '')
  const [addingCustomer, setAddingCustomer] = useState(false)
  const [cart, setCart] = useState([])
  const [discountPercent, setDiscountPercent] = useState(0)
  const [includeGst, setIncludeGst] = useState(true)
  const [paymentMode, setPaymentMode] = useState('UPI')
  const [receipt, setReceipt] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleSelectCustomer = (id) => {
    setSelectedCustomerId(id)
    if (id === 'new') {
      setCustomerName('')
      setCustomerPhone('')
      return
    }
    const found = customers.find((c) => c.id === id)
    setCustomerName(found?.name || '')
    setCustomerPhone(found?.phone || '')
  }

  const handleAddBillCustomer = async () => {
    if (!customerName.trim() || !customerPhone.trim() || addingCustomer) return
    setAddingCustomer(true)
    try {
      const created = await onAddCustomer?.({
        name: customerName.trim(),
        phone: customerPhone.trim(),
      })
      if (created?.id) {
        setSelectedCustomerId(created.id)
        window.alert(`Customer "${created.name || customerName.trim()}" added to customer list.`)
      }
    } finally {
      setAddingCustomer(false)
    }
  }

  const filteredMedicines = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return medicines
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.batch.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    )
  }, [medicines, search])

  const addToCart = (med) => {
    if (med.stock <= 0) return
    setCart((prev) => {
      const existing = prev.find((item) => item.id === med.id)
      if (existing) {
        if (existing.qty >= med.stock) return prev
        return prev.map((item) => (item.id === med.id ? { ...item, qty: item.qty + 1 } : item))
      }
      return [...prev, { ...med, qty: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item
          const nextQty = Math.min(item.stock, item.qty + delta)
          return nextQty <= 0 ? null : { ...item, qty: nextQty }
        })
        .filter(Boolean)
    )
  }

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const subtotal = cart.reduce((sum, item) => sum + item.mrp * item.qty, 0)
  const discountAmount = Math.round((subtotal * Math.min(50, Math.max(0, discountPercent))) / 100)
  const taxable = Math.max(0, subtotal - discountAmount)
  const gstAmount = includeGst
    ? Math.round(cart.reduce((sum, item) => sum + (item.mrp * item.qty * item.gst) / 100, 0))
    : 0
  const grandTotal = taxable + gstAmount

  const handleGenerateBill = async () => {
    if (cart.length === 0 || saving) return
    let billCustomerId = selectedCustomerId === 'new' ? null : selectedCustomerId
    let billCustomerName = customerName.trim() || 'Walk-in Customer'
    let billCustomerPhone = customerPhone.trim()

    if (!billCustomerId && customerName.trim() && customerPhone.trim()) {
      const created = await onAddCustomer?.({
        name: customerName.trim(),
        phone: customerPhone.trim(),
      })
      if (created?.id) {
        billCustomerId = created.id
        billCustomerName = created.name || billCustomerName
      }
    }

    const now = new Date()
    const newInvoice = {
      id: `${store.invoicePrefix || 'INV-'}${Math.floor(1043 + Math.random() * 900)}`,
      date: now.toISOString().slice(0, 10),
      time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      customerId: billCustomerId,
      customerName: billCustomerName,
      customerPhone: billCustomerPhone,
      paymentMode,
      status: paymentMode === 'Credit' ? 'Pending' : 'Paid',
      items: cart.map((item) => ({ id: item.id, name: item.name, qty: item.qty, price: item.mrp })),
      subtotal,
      gst: gstAmount,
      discount: discountAmount,
      total: grandTotal,
    }

    setSaving(true)
    try {
      const saved = await onCreateInvoice?.(newInvoice)
      if (saved) {
        setReceipt(saved)
        setCart([])
        setDiscountPercent(0)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Medicine Picker */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-7">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#0f1f2e]">Smart POS &amp; Billing</h2>
            <p className="text-xs text-[#64748b]">Click any medicine to add it to the bill</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, brand, batch..."
              className="w-full rounded-full border border-slate-200 bg-[#f8fafb] py-2 pl-9 pr-4 text-sm outline-none transition focus:border-[#0c854e] focus:bg-white focus:ring-2 focus:ring-[#0c854e]/15"
            />
          </div>
        </div>

        <div className="grid max-h-[540px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredMedicines.map((med) => {
            const outOfStock = med.stock <= 0
            const inCart = cart.find((c) => c.id === med.id)
            return (
              <button
                key={med.id}
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(med)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                  outOfStock
                    ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                    : inCart
                      ? 'cursor-pointer border-[#0c854e] bg-[#f1fbf6] ring-1 ring-[#0c854e]/25'
                      : 'cursor-pointer border-slate-200/80 bg-white hover:border-[#8fd0b2] hover:bg-[#fafdfc]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#0f1f2e]">{med.name}</p>
                    <p className="text-xs text-[#64748b]">
                      {med.brand} • Batch {med.batch}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-[#0b7a48]">
                    {formatINR(med.mrp)}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      outOfStock
                        ? 'bg-red-100 text-red-700'
                        : med.stock <= med.minStock
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#e3f5ec] text-[#0b7a48]'
                    }`}
                  >
                    {outOfStock ? 'Out of stock' : `Stock: ${med.stock}`}
                  </span>
                  <span className="font-medium text-[#64748b]">
                    {inCart ? `${inCart.qty} in bill` : `GST ${med.gst}%`}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bill Cart */}
      <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-5">
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-[#0b7a48]" />
            <h3 className="text-base font-bold text-[#0f1f2e]">Current Bill</h3>
          </div>
          <span className="rounded-full bg-[#edf9f3] px-2.5 py-0.5 text-xs font-bold text-[#0b7a48]">
            {cart.reduce((sum, i) => sum + i.qty, 0)} items
          </span>
        </div>

        {/* Customer Selector & Add Customer */}
        <div className="mb-3 space-y-2.5 rounded-xl border border-slate-200/80 bg-[#fbfdfc] p-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
              <UserPlus className="h-3.5 w-3.5 text-[#0b7a48]" />
              <span>Customer</span>
            </label>
            <button
              type="button"
              onClick={() => handleSelectCustomer('new')}
              className="cursor-pointer text-[11px] font-bold text-[#0b7a48] hover:underline"
            >
              + Add New Customer
            </button>
          </div>
          <select
            value={selectedCustomerId}
            onChange={(e) => handleSelectCustomer(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#0f1f2e] outline-none focus:border-[#0c854e]"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.phone})
              </option>
            ))}
            <option value="new">+ New / Walk-in Customer</option>
          </select>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={customerName}
              onChange={(e) => {
                if (selectedCustomerId !== 'new') setSelectedCustomerId('new')
                setCustomerName(e.target.value)
              }}
              placeholder="Customer name"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
            />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => {
                if (selectedCustomerId !== 'new') setSelectedCustomerId('new')
                setCustomerPhone(e.target.value)
              }}
              placeholder="Mobile number"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0c854e]"
            />
          </div>
          {selectedCustomerId === 'new' && (
            <button
              type="button"
              disabled={!customerName.trim() || !customerPhone.trim() || addingCustomer}
              onClick={handleAddBillCustomer}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#9ed6bc] bg-[#edf9f3] px-3 py-1.5 text-xs font-bold text-[#0b7a48] transition hover:bg-[#dff3e9] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{addingCustomer ? 'Saving Customer...' : 'Add Customer to List'}</span>
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div className="max-h-[240px] flex-1 space-y-2 overflow-y-auto pr-1">
          {cart.length === 0 ? (
            <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#fafcfb] text-center">
              <ReceiptText className="mb-2 h-6 w-6 text-slate-300" />
              <p className="text-sm font-semibold text-slate-500">No medicines added yet</p>
              <p className="text-xs text-slate-400">Select items from the left panel</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#f8fbf9] px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0f1f2e]">{item.brand}</p>
                  <p className="text-xs text-[#64748b]">{formatINR(item.mrp)} each</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    className="flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    className="flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <span className="w-16 text-right text-sm font-bold text-[#0f1f2e]">
                  {formatINR(item.mrp * item.qty)}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="cursor-pointer p-1 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Totals & Payment */}
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-semibold text-[#526575]">Discount (%)</label>
            <input
              type="number"
              min="0"
              max="50"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
              className="w-20 rounded-lg border border-slate-200 px-2.5 py-1 text-right text-sm font-semibold outline-none focus:border-[#0c854e]"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[#526575]">
            <span>Apply GST</span>
            <input
              type="checkbox"
              checked={includeGst}
              onChange={(e) => setIncludeGst(e.target.checked)}
              className="h-4 w-4 accent-[#0c854e]"
            />
          </label>

          <div className="grid grid-cols-4 gap-1.5">
            {PAYMENT_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPaymentMode(mode)}
                className={`cursor-pointer rounded-lg border py-1.5 text-xs font-bold transition ${
                  paymentMode === mode
                    ? 'border-[#0c854e] bg-[#edf9f3] text-[#0b7a48]'
                    : 'border-slate-200 bg-white text-[#526575] hover:bg-slate-50'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 rounded-xl bg-[#f4faf7] p-3 text-xs">
            <div className="flex justify-between text-[#4b5d6b]">
              <span>Subtotal</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4b5d6b]">
              <span>Discount</span>
              <span className="font-semibold text-[#0b7a48]">- {formatINR(discountAmount)}</span>
            </div>
            <div className="flex justify-between text-[#4b5d6b]">
              <span>GST</span>
              <span className="font-semibold">{formatINR(gstAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-[#cbe9db] pt-1.5 text-base font-extrabold text-[#0f1f2e]">
              <span>Grand Total</span>
              <span className="text-[#0b7a48]">{formatINR(grandTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0 || saving}
            onClick={handleGenerateBill}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0d8c53] to-[#07663c] py-3 text-sm font-bold text-white shadow-md transition hover:from-[#109a5c] hover:to-[#087344] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ReceiptText className="h-4 w-4" />
            <span>{saving ? 'Saving Bill...' : 'Generate GST Bill'}</span>
          </button>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061812]/55 p-4 backdrop-blur-xs"
          onClick={() => setReceipt(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="absolute right-4 top-4 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 flex items-center gap-2.5 text-[#0b7a48]">
              <CheckCircle2 className="h-7 w-7" />
              <div>
                <h3 className="text-lg font-extrabold text-[#0f1f2e]">Bill Generated!</h3>
                <p className="text-xs text-[#64748b]">{receipt.id} • {receipt.paymentMode}</p>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-[#fbfdfc] p-4 text-xs">
              <div className="border-b border-slate-200 pb-2 text-center">
                <p className="text-sm font-extrabold text-[#0f1f2e]">{store.name}</p>
                <p className="text-[#64748b]">DL: {store.drugLicense} • GST: {store.gstNumber}</p>
              </div>
              <div className="my-2 flex justify-between text-[#4b5d6b]">
                <span>Customer: <strong className="text-[#0f1f2e]">{receipt.customerName}</strong>{receipt.customerPhone ? ` (${receipt.customerPhone})` : ''}</span>
                <span>{receipt.date}</span>
              </div>
              <div className="my-2 space-y-1 border-y border-slate-200 py-2">
                {receipt.items.map((it) => (
                  <div key={it.name} className="flex justify-between">
                    <span>{it.name} × {it.qty}</span>
                    <span className="font-semibold">{formatINR(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#0f1f2e]">
                <span>Total Paid ({receipt.status})</span>
                <span className="text-[#0b7a48]">{formatINR(receipt.total)}</span>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 py-2.5 text-sm font-bold text-[#1e3141] hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="flex-1 cursor-pointer rounded-full bg-[#0b7a48] py-2.5 text-sm font-bold text-white hover:bg-[#09643b]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Billing
