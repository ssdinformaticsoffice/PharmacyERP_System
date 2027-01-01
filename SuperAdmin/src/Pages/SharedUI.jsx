import React, { useEffect } from 'react';
import {
  CloseIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from './Icons';

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBg = 'bg-teal-50 text-teal-600',
  trend,
  onClick,
  active,
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border p-5 transition-all duration-150 ${
        active
          ? 'border-teal-600 ring-2 ring-teal-500/15 shadow-sm'
          : 'border-slate-200/80 shadow-xs hover:border-slate-300'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        <div className={`p-2.5 rounded-lg shrink-0 ${iconBg}`}>{icon}</div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={`inline-flex items-center font-semibold px-1.5 py-0.5 rounded ${
                trend.startsWith('-')
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {trend}
            </span>
          )}
          {subtitle && <span className="text-slate-500">{subtitle}</span>}
        </div>
      )}
    </Tag>
  );
}

const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Invited: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Warning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Suspended: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Failed: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Info: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};

const DOT_STYLES = {
  Active: 'bg-emerald-500',
  Paid: 'bg-emerald-500',
  Success: 'bg-emerald-500',
  Pending: 'bg-amber-500',
  Invited: 'bg-sky-500',
  Warning: 'bg-amber-500',
  Suspended: 'bg-rose-500',
  Failed: 'bg-rose-500',
  Info: 'bg-slate-500',
};

const PLAN_STYLES = {
  Enterprise: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Growth: 'bg-teal-50 text-teal-700 border-teal-200',
  Starter: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset ${
        STATUS_STYLES[status] || STATUS_STYLES.Info
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          DOT_STYLES[status] || DOT_STYLES.Info
        }`}
      />
      {status}
    </span>
  );
}

export function PlanBadge({ plan }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
        PLAN_STYLES[plan] || PLAN_STYLES.Starter
      }`}
    >
      {plan}
    </span>
  );
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative w-full ${maxWidth} bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden`}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'items',
}) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="px-5 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
      <div>
        Showing <strong className="text-slate-800">{start}</strong> to{' '}
        <strong className="text-slate-800">{end}</strong> of{' '}
        <strong className="text-slate-800">{totalItems}</strong> {itemLabel}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 rounded-lg font-semibold transition-colors cursor-pointer ${
              p === currentPage
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700/60 text-sm"
        >
          <CheckCircleIcon className="w-5 h-5 text-teal-400 shrink-0" />
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="text-slate-400 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
