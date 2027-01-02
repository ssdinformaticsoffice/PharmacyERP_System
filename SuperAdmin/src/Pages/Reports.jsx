import React, { useState } from 'react';
import { StatusBadge, PlanBadge } from './SharedUI';
import { DownloadIcon, ReportsIcon, TrendUpIcon } from './Icons';

export default function Reports({ reports, auditLogs, onToast }) {
  const logs = auditLogs?.length ? auditLogs : [];
  const [activeTab, setActiveTab] = useState('revenue');

  const summary = reports?.summary || {};
  const planBreakdown = reports?.planBreakdown || [];
  const monthlyRevenue = reports?.monthlyRevenue || [];
  const recentPurchases = reports?.recentPurchases || [];
  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.revenue || 0), 1);
  const totalPlanRevenue = planBreakdown.reduce((s, p) => s + (Number(p.revenue) || 0), 0) || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Reports & Analytics
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Subscription plan purchases and revenue (backend data only).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToast('Report export is ready (CSV from Payments page)')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <DownloadIcon className="w-4 h-4" />
          Export Note
        </button>
      </div>

      <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        {[
          { id: 'revenue', label: 'Plan Purchases & Revenue' },
          { id: 'usage', label: 'Plan Breakdown' },
          { id: 'audit', label: 'Audit Logs' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              ['Total Revenue', `₹${Number(summary.totalRevenue || 0).toLocaleString('en-IN')}`, 'Verified plan purchases'],
              ['Paid Purchases', String(summary.paidCount || 0), 'Successful payments'],
              ['Pending / Failed', `${summary.pendingCount || 0} / ${summary.failedCount || 0}`, 'Needs attention'],
              ['Active Subscriptions', String(summary.activeCount || 0), 'Currently active plans'],
            ].map(([label, val, note]) => (
              <div key={label} className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
                <div className="text-xs font-medium text-slate-500">{label}</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{val}</div>
                <div className="text-xs text-teal-700 font-medium mt-1">{note}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <TrendUpIcon className="w-4 h-4 text-teal-600" />
                Monthly Plan Revenue
              </h3>
              <div className="h-56 flex items-end gap-3 border-b border-slate-100 pb-2">
                {monthlyRevenue.length ? monthlyRevenue.map((m) => (
                  <div key={m.label} className="flex-1 flex flex-col items-center h-full justify-end">
                    <div className="text-[10px] text-slate-500 mb-1">₹{Number(m.revenue || 0).toLocaleString('en-IN')}</div>
                    <div className="w-full max-w-[44px] h-full flex items-end">
                      <div style={{ height: `${Math.max(m.revenue > 0 ? 10 : 3, Math.round(((m.revenue || 0) / maxRevenue) * 100))}%` }} className="w-full rounded-t-lg bg-gradient-to-t from-teal-600 to-teal-400" />
                    </div>
                  </div>
                )) : <div className="text-sm text-slate-500 m-auto">No revenue data yet.</div>}
              </div>
              <div className="flex items-center gap-3 pt-3">
                {monthlyRevenue.map((m) => (
                  <div key={`${m.label}-l`} className="flex-1 text-center text-xs font-medium text-slate-500">{m.label}</div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <ReportsIcon className="w-4 h-4 text-sky-600" />
                Revenue by Plan
              </h3>
              <div className="space-y-4">
                {planBreakdown.length ? planBreakdown.map((p) => {
                  const pct = Math.round(((Number(p.revenue) || 0) / totalPlanRevenue) * 100);
                  return (
                    <div key={p.plan}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium text-slate-800">{p.plan}</span>
                        <span className="text-slate-600 tabular-nums">
                          <strong className="text-slate-900">₹{Number(p.revenue || 0).toLocaleString('en-IN')}</strong>
                          <span className="text-slate-500 text-xs ml-1">({p.count} purchases)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-teal-600 rounded-full" />
                      </div>
                    </div>
                  );
                }) : <p className="text-sm text-slate-500">No plan data yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'usage' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">Plan Purchase Breakdown</h3>
            <p className="text-xs text-slate-500 mt-0.5">Which plans pharmacies purchased.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Purchases</th>
                  <th className="px-4 py-3 font-semibold">Active</th>
                  <th className="px-5 py-3 font-semibold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {planBreakdown.map((p) => (
                  <tr key={p.plan} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5"><PlanBadge plan={p.plan} /></td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">{p.count}</td>
                    <td className="px-4 py-3.5 text-slate-700">{p.active}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900">₹{Number(p.revenue || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
                {!planBreakdown.length && (
                  <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">No plan purchases yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-slate-100">
            <h4 className="text-sm font-semibold text-slate-900 mb-3">Recent Plan Purchases</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="px-2 py-2 font-semibold">Tenant</th>
                    <th className="px-2 py-2 font-semibold">Plan</th>
                    <th className="px-2 py-2 font-semibold">Method</th>
                    <th className="px-2 py-2 font-semibold">Status</th>
                    <th className="px-2 py-2 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPurchases.map((p) => (
                    <tr key={p.id}>
                      <td className="px-2 py-2.5 text-slate-800 font-medium">{p.tenant}<div className="text-[11px] text-slate-500">{p.date}</div></td>
                      <td className="px-2 py-2.5"><PlanBadge plan={p.plan} /></td>
                      <td className="px-2 py-2.5 text-slate-600">{p.method}</td>
                      <td className="px-2 py-2.5"><StatusBadge status={p.status} /></td>
                      <td className="px-2 py-2.5 text-right font-semibold">₹{Number(p.amount || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  {!recentPurchases.length && <tr><td colSpan={5} className="px-2 py-6 text-center text-slate-500">No purchases yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Platform Audit Trail
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Event ID</th>
                  <th className="px-4 py-3 font-semibold">Actor</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Target</th>
                  <th className="px-4 py-3 font-semibold">Severity</th>
                  <th className="px-5 py-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                      {log.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {log.actor}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{log.action}</td>
                    <td className="px-4 py-3.5 text-slate-600">{log.target}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={log.severity} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {log.timestamp}
                    </td>
                  </tr>
                ))}
                {!logs.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">No audit logs yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
