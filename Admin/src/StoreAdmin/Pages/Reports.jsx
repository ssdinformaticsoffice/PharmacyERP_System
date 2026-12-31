import React, { useState } from 'react'
import { Download, TrendingUp } from 'lucide-react'
import { SALES_TRENDS, formatINR } from '../data/mockData'

const Reports = ({ invoices, medicines }) => {
  const [range, setRange] = useState('6m')
  const data = SALES_TRENDS[range]

  const totalSales = data.reduce((sum, d) => sum + d.sales, 0)
  const totalPurchases = data.reduce((sum, d) => sum + d.purchases, 0)
  const totalProfit = totalSales - totalPurchases
  const maxBar = Math.max(...data.map((d) => Math.max(d.sales, d.purchases)))

  const gstCollected = Math.round(totalSales * 0.107)
  const cgst = Math.round(gstCollected / 2)
  const sgst = gstCollected - cgst

  const paymentSplit = [
    { label: 'UPI', percent: 54, color: 'bg-[#0e8d53]' },
    { label: 'Cash', percent: 29, color: 'bg-[#2563eb]' },
    { label: 'Card', percent: 12, color: 'bg-[#f59e0b]' },
    { label: 'Credit', percent: 5, color: 'bg-slate-400' },
  ]

  const handleExportCsv = () => {
    const rows = [
      ['Invoice', 'Date', 'Customer', 'Mode', 'Status', 'Subtotal', 'GST', 'Total'],
      ...invoices.map((i) => [
        i.id,
        i.date,
        i.customerName,
        i.paymentMode,
        i.status,
        i.subtotal,
        i.gst,
        i.total,
      ]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `pharmora-report-${range}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[#0f1f2e]">Reports &amp; GST Analytics</h2>
          <p className="text-xs text-[#64748b]">
            Track sales, profit margins, tax summary &amp; export audit-ready CSV
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-full border border-slate-200 bg-[#f6f9f8] p-1">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '6m', label: '6 Months' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  range === item.id ? 'bg-[#0b7a48] text-white' : 'text-[#526575]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#a8d6c0] bg-[#edf9f3] px-4 py-2 text-xs font-bold text-[#0b5e38] transition hover:bg-[#dff4ea]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#64748b]">Total Sales</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0f1f2e]">{formatINR(totalSales)}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#0b7a48]">
            <TrendingUp className="h-3.5 w-3.5" /> +12.5% growth
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#64748b]">Total Purchases</p>
          <p className="mt-1 text-2xl font-extrabold text-[#b45309]">{formatINR(totalPurchases)}</p>
          <p className="mt-1 text-xs font-semibold text-[#64748b]">Supplier stock value</p>
        </div>
        <div className="rounded-2xl border border-[#cdeadd] bg-[#f1fbf6] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#0b7a48]">Estimated Net Profit</p>
          <p className="mt-1 text-2xl font-extrabold text-[#075e38]">{formatINR(totalProfit)}</p>
          <p className="mt-1 text-xs font-bold text-[#0b7a48]">
            {Math.round((totalProfit / totalSales) * 100)}% gross margin
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0f1f2e]">Sales vs Purchases</h3>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[#0b7a48]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0e8d53]" /> Sales
              </span>
              <span className="flex items-center gap-1.5 text-[#d97706]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" /> Purchases
              </span>
            </div>
          </div>
          <div className="flex h-[200px] items-end justify-between gap-3 pt-4">
            {data.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-[165px] w-full max-w-[54px] items-end justify-center gap-1.5">
                  <div
                    title={`Sales: ${formatINR(d.sales)}`}
                    style={{ height: `${(d.sales / maxBar) * 100}%` }}
                    className="w-1/2 rounded-t-md bg-gradient-to-t from-[#086c40] to-[#19b36e]"
                  />
                  <div
                    title={`Purchases: ${formatINR(d.purchases)}`}
                    style={{ height: `${(d.purchases / maxBar) * 100}%` }}
                    className="w-1/2 rounded-t-md bg-gradient-to-t from-[#d97706] to-[#fbbf24]"
                  />
                </div>
                <span className="text-xs font-semibold text-[#526575]">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Split & GST Summary */}
        <div className="flex flex-col gap-5 xl:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0f1f2e]">Payment Mode Split</h3>
            <div className="mt-4 space-y-3">
              {paymentSplit.map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span className="text-[#334155]">{item.label}</span>
                    <span className="text-[#0f1f2e]">{item.percent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${item.percent}%` }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0f1f2e]">GST Ready Summary</h3>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748b]">CGST Collected</span>
                <span className="font-bold text-[#0f1f2e]">{formatINR(cgst)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">SGST Collected</span>
                <span className="font-bold text-[#0f1f2e]">{formatINR(sgst)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-extrabold text-[#0b7a48]">
                <span>Total GST Liability</span>
                <span>{formatINR(gstCollected)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling Medicines */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-base font-bold text-[#0f1f2e]">Top Selling Medicines</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-[#64748b]">
                <th className="pb-2.5">Medicine</th>
                <th className="pb-2.5">Category</th>
                <th className="pb-2.5">Units Sold</th>
                <th className="pb-2.5 text-right">Est. Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicines.slice(0, 5).map((m, idx) => {
                const units = [128, 96, 74, 62, 54][idx]
                return (
                  <tr key={m.id}>
                    <td className="py-3 font-bold text-[#0f1f2e]">{m.name}</td>
                    <td className="py-3 text-xs text-[#64748b]">{m.category}</td>
                    <td className="py-3 font-semibold text-[#1e3141]">{units}</td>
                    <td className="py-3 text-right font-bold text-[#0b7a48]">
                      {formatINR(units * m.mrp)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Reports
