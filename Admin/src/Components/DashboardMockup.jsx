import React, { useState } from 'react'
import {
  BarChart3,
  Bell,
  Box,
  Globe,
  LayoutDashboard,
  Pill,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react'
import priyaAvatar from '../assets/testimonial-priya.jpg'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Sales', icon: TrendingUp },
  { label: 'Purchase', icon: ShoppingBag },
  { label: 'Inventory', icon: Box },
  { label: 'Medicines', icon: Pill },
  { label: 'Customers', icon: Users },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Website', icon: Globe },
  { label: 'Settings', icon: Settings },
]

const CHART_POINTS = [
  { month: 'Jan', value: 18, label: '₹24,100' },
  { month: 'Feb', value: 30, label: '₹29,400' },
  { month: 'Mar', value: 26, label: '₹27,800' },
  { month: 'Apr', value: 48, label: '₹38,600' },
  { month: 'May', value: 44, label: '₹36,900' },
  { month: 'Jun', value: 64, label: '₹48,250' },
]

const DashboardMockup = () => {
  const [hoveredIdx, setHoveredIdx] = useState(5)

  // Map data into SVG coordinates (viewBox 340x110)
  const xStep = 56
  const startX = 28
  const points = CHART_POINTS.map((p, i) => ({
    ...p,
    x: startX + i * xStep,
    y: 88 - p.value,
  }))

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} 90 L ${points[0].x} 90 Z`

  return (
    <div className="relative mx-auto w-full max-w-[540px] select-none">
      {/* Laptop Lid / Screen */}
      <div className="rounded-t-[18px] border-[6px] border-[#1f2933] bg-[#0e151d] p-[3px] shadow-[0_24px_48px_-16px_rgba(11,31,46,0.35)]">
        {/* Camera dot */}
        <div className="mx-auto mb-1 h-1.5 w-1.5 rounded-full bg-slate-600" />

        {/* Screen viewport */}
        <div className="flex overflow-hidden rounded-[10px] bg-[#f4f7f6]">
          {/* Sidebar */}
          <aside className="hidden w-[112px] shrink-0 flex-col bg-gradient-to-b from-[#0b2733] to-[#081d27] px-2.5 py-3 text-white sm:flex">
            <div className="mb-3 flex items-center gap-1.5 px-1">
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded bg-[#10985a] text-[10px] font-black leading-none text-white">
                +
              </span>
              <span className="text-[11px] font-bold tracking-tight">Pharmora</span>
            </div>
            <div className="flex flex-col gap-0.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-[9.5px] font-medium transition ${item.active
                      ? 'bg-white/12 text-white font-semibold'
                      : 'text-slate-300/80'
                      }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                )
              })}
            </div>
          </aside>

          {/* Main Dashboard */}
          <div className="min-w-0 flex-1 p-3 sm:p-3.5">
            {/* Top Bar */}
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex h-6 flex-1 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 text-[9px] text-slate-400">
                <Search className="h-2.5 w-2.5 shrink-0" />
                <span>Search medicines, bills...</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <ShoppingCart className="h-3 w-3" />
                <Bell className="h-3 w-3" />
                <img
                  src={priyaAvatar}
                  alt="Dashboard user"
                  className="h-5 w-5 rounded-full object-cover ring-1 ring-emerald-500/40"
                />
              </div>
            </div>

            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-[12px] font-bold text-[#0f1f2e]">Dashboard</h4>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-semibold text-[#0b7a48]">
                Live Preview
              </span>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-slate-200/80 bg-white p-2 shadow-xs">
                <div className="text-[8px] font-medium text-slate-500">Total Sales</div>
                <div className="mt-0.5 text-[11.5px] font-extrabold text-[#0f1f2e]">₹48,250</div>
                <div className="mt-0.5 text-[8px] font-bold text-[#0e9458]">↑ 12.5%</div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-white p-2 shadow-xs">
                <div className="text-[8px] font-medium text-slate-500">Total Purchases</div>
                <div className="mt-0.5 text-[11.5px] font-extrabold text-[#b45309]">₹32,180</div>
                <div className="mt-0.5 text-[8px] font-bold text-[#d97706]">↑ 8.3%</div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-white p-2 shadow-xs">
                <div className="text-[8px] font-medium text-slate-500">Profit</div>
                <div className="mt-0.5 text-[11.5px] font-extrabold text-[#0f1f2e]">₹16,070</div>
                <div className="mt-0.5 text-[8px] font-bold text-[#0e9458]">↑ 14.2%</div>
              </div>
            </div>

            {/* Chart Card */}
            <div className="mt-2.5 rounded-lg border border-slate-200/80 bg-white p-2.5 shadow-xs">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[9.5px] font-bold text-[#0f1f2e]">Sales Overview</span>
                <span className="text-[9px] font-semibold text-[#0b7a48]">
                  {CHART_POINTS[hoveredIdx].month}: {CHART_POINTS[hoveredIdx].label}
                </span>
              </div>

              <svg viewBox="0 0 340 106" className="h-[104px] w-full overflow-visible">
                <defs>
                  <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#12a160" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#12a160" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal gridlines */}
                {[24, 46, 68, 90].map((y) => (
                  <line
                    key={y}
                    x1="14"
                    y1={y}
                    x2="328"
                    y2={y}
                    stroke="#e6edf0"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                ))}

                {/* Area & Line */}
                <path d={areaPath} fill="url(#salesAreaGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0f9658"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive Points & Labels */}
                {points.map((pt, i) => {
                  const isActive = i === hoveredIdx
                  return (
                    <g
                      key={pt.month}
                      onMouseEnter={() => setHoveredIdx(i)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 4.5 : 3}
                        fill={isActive ? '#0b7a48' : '#ffffff'}
                        stroke="#0f9658"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y="103"
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight={isActive ? '700' : '500'}
                        fill={isActive ? '#0b7a48' : '#64748b'}
                      >
                        {pt.month}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Laptop Base */}
      <div className="relative mx-auto -mt-[1px] h-3.5 w-[108%] -ml-[4%] rounded-b-xl bg-gradient-to-b from-[#d8dfe5] via-[#cfd7de] to-[#9aa5b1] shadow-[0_14px_24px_-12px_rgba(15,31,46,0.35)]">
        <div className="mx-auto h-1.5 w-20 rounded-b-md bg-[#98a3af]" />
      </div>
    </div>
  )
}

export default DashboardMockup
