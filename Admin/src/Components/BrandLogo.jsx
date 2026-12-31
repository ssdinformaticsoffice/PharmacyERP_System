import React from 'react'

const BrandLogo = ({ size = 'md', showTagline = true }) => {
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10'
  const titleSize = size === 'sm' ? 'text-xl' : 'text-[1.45rem]'

  return (
    <a href="#home" className="group inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconSize} relative flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105`}
      >
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="pharmoraCrossGrad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#12995c" />
              <stop offset="100%" stopColor="#07633b" />
            </linearGradient>
          </defs>
          <path
            d="M19 6.5C19 4.84 20.34 3.5 22 3.5H26C27.66 3.5 29 4.84 29 6.5V19H41.5C43.16 19 44.5 20.34 44.5 22V26C44.5 27.66 43.16 29 41.5 29H29V41.5C29 43.16 27.66 44.5 26 44.5H22C20.34 44.5 19 43.16 19 41.5V29H6.5C4.84 29 3.5 27.66 3.5 26V22C3.5 20.34 4.84 19 6.5 19H19V6.5Z"
            fill="url(#pharmoraCrossGrad)"
          />
          <rect x="21.5" y="13.5" width="5" height="21" rx="2.5" fill="white" opacity="0.96" />
          <path d="M13.5 24C13.5 22.62 14.62 21.5 16 21.5H32C33.38 21.5 34.5 22.62 34.5 24C34.5 25.38 33.38 26.5 32 26.5H16C14.62 26.5 13.5 25.38 13.5 24Z" fill="white" opacity="0.96" />
          <circle cx="24" cy="24" r="3" fill="#0b7a48" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`${titleSize} font-extrabold tracking-tight text-[#084d31]`}>
          Pharmora
        </span>
        {showTagline && (
          <span className="mt-1 text-[10px] font-medium tracking-[0.01em] text-[#4b5d6b]">
            Smart Pharmacy. Simplified Business.
          </span>
        )}
      </span>
    </a>
  )
}

export default BrandLogo
