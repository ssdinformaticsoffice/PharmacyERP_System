import React, { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Package,
  QrCode,
  ReceiptText,
  TrendingUp,
  Users,
} from 'lucide-react'
import { SALES_TRENDS, formatINR } from '../data/mockData'

const Dashboard = ({ medicines, customers, invoices, store, onNavigate, stats, salesTrends }) => {
  const trendData = salesTrends?.['6m']?.length ? salesTrends['6m'] : (SALES_TRENDS['6m'] || [])
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const totalSales = stats?.thisMonthSalesAmount ?? invoices.reduce((sum, inv) => sum + (inv.total || 0), 0)
  const lowStockItems = medicines.filter((m) => (m.stock || 0) <= (m.minStock ?? 10))
  const outOfStockCount = stats?.outOfStockCount ?? medicines.filter((m) => (m.stock || 0) === 0).length
  const nextMonth = (() => { const d = new Date(); d.setMonth(d.getMonth() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` })()
  const expiringSoon = medicines.filter((m) => m.expiry && m.expiry <= nextMonth)

  // Build SVG path for sales trend
  const maxVal = Math.max(1, ...trendData.map((d) => d.sales || 0))
  const width = 560
  const height = 165
  const padX = 28
  const padY = 18
  const points = trendData.map((d, i) => ({
    ...d,
    x: padX + (i * (width - padX * 2)) / Math.max(1, trendData.length - 1),
    y: height - padY - ((d.sales || 0) / maxVal) * (height - padY * 2),
  }))
  const activeIdx = hoveredIdx ?? Math.max(0, points.length - 1)

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`

  const kpis = [
    {
      label: "This Month's Sales",
      value: formatINR(totalSales),
      change: `${stats?.thisMonthBills ?? 0} bills this month`,
      icon: TrendingUp,
      color: 'bg-[#e6f6ee] text-[#0b7a48]',
      onClick: () => onNavigate('reports'),
    },
    {
      label: 'Total Bills Generated',
      value: stats?.totalBills ?? invoices.length,
      change: `+${stats?.todayBills ?? 0} today`,
      icon: ReceiptText,
      color: 'bg-[#e8f2ff] text-[#1d4ed8]',
      onClick: () => onNavigate('billing'),
    },
    {
      label: 'Low / Out of Stock',
      value: lowStockItems.length,
      change: `${outOfStockCount} out of stock`,
      icon: AlertTriangle,
      color: 'bg-[#fff1f0] text-[#dc2626]',
      onClick: () => onNavigate('medicines'),
    },
    {
      label: 'Active Customers',
      value: stats?.totalCustomers ?? customers.length,
      change: `${stats?.totalSuppliers ?? 0} suppliers`,
      icon: Users,
      color: 'bg-[#fff6e5] text-[#d97706]',
      onClick: () => onNavigate('customers'),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#cdeadd] bg-gradient-to-r from-[#eaf7f0] via-[#f2fbf6] to-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-[#0f1f2e] sm:text-2xl">
            Good afternoon, {store.owner.split(' ')[0]} 👋
          </h2>
          <p className="mt-1 text-sm text-[#4b5d6b]">
            Here&apos;s what&apos;s happening at <span className="font-semibold text-[#0f1f2e]">{store.name}</span> today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('billing')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#09643b]"
          >
            <ReceiptText className="h-4 w-4" />
            <span>New Bill</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('website')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#a8d6c0] bg-white px-5 py-2.5 text-sm font-bold text-[#0b5e38] transition hover:bg-[#edf9f3]"
          >
            <QrCode className="h-4 w-4" />
            <span>Website QR</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="group flex cursor-pointer items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#9fd5bc]"
            >
              <div>
                <p className="text-xs font-semibold text-[#526575]">{kpi.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0f1f2e]">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#0b7a48]">{kpi.change}</p>
              </div>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.color}`}>
                <Icon className="h-5 w-5" />
              </span>
            </button>
          )
        })}
      </div>

      {/* Chart & Alerts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Sales Overview Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0f1f2e]">Sales Overview</h3>
              <p className="text-xs text-[#64748b]">Monthly revenue performance (last 6 months)</p>
            </div>
            <div className="rounded-full bg-[#edf9f3] px-3.5 py-1 text-xs font-bold text-[#0b7a48]">
              {points[activeIdx]?.label}: {formatINR(points[activeIdx]?.sales || 0)}
            </div>
          </div>

          <svg viewBox={`0 0 ${width} ${height}`} className="h-[190px] w-full overflow-visible">
            <defs>
              <linearGradient id="storeAdminSalesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f9658" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0f9658" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75, 1].map((t) => {
              const y = height - padY - t * (height - padY * 2)
              return (
                <line
                  key={t}
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#e5ecef"
                  strokeDasharray="4 4"
                />
              )
            })}

            <path d={areaPath} fill="url(#storeAdminSalesGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#0e8d53"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {points.map((pt, idx) => {
              const active = idx === activeIdx
              return (
                <g
                  key={`${pt.label}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 6 : 4}
                    fill={active ? '#0b7a48' : '#ffffff'}
                    stroke="#0e8d53"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={height - 2}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={active ? '700' : '500'}
                    fill={active ? '#0b7a48' : '#64748b'}
                  >
                    {pt.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Quick Actions & Expiry Alerts */}
        <div className="flex flex-col gap-5 xl:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-base font-bold text-[#0f1f2e]">Quick Actions</h3>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('billing')}
                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-slate-200 bg-[#f9fbfa] p-3 text-left transition hover:border-[#0c854e] hover:bg-[#edf9f3]"
              >
                <ReceiptText className="h-4.5 w-4.5 text-[#0b7a48]" />
                <span className="text-xs font-bold text-[#142a3a]">POS Billing</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('medicines')}
                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-slate-200 bg-[#f9fbfa] p-3 text-left transition hover:border-[#0c854e] hover:bg-[#edf9f3]"
              >
                <Package className="h-4.5 w-4.5 text-[#d97706]" />
                <span className="text-xs font-bold text-[#142a3a]">Add Medicine</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('customers')}
                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-slate-200 bg-[#f9fbfa] p-3 text-left transition hover:border-[#0c854e] hover:bg-[#edf9f3]"
              >
                <Users className="h-4.5 w-4.5 text-[#1d4ed8]" />
                <span className="text-xs font-bold text-[#142a3a]">Customers</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-slate-200 bg-[#f9fbfa] p-3 text-left transition hover:border-[#0c854e] hover:bg-[#edf9f3]"
              >
                <BarChart3 className="h-4.5 w-4.5 text-[#0e8d53]" />
                <span className="text-xs font-bold text-[#142a3a]">GST Reports</span>
              </button>
            </div>
          </div>

          <div className="flex-1 rounded-2xl border border-amber-200/80 bg-[#fffaf0] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#7c3f05]">Expiring Soon ({expiringSoon.length})</h3>
              <button
                type="button"
                onClick={() => onNavigate('medicines')}
                className="cursor-pointer text-xs font-bold text-[#b45309] hover:underline"
              >
                View all
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {expiringSoon.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs shadow-2xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#0f1f2e]">{item.brand}</p>
                    <p className="text-[#64748b]">Batch {item.batch}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                    Exp {item.expiry}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Recent Bills */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-7">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0f1f2e]">Recent Bills</h3>
            <button
              type="button"
              onClick={() => onNavigate('billing')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#0b7a48] hover:underline"
            >
              <span>Create bill</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-[#64748b]">
                  <th className="pb-2.5">Invoice</th>
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">Mode</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.slice(0, 5).map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="py-3 font-semibold text-[#0b7a48]">{inv.id}</td>
                    <td className="py-3 font-medium text-[#1e3141]">{inv.customerName}</td>
                    <td className="py-3 text-xs font-medium text-[#526575]">{inv.paymentMode}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-[#e3f5ec] text-[#0b7a48]'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-[#0f1f2e]">
                      {formatINR(inv.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert List */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-5">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0f1f2e]">Low Stock Alerts</h3>
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#0b7a48] hover:underline"
            >
              <span>Restock</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {lowStockItems.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#fbfdfc] px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0f1f2e]">{med.name}</p>
                  <p className="text-xs text-[#64748b]">
                    {med.brand} • Rack {med.rack}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                    med.stock === 0
                      ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {med.stock === 0 ? 'Out of stock' : `${med.stock} left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
