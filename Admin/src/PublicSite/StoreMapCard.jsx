import React from 'react'
import { MapPin } from 'lucide-react'

const StoreMapCard = ({ storeName, locationLabel, className = 'h-[195px]' }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#e2dcd2] bg-[#eceee6] ${className}`}
    >
      {/* Stylized Neighborhood Road Map SVG */}
      <svg viewBox="0 0 360 220" className="h-full w-full object-cover" aria-hidden="true">
        <rect width="360" height="220" fill="#eef0e8" />
        {/* Parks / Green patches */}
        <path d="M18 16 H95 L86 68 H10 Z" fill="#d9ead3" />
        <path d="M250 138 H345 V208 H235 Z" fill="#d9ead3" />
        <path d="M196 10 H300 L282 54 H185 Z" fill="#f3ebd9" />
        {/* Minor streets */}
        <path d="M0 95 L360 65" stroke="#ffffff" strokeWidth="7" />
        <path d="M0 155 L360 120" stroke="#ffffff" strokeWidth="6" />
        <path d="M75 0 L132 220" stroke="#ffffff" strokeWidth="6" />
        <path d="M225 0 L198 220" stroke="#ffffff" strokeWidth="6" />
        <path d="M310 0 L285 220" stroke="#ffffff" strokeWidth="5" />
        {/* Main avenues */}
        <path d="M-10 38 L370 198" stroke="#f7e3b6" strokeWidth="11" />
        <path d="M-10 38 L370 198" stroke="#fff8e8" strokeWidth="3" />
        <path d="M24 225 L268 -10" stroke="#ffffff" strokeWidth="10" />
        <path d="M150 225 L210 0" stroke="#dce5e1" strokeWidth="2.5" strokeDasharray="5 5" />
        {/* Subtle building blocks */}
        <rect x="115" y="108" width="28" height="18" rx="2" fill="#e1e3da" />
        <rect x="218" y="68" width="32" height="20" rx="2" fill="#e1e3da" />
        <rect x="44" y="114" width="24" height="22" rx="2" fill="#e1e3da" />
        <rect x="260" y="96" width="26" height="18" rx="2" fill="#e1e3da" />
      </svg>

      {/* Location Label & Pin */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3">
        <div className="mb-1.5 rounded-xl bg-white px-3.5 py-2 text-center shadow-[0_8px_22px_-8px_rgba(14,71,65,0.32)] ring-1 ring-black/5">
          <p className="text-xs font-extrabold leading-tight text-[#0e4741]">{storeName}</p>
          <p className="text-[10.5px] font-medium text-[#5f6f6d]">{locationLabel}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eb633c] text-white shadow-lg ring-4 ring-white/90">
          <MapPin className="h-5 w-5 fill-white/25" />
        </div>
        <span className="mt-1 rounded bg-white/80 px-2 py-0.5 text-[10px] font-bold text-[#3f524f] backdrop-blur-2xs">
          {locationLabel.split(',')[0]}
        </span>
      </div>
    </div>
  )
}

export default StoreMapCard
