import React, { useMemo, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Printer,
  QrCode,
  Store,
} from 'lucide-react'
import { generateQrMatrix } from '../utils/qrGenerator'
import { saveMedicinesData, saveStoreData } from '../../PublicSite/storeStorage'

const QR_COLORS = [
  { label: 'Emerald', fg: '#075e38' },
  { label: 'Classic Black', fg: '#0f1f2e' },
  { label: 'Teal Dark', fg: '#0b4f5c' },
]

const Website = ({ store, medicines, onUpdateStore }) => {
  const [copied, setCopied] = useState(false)
  const [qrColor, setQrColor] = useState(QR_COLORS[0].fg)
  const svgRef = useRef(null)

  const livePath = `/site/${store.subdomain}`
  const liveUrl = `${window.location.origin}${livePath}`
  const websiteUrl = `https://${store.domain}`
  const qrMatrix = useMemo(() => generateQrMatrix(liveUrl), [liveUrl])
  const qrSize = qrMatrix.length
  const quietZone = 3
  const viewSize = qrSize + quietZone * 2

  const handleVisitWebsite = () => {
    saveStoreData(store)
    saveMedicinesData(store.subdomain, medicines)
    window.open(livePath, '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl)
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadQrPng = () => {
    const canvas = document.createElement('canvas')
    const scale = 12
    const padding = 48
    const qrPixelSize = viewSize * scale
    canvas.width = qrPixelSize + padding * 2
    canvas.height = qrPixelSize + padding * 2 + 78
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw border accent
    ctx.strokeStyle = '#d3eee0'
    ctx.lineWidth = 4
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20)

    // Draw QR modules
    ctx.fillStyle = qrColor
    for (let r = 0; r < qrSize; r++) {
      for (let c = 0; c < qrSize; c++) {
        if (qrMatrix[r][c]) {
          ctx.fillRect(
            padding + (c + quietZone) * scale,
            padding + (r + quietZone) * scale,
            scale,
            scale
          )
        }
      }
    }

    // Store name & URL caption
    ctx.fillStyle = '#0f1f2e'
    ctx.font = 'bold 26px Plus Jakarta Sans, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(store.name, canvas.width / 2, qrPixelSize + padding + 26)

    ctx.fillStyle = '#0b7a48'
    ctx.font = '600 18px Plus Jakarta Sans, sans-serif'
    ctx.fillText(store.domain, canvas.width / 2, qrPixelSize + padding + 54)

    const link = document.createElement('a')
    link.download = `${store.subdomain}-website-qr.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="space-y-5">
      {/* Page Heading */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0f1f2e]">
          Public website &amp; QR code
        </h2>
        <p className="mt-1 text-sm text-[#526575]">
          Manage your online store link, ordering mode and printable QR code for walk-in customers.
        </p>
      </div>

      {/* Your Website Card (matching reference screenshot) */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#64748b]">Your website</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <span className="text-base font-extrabold text-[#0f1f2e] sm:text-lg">
              {store.domain}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f5ec] px-2.5 py-0.5 text-[11px] font-bold text-[#0b7a48]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Live
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#1e3141] transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0b7a48]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleVisitWebsite}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#09643b]"
          >
            <Globe className="h-4 w-4" />
            <span>Visit website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* QR Code Generator Card */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-xs xl:col-span-5">
          <div className="rounded-2xl border-2 border-dashed border-[#bce6d2] bg-white p-5 shadow-xs">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${viewSize} ${viewSize}`}
              className="h-[208px] w-[208px]"
              shapeRendering="crispEdges"
              role="img"
              aria-label={`QR code for ${websiteUrl}`}
            >
              <rect width={viewSize} height={viewSize} fill="#ffffff" />
              {qrMatrix.map((row, r) =>
                row.map((dark, c) =>
                  dark ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c + quietZone}
                      y={r + quietZone}
                      width="1"
                      height="1"
                      fill={qrColor}
                    />
                  ) : null
                )
              )}
            </svg>
            <div className="mt-3">
              <p className="text-sm font-extrabold text-[#0f1f2e]">{store.name}</p>
              <p className="text-xs font-semibold text-[#0b7a48]">{store.domain}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadQrPng}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#09643b]"
            >
              <Download className="h-4 w-4" />
              <span>Download QR (PNG)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-[#1e3141] transition hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              <span>Print Standee</span>
            </button>
          </div>
        </div>

        {/* Customize QR & Checklist */}
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs xl:col-span-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f6ee] text-[#0b7a48]">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#0f1f2e]">
                Customize Store QR Standee
              </h3>
              <p className="text-xs text-[#64748b]">
                Place this QR code on your billing counter so customers can check medicines instantly
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-[#334155]">QR Code Color</p>
            <div className="flex flex-wrap gap-2.5">
              {QR_COLORS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setQrColor(c.fg)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition ${qrColor === c.fg
                    ? 'border-[#0c854e] bg-[#edf9f3] text-[#0b7a48]'
                    : 'border-slate-200 text-[#4b5d6b]'
                    }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: c.fg }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#334155]">
              Store Tagline (shown on public website)
            </label>
            <input
              type="text"
              value={store.tagline}
              onChange={(e) => onUpdateStore?.({ tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
            />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-[#f8fbf9] p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0b7a48]">
              Setup Checklist
            </h4>
            <ul className="space-y-2 text-xs font-medium text-[#334155]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0b7a48]" /> Public subdomain active ({store.domain})
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0b7a48]" /> Scannable QR code generated &amp; ready to print
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0b7a48]" />{' '}
                {medicines.filter((m) => m.stock > 0).length} medicines published from live inventory
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0b7a48]" /> Store mode:{' '}
                {store.shopMode === 'stock_only' ? 'Stock list + WhatsApp enquiry' : 'Online orders enabled'}
              </li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  )
}

export default Website
