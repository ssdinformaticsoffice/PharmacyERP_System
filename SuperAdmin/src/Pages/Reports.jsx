import React, { useState } from 'react';
import { AUDIT_LOGS } from './mockData';
import { StatusBadge } from './SharedUI';
import { DownloadIcon, ReportsIcon, TrendUpIcon } from './Icons';

const REGIONAL_STATS = [
  { region: 'North America (US East/West)', tenants: 64, mrr: 18420, growth: '+14%' },
  { region: 'Europe & UK', tenants: 38, mrr: 10290, growth: '+11%' },
  { region: 'Asia-Pacific & India', tenants: 29, mrr: 5840, growth: '+22%' },
  { region: 'Middle East & Africa', tenants: 13, mrr: 2290, growth: '+9%' },
];

export default function Reports({ onToast }) {
  const [activeTab, setActiveTab] = useState('revenue');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Analytics & Audit Reports
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Revenue intelligence, regional adoption, API telemetry, and compliance audit logs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToast('Generated full Q4 2026 Executive Report (PDF)')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <DownloadIcon className="w-4 h-4" />
          Download Executive PDF
        </button>
      </div>

      <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        {[
          { id: 'revenue', label: 'Revenue & Regions' },
          { id: 'usage', label: 'Platform Usage' },
          { id: 'audit', label: 'Security & Audit Logs' },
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <TrendUpIcon className="w-4 h-4 text-teal-600" />
              MRR by Geographic Region
            </h3>
            <div className="space-y-4">
              {REGIONAL_STATS.map((r) => {
                const pct = Math.round((r.mrr / 36840) * 100);
                return (
                  <div key={r.region}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-800">
                        {r.region}
                      </span>
                      <span className="text-slate-600 tabular-nums">
                        <strong className="text-slate-900">
                          ${r.mrr.toLocaleString()}
                        </strong>{' '}
                        <span className="text-emerald-600 text-xs font-semibold">
                          ({r.growth})
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full bg-teal-600 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <ReportsIcon className="w-4 h-4 text-sky-600" />
              Subscription Health Metrics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Net Revenue Retention', '114.8%', 'Expansion > Churn'],
                ['Monthly Logo Churn', '1.2%', 'Industry avg: 3.5%'],
                ['Avg. LTV per Pharmacy', '$7,650', 'Based on 30-mo tenure'],
                ['Trial-to-Paid Rate', '68.4%', '14-day onboarding'],
              ].map(([label, val, note]) => (
                <div
                  key={label}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="text-xs font-medium text-slate-500">
                    {label}
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {val}
                  </div>
                  <div className="text-xs text-teal-700 font-medium mt-1">
                    {note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'usage' && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900 mb-4">
            Infrastructure & Prescription Telemetry
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'API Requests (24h)',
                value: '2.84M',
                used: 72,
                detail: 'Avg latency: 48ms',
              },
              {
                name: 'Encrypted Rx Storage',
                value: '4.2 TB / 10 TB',
                used: 42,
                detail: 'HIPAA & GDPR compliant',
              },
              {
                name: 'SMS / WhatsApp Alerts',
                value: '184,200 / 250k',
                used: 74,
                detail: 'Refill & expiry reminders',
              },
            ].map((m) => (
              <div
                key={m.name}
                className="p-5 rounded-xl border border-slate-200/80 bg-slate-50/50"
              >
                <div className="text-xs font-semibold uppercase text-slate-500">
                  {m.name}
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">
                  {m.value}
                </div>
                <div className="mt-3 h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${m.used}%` }}
                    className="h-full bg-sky-600 rounded-full"
                  />
                </div>
                <div className="text-xs text-slate-500 mt-2">{m.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Platform Audit Trail
            </h3>
            <button
              type="button"
              onClick={() => onToast('Exported audit logs (JSON)')}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
            >
              Export JSON
            </button>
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
                {AUDIT_LOGS.map((log) => (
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
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
