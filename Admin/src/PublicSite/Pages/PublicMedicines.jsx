import React, { useMemo, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react'
import { formatINR } from '../../StoreAdmin/data/mockData'
import prodParacetamol from '../../assets/prod-paracetamol.jpg'
import prodCoughSyrup from '../../assets/prod-cough-syrup.jpg'
import prodOmeprazole from '../../assets/prod-omeprazole.jpg'
import prodAzithromycin from '../../assets/prod-azithromycin.jpg'

const getProductImage = (med) => {
  const n = med.name.toLowerCase()
  if (n.includes('cough') || n.includes('syrup')) return prodCoughSyrup
  if (n.includes('pantoprazole') || n.includes('omeprazole')) return prodOmeprazole
  if (n.includes('azithromycin') || n.includes('amoxicillin')) return prodAzithromycin
  return prodParacetamol
}

const PublicMedicines = () => {
  const { store, medicines, waHref } = useOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQ = searchParams.get('q') || ''
  const initialCat = searchParams.get('category') || 'All'

  const [query, setQuery] = useState(initialQ)
  const [category, setCategory] = useState(initialCat)
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const categories = useMemo(() => {
    const unique = new Set(medicines.map((m) => m.category))
    return ['All', ...Array.from(unique)]
  }, [medicines])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return medicines.filter((m) => {
      const catMatch =
        category === 'All' || m.category.toLowerCase() === category.toLowerCase()
      const qMatch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      return catMatch && qMatch
    })
  }, [medicines, query, category])

  const isOrderMode = store.shopMode === 'online_orders'

  const addToCart = (med) => {
    setOrderPlaced(false)
    setCart((prev) => {
      const found = prev.find((i) => i.id === med.id)
      if (found) return prev.map((i) => (i.id === med.id ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { ...med, qty: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    )
  }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.mrp, 0)

  const handleCategoryChange = (cat) => {
    setCategory(cat)
    const next = {}
    if (query.trim()) next.q = query.trim()
    if (cat !== 'All') next.category = cat
    setSearchParams(next)
  }

  return (
    <div className="bg-[#fdf9f4]">
      {/* Page Hero */}
      <section className="border-b border-[#e8dfd2] bg-gradient-to-br from-[#eaf3f0] via-[#f5f7f3] to-[#fdf9f4] py-10 sm:py-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-5 sm:flex-row sm:items-end sm:px-8">
          <div>
            <span className="inline-flex rounded-full bg-[#fef1eb] px-3.5 py-1 text-xs font-bold text-[#c84b28] ring-1 ring-[#f6cfc2]">
              {isOrderMode ? 'Online Order Catalog' : 'Browse Only Catalog'}
            </span>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0e4741] sm:text-4xl">
              Medicines &amp; health essentials
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[#425a56]">
              {isOrderMode
                ? 'Add items to your order basket and pick up at the shop or pay on delivery.'
                : 'Live availability from our store shelves. Tap Ask on WhatsApp to confirm or reserve.'}
            </p>
          </div>

          {isOrderMode && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0e4741] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#145e56]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order Bag ({cartCount})</span>
              {cartTotal > 0 && <span className="text-emerald-200">• {formatINR(cartTotal)}</span>}
            </button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {/* Search & Filter Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5f726f]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicine name or brand..."
              className="w-full rounded-full border border-[#d6ddd8] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#0e4741]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  category.toLowerCase() === cat.toLowerCase()
                    ? 'bg-[#0e4741] text-white'
                    : 'border border-[#dfd7cb] bg-white text-[#3f5552] hover:border-[#eb633c]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((med) => {
            const available = med.stock > 0
            return (
              <div
                key={med.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#e7dfd3] bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-[#b9d9d1]"
              >
                <div className="relative flex h-[155px] items-center justify-center bg-[#f6f7f6] p-3">
                  <img
                    src={getProductImage(med)}
                    alt={med.name}
                    className="h-full w-full rounded-xl object-contain"
                  />
                  <span
                    className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      !available
                        ? 'bg-red-100 text-red-700'
                        : med.stock <= med.minStock
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#e3f5ec] text-[#0b7a48]'
                    }`}
                  >
                    {!available ? 'Out of stock' : med.stock <= med.minStock ? 'Limited' : 'In stock'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#eb633c]">
                    {med.category}
                  </p>
                  <h3 className="mt-1 text-[14.5px] font-extrabold leading-snug text-[#0e4741]">
                    {med.name}
                  </h3>
                  <p className="text-xs text-[#5b6f6c]">{med.brand}</p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="text-base font-extrabold text-[#0e4741]">
                      {formatINR(med.mrp)}
                    </span>

                    {isOrderMode ? (
                      <button
                        type="button"
                        disabled={!available}
                        onClick={() => addToCart(med)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#eb633c] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#d6522e] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    ) : (
                      <a
                        href={`${waHref.split('?')[0]}?text=${encodeURIComponent(
                          `Hello ${store.name}, is ${med.name} (${med.brand}) currently available?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#ebf4f1] px-3 py-1.5 text-xs font-bold text-[#0e4741] transition hover:bg-[#0e4741] hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Ask
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-[#d8d0c4] bg-white p-12 text-center">
            <p className="font-serif text-xl font-bold text-[#0e4741]">No medicines found</p>
            <p className="mt-1 text-xs text-[#5b6f6c]">
              Try searching a different name or ask our pharmacist on WhatsApp.
            </p>
          </div>
        )}
      </section>

      {/* Order Bag Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#072622]/45 backdrop-blur-2xs"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-sm flex-col bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-serif text-xl font-bold text-[#0e4741]">Your Order Bag</h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {orderPlaced ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-12 w-12 text-[#0b7a48]" />
                <h4 className="mt-3 font-serif text-xl font-bold text-[#0e4741]">Order Requested!</h4>
                <p className="mt-1 text-xs text-[#5b6f6c]">
                  Please visit {store.name} or wait for our confirmation call.
                </p>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto py-4">
                  {cart.length === 0 ? (
                    <p className="py-12 text-center text-xs text-slate-400">Your bag is empty.</p>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#ece5da] p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0e4741]">{item.brand}</p>
                          <p className="text-[11px] text-[#5b6f6c]">{formatINR(item.mrp)} each</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-slate-200"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-slate-200"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="mb-3 flex justify-between text-base font-extrabold text-[#0e4741]">
                    <span>Total</span>
                    <span>{formatINR(cartTotal)}</span>
                  </div>
                  <button
                    type="button"
                    disabled={cart.length === 0}
                    onClick={() => {
                      setOrderPlaced(true)
                      setCart([])
                    }}
                    className="w-full cursor-pointer rounded-full bg-[#0e4741] py-3 text-sm font-bold text-white hover:bg-[#145e56] disabled:opacity-45"
                  >
                    Place Pickup / COD Order
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PublicMedicines
