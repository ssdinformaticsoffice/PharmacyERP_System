import React, { useState } from 'react';
import { KeyIcon, ShieldIcon, SettingsIcon } from './Icons';

export default function Settings({ onToast }) {
  const [section, setSection] = useState('general');
  const [settings, setSettings] = useState({
    platformName: 'PharmaSmart Cloud ERP',
    supportEmail: 'support@pharmasmart.io',
    defaultCurrency: 'USD ($)',
    trialDays: 14,
    enforce2FA: true,
    autoSuspendOverdue: true,
    maintenanceMode: false,
    webhookUrl: 'https://hooks.pharmasmart.io/v2/billing-events',
    apiKey: 'pk_live_pharmasmart_94a8f1c2e7b041d8',
  });

  const handleSave = (e) => {
    e.preventDefault();
    onToast('Platform settings saved successfully');
  };

  const regenerateKey = () => {
    const random = Math.random().toString(36).substring(2, 14);
    setSettings((prev) => ({
      ...prev,
      apiKey: `pk_live_pharmasmart_${random}`,
    }));
    onToast('Generated new Master API Key');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Platform Settings
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Configure global branding, security policies, billing automation, and API keys.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-slate-200/80 p-3 h-fit shadow-xs space-y-1">
          {[
            { id: 'general', label: 'General & Branding', icon: SettingsIcon },
            { id: 'security', label: 'Security & Compliance', icon: ShieldIcon },
            { id: 'api', label: 'API Keys & Webhooks', icon: KeyIcon },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  section === item.id
                    ? 'bg-teal-50 text-teal-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSave}
          className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs space-y-6"
        >
          {section === 'general' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
                General & Billing Defaults
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Platform Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.platformName}
                    onChange={(e) =>
                      setSettings({ ...settings, platformName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, supportEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Default Currency
                  </label>
                  <select
                    value={settings.defaultCurrency}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        defaultCurrency: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-500"
                  >
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                    <option>INR (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Default Free Trial (Days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={settings.trialDays}
                    onChange={(e) =>
                      setSettings({ ...settings, trialDays: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
            </div>
          )}

          {section === 'security' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
                Security & Automation Policies
              </h3>
              {[
                {
                  key: 'enforce2FA',
                  title: 'Enforce Mandatory 2FA for Tenant Owners',
                  desc: 'Require TOTP or hardware security keys for all pharmacy admins.',
                },
                {
                  key: 'autoSuspendOverdue',
                  title: 'Auto-Suspend Overdue Tenants',
                  desc: 'Automatically pause workspace access after 2 failed renewal attempts.',
                },
                {
                  key: 'maintenanceMode',
                  title: 'Global Maintenance Mode',
                  desc: 'Show scheduled maintenance banner across all tenant portals.',
                },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200/80 hover:bg-slate-50/50 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {toggle.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {toggle.desc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings[toggle.key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        [toggle.key]: e.target.checked,
                      })
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                </label>
              ))}
            </div>
          )}

          {section === 'api' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
                Developer API & Webhooks
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Master Platform API Key
                </label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    type="text"
                    value={settings.apiKey}
                    className="flex-1 px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(settings.apiKey);
                      onToast('API Key copied to clipboard');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={regenerateKey}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    Rotate
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Billing Webhook Endpoint
                </label>
                <input
                  type="url"
                  value={settings.webhookUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, webhookUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
