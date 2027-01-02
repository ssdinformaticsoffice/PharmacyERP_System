import React, { useState, useMemo } from 'react';
import { StatCard, StatusBadge, PlanBadge, Modal } from './SharedUI';
import {
  PaymentsIcon,
  CheckCircleIcon,
  ClockIcon,
  AlertCircleIcon,
  SearchIcon,
  DownloadIcon,
  EyeIcon,
  TrashIcon,
} from './Icons';
import { exportRowsToCsv } from './mockData';
import { superAdminApi } from '../services/api';

export default function Payments({
  payments,
  setPayments,
  globalSearch,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const stats = useMemo(() => {
    const paid = payments
      .filter((p) => p.status === 'Paid')
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const pending = payments
      .filter((p) => p.status === 'Pending')
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const failed = payments
      .filter((p) => p.status === 'Failed')
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    return { paid, pending, failed };
  }, [payments]);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchSearch =
        !effectiveSearch ||
        String(p.id || '').toLowerCase().includes(effectiveSearch) ||
        String(p.tenant || '').toLowerCase().includes(effectiveSearch) ||
        String(p.method || '').toLowerCase().includes(effectiveSearch);
      return matchStatus && matchSearch;
    });
  }, [payments, statusFilter, effectiveSearch]);

  const markAsPaid = async (invId) => {
    const target = payments.find((p) => p.id === invId);
    try {
      await superAdminApi.updatePaymentStatus(target?.subscriptionId || target?.id || invId, 'Paid');
      setPayments((prev) =>
        prev.map((p) => (p.id === invId ? { ...p, status: 'Paid' } : p))
      );
      if (selectedInvoice?.id === invId) {
        setSelectedInvoice((prev) => ({ ...prev, status: 'Paid' }));
      }
      onToast(`Invoice ${invId} marked as Paid`);
    } catch (err) {
      onToast(err.message || 'Could not update payment status');
    }
  };

  const handleDeletePayment = async (invId) => {
    const target = payments.find((p) => p.id === invId);
    if (!target) return;
    if (!window.confirm(`Delete payment "${invId}" for ${target.tenant}? This cannot be undone.`)) return;
    try {
      await superAdminApi.deletePayment(target.subscriptionId || target.id || invId);
      setPayments((prev) => prev.filter((p) => p.id !== invId));
      if (selectedInvoice && selectedInvoice.id === invId) setSelectedInvoice(null);
      onToast(`Deleted payment ${invId}`);
    } catch (err) {
      onToast(err.message || 'Could not delete payment');
    }
  };

  const handleExportLedger = () => {
    exportRowsToCsv(
      'pharmasmart-plan-purchases.csv',
      ['Invoice ID', 'Tenant', 'Plan', 'Date', 'Method', 'Amount', 'Status'],
      filtered.map((p) => [
        p.id,
        p.tenant,
        p.plan,
        p.date,
        p.method,
        Number(p.amount || 0).toFixed(2),
        p.status,
      ])
    );
    onToast('Downloaded plan purchase ledger (CSV)');
  };

  const arpu = payments.length ? (stats.paid + stats.pending + stats.failed) / payments.length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Payments & Billing
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track pharmacy subscription plan purchases and payment status (from backend).
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportLedger}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer self-start sm:self-auto"
        >
          <DownloadIcon className="w-4 h-4 text-slate-500" />
          Export Ledger
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Collected (Total)"
          value={`₹${stats.paid.toLocaleString('en-IN')}`}
          subtitle="Verified plan payments"
          icon={<CheckCircleIcon className="w-5 h-5" />}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Pending Payments"
          value={`₹${stats.pending.toLocaleString('en-IN')}`}
          subtitle="Awaiting confirmation"
          icon={<ClockIcon className="w-5 h-5" />}
          iconBg="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Failed / Overdue"
          value={`₹${stats.failed.toLocaleString('en-IN')}`}
          subtitle="Requires retry"
          icon={<AlertCircleIcon className="w-5 h-5" />}
          iconBg="bg-rose-50 text-rose-600"
        />
        <StatCard
          title="Avg. Purchase Value"
          value={`₹${Math.round(arpu).toLocaleString('en-IN')}`}
          subtitle="Per subscription record"
          icon={<PaymentsIcon className="w-5 h-5" />}
          iconBg="bg-teal-50 text-teal-600"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 self-start">
            {['All', 'Paid', 'Pending', 'Failed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice ID, tenant..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Invoice ID</th>
                <th className="px-4 py-3.5 font-semibold">Tenant</th>
                <th className="px-4 py-3.5 font-semibold">Plan</th>
                <th className="px-4 py-3.5 font-semibold">Billing Date</th>
                <th className="px-4 py-3.5 font-semibold">Payment Method</th>
                <th className="px-4 py-3.5 font-semibold">Amount</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                    {p.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-900">{p.tenant}</div>
                    <div className="text-xs text-slate-500 font-mono">
                      {p.tenantId}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <PlanBadge plan={p.plan} />
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{p.date}</td>
                  <td className="px-4 py-3.5 text-slate-700">{p.method}</td>
                  <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                    ₹{Number(p.amount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                        Receipt
                      </button>
                      {p.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => markAsPaid(p.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-700 cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeletePayment(p.id)}
                        title="Delete payment"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-slate-500">No plan purchases found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={`Invoice ${selectedInvoice?.id || ''}`}
        subtitle="PharmaSmart SaaS Subscription Receipt"
      >
        {selectedInvoice && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Billed To</div>
                <div className="font-bold text-slate-900 text-base">
                  {selectedInvoice.tenant}
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  {selectedInvoice.tenantId}
                </div>
              </div>
              <StatusBadge status={selectedInvoice.status} />
            </div>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              <div className="flex justify-between px-4 py-3">
                <span className="text-slate-600">
                  PharmaSmart {selectedInvoice.plan} Subscription
                </span>
                <span className="font-semibold text-slate-900">
                  ₹{Number(selectedInvoice.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between px-4 py-3">
                <span className="text-slate-600">Payment Method</span>
                <span className="font-medium text-slate-800">
                  {selectedInvoice.method}
                </span>
              </div>
              <div className="flex justify-between px-4 py-3 bg-slate-50 font-bold">
                <span>Total Amount</span>
                <span className="text-teal-700">
                  ₹{Number(selectedInvoice.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  onToast(`Downloaded PDF for ${selectedInvoice.id}`)
                }
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
              >
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => handleDeletePayment(selectedInvoice.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                <TrashIcon className="w-4 h-4" />
                Delete Payment
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
