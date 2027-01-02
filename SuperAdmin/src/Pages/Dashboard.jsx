import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard, StatusBadge, PlanBadge } from './SharedUI';
import {
  TenantsIcon,
  UsersIcon,
  PaymentsIcon,
  CheckCircleIcon,
  TrendUpIcon,
  PlusIcon,
} from './Icons';

export default function Dashboard({ tenants, users, payments, overview, loading, onToast }) {
  const navigate = useNavigate();
  const [range, setRange] = useState('This Year');
  const [metricMode, setMetricMode] = useState('revenue');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const series = (overview?.series?.length ? overview.series : []).slice(-6);
  const displaySeries = series.length ? series : [{ label: 'No data', revenue: 0, tenants: 0 }];
  const maxVal = Math.max(
    ...displaySeries.map((d) => (metricMode === 'revenue' ? d.revenue : d.tenants)),
    1
  );

  const activeTenantsCount = tenants.filter((t) => t.status === 'Active').length;
  const totalMrr = overview?.stats?.monthlyRevenue ?? tenants
    .filter((t) => t.status === 'Active')
    .reduce((acc, t) => acc + (Number(t.mrr) || 0), 0);
  const totalRevenue = overview?.stats?.totalRevenue ?? payments
    .filter((p) => p.status === 'Paid')
    .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  const pendingCount = tenants.filter((t) => t.status === 'Pending').length;
  const platformUsers = overview?.stats?.totalAdmins ?? users.length;

  const planBreakdown = (overview?.planBreakdown?.length ? overview.planBreakdown : [
    { plan: 'Enterprise', count: tenants.filter((t) => t.plan === 'Enterprise').length },
    { plan: 'Growth', count: tenants.filter((t) => t.plan === 'Growth').length },
    { plan: 'Starter', count: tenants.filter((t) => t.plan === 'Starter').length },
  ]).map((p, idx) => {
    const count = Number(p.count) || 0;
    const total = (overview?.planBreakdown?.length ? overview.planBreakdown : tenants).reduce((s, x) => s + (Number(x.count) || (x.plan ? 1 : 0)), 0) || tenants.length || 1;
    const pct = Math.round((count / (total || 1)) * 100);
    const colors = ['bg-indigo-600', 'bg-teal-600', 'bg-sky-500'];
    return { name: p.plan, count, color: colors[idx % colors.length], pct };
  });

  const recentTenants = (overview?.recentTenants?.length ? overview.recentTenants : tenants).slice(0, 5);
  const recentPayments = (overview?.recentPayments?.length ? overview.recentPayments : payments).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Platform Overview
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time health, subscription revenue, and pharmacy tenant activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-3 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-500"
          >
            <option value="Last 7 Days">Last 7 Days</option>
            <option value="Last 30 Days">Last 30 Days</option>
            <option value="This Year">This Year</option>
          </select>
          <button
            type="button"
            onClick={() => navigate('/tenants')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Manage Tenants
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Recurring Revenue"
          value={`₹${Number(totalMrr).toLocaleString('en-IN')}`}
          trend={loading ? '...' : undefined}
          subtitle="From active subscriptions"
          icon={<PaymentsIcon className="w-5 h-5" />}
          iconBg="bg-teal-50 text-teal-600"
          onClick={() => navigate('/payments')}
        />
        <StatCard
          title="Active Pharmacies"
          value={`${activeTenantsCount}`}
          subtitle={`${pendingCount} pending approval`}
          icon={<TenantsIcon className="w-5 h-5" />}
          iconBg="bg-sky-50 text-sky-600"
          onClick={() => navigate('/tenants')}
        />
        <StatCard
          title="Platform Users"
          value={`${platformUsers}`}
          subtitle="admins across tenants"
          icon={<UsersIcon className="w-5 h-5" />}
          iconBg="bg-indigo-50 text-indigo-600"
          onClick={() => navigate('/users')}
        />
        <StatCard
          title="Total Collected"
          value={`₹${Number(totalRevenue).toLocaleString('en-IN')}`}
          subtitle="verified subscription payments"
          icon={<CheckCircleIcon className="w-5 h-5" />}
          iconBg="bg-emerald-50 text-emerald-600"
          onClick={() => navigate('/reports')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <TrendUpIcon className="w-4 h-4 text-teal-600" />
                {metricMode === 'revenue'
                  ? 'Subscription Revenue Trend'
                  : 'Tenant Onboarding Trend'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live data from subscription purchases
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 self-start">
              <button
                type="button"
                onClick={() => setMetricMode('revenue')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  metricMode === 'revenue'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Revenue (₹)
              </button>
              <button
                type="button"
                onClick={() => setMetricMode('tenants')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  metricMode === 'tenants'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tenants
              </button>
            </div>
          </div>

          <div className="h-64 flex items-end gap-3 sm:gap-5 pt-6 pb-2 border-b border-slate-100">
            {displaySeries.map((item, idx) => {
              const val = metricMode === 'revenue' ? (Number(item.revenue) || 0) : (Number(item.tenants) || 0);
              const heightPct = Math.max(val > 0 ? 12 : 4, Math.round((val / maxVal) * 100));
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={`${item.label}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative"
                >
                  {isHovered && (
                    <div className="absolute -top-2 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-md z-10">
                      {metricMode === 'revenue'
                        ? `₹${val.toLocaleString('en-IN')}`
                        : `${val} tenants`}
                    </div>
                  )}
                  <div className="w-full max-w-[44px] h-full flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        metricMode === 'revenue'
                          ? 'bg-gradient-to-t from-teal-600 to-teal-400 group-hover:from-teal-700 group-hover:to-teal-500'
                          : 'bg-gradient-to-t from-sky-600 to-sky-400 group-hover:from-sky-700 group-hover:to-sky-500'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-3 sm:gap-5 pt-3">
            {displaySeries.map((item, idx) => (
              <div
                key={`${item.label}-l-${idx}`}
                className="flex-1 text-center text-xs font-medium text-slate-500"
              >
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                Plan Distribution
              </h3>
              <button
                type="button"
                onClick={() => navigate('/plans')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
              >
                View Plans →
              </button>
            </div>
            <div className="space-y-4">
              {planBreakdown.map((p) => (
                <div key={p.name}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700">{p.name}</span>
                    <span className="text-slate-500 tabular-nums">
                      <strong className="text-slate-900">{p.count}</strong> ({p.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${p.pct}%` }}
                      className={`h-full rounded-full ${p.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Actions
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate('/tenants')}
                className="px-3 py-2 rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Approve Pending
              </button>
              <button
                type="button"
                onClick={() =>
                  onToast('Dashboard data refreshed from backend')
                }
                className="px-3 py-2 rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Backend Connected
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">
              Recent Tenant Signups
            </h3>
            <button
              type="button"
              onClick={() => navigate('/tenants')}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
            >
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Pharmacy</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">MRR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTenants.map((t) => (
                  <tr key={t.id || t._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-900">{t.name}</div>
                      <div className="text-xs text-slate-500">{t.owner || t.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <PlanBadge plan={t.plan} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-800 tabular-nums">
                      ₹{Number(t.mrr || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {!recentTenants.length && (
                  <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-slate-500">No tenants yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">
              Recent Plan Purchases
            </h3>
            <button
              type="button"
              onClick={() => navigate('/payments')}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
            >
              All Invoices →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-4 py-3 font-semibold">Tenant</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700">
                      {p.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{p.tenant}</div>
                      <div className="text-xs text-slate-500">{p.date}</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-800 tabular-nums">
                      ₹{Number(p.amount || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {!recentPayments.length && (
                  <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-slate-500">No purchases yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
