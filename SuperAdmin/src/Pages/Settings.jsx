import React, { useState, useEffect } from 'react';
import {
  SettingsIcon,
  ShieldIcon,
  BellIcon,
  EyeIcon,
  CheckCircleIcon,
} from './Icons';
import { superAdminApi } from '../services/api';

const STORAGE_KEY = 'pharmasmart_superadmin_settings';

const DEFAULT_SETTINGS = {
  // General
  appName: 'PharmaSmart Cloud ERP',
  timeZone: 'Asia/Kolkata (IST)',
  dateFormat: 'DD/MM/YYYY',
  language: 'English',
  // Security
  twoFactorEnabled: true,
  // Notifications
  emailNotifications: true,
  newUserNotifications: true,
  contactEnquiryNotifications: false,
  systemAlerts: true,
  // Appearance
  theme: 'light',
  sidebarPreference: 'Expanded',
  dashboardLayout: 'Comfortable',
};

const DEMO_SESSIONS = [
  {
    id: 'SES-101',
    device: 'Chrome on Windows 11',
    location: 'Mumbai, IN',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'SES-102',
    device: 'Safari on iPhone 15',
    location: 'Mumbai, IN',
    lastActive: '2 hours ago',
    current: false,
  },
  {
    id: 'SES-103',
    device: 'Edge on Windows 10',
    location: 'Pune, IN',
    lastActive: 'Yesterday',
    current: false,
  },
];

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-teal-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

const SECTIONS = [
  { id: 'general', label: 'General Settings', icon: SettingsIcon },
  { id: 'security', label: 'Security Settings', icon: ShieldIcon },
  { id: 'notifications', label: 'Notification Settings', icon: BellIcon },
  { id: 'appearance', label: 'Appearance Settings', icon: EyeIcon },
  { id: 'system', label: 'System Information', icon: CheckCircleIcon },
];

const mergePlatformSettings = (base, platformSettings) => ({
  ...base,
  ...(platformSettings?.platformName ? { appName: platformSettings.platformName } : {}),
  ...(typeof platformSettings?.enforce2FAForTenantOwners === 'boolean'
    ? { twoFactorEnabled: platformSettings.enforce2FAForTenantOwners }
    : {}),
});

export default function Settings({ platformSettings, onToast }) {
  const [activeTab, setActiveTab] = useState('general');
  const [savedSettings, setSavedSettings] = useState(() => mergePlatformSettings(loadSavedSettings(), platformSettings));
  const [form, setForm] = useState(() => mergePlatformSettings(loadSavedSettings(), platformSettings));
  const [sessions, setSessions] = useState(DEMO_SESSIONS);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  const isDark = form.theme === 'dark';

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSettings));
  }, [savedSettings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await superAdminApi.updateSettings({
        platformName: form.appName,
        enforce2FAForTenantOwners: form.twoFactorEnabled,
      });
      setSavedSettings(form);
      onToast('Settings saved successfully');
    } catch (err) {
      onToast(err.message || 'Could not save settings');
    }
  };

  const handleCancelSettings = () => {
    setForm(savedSettings);
    setPasswordError('');
    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    onToast('Changes discarded');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (
      !passwords.currentPassword.trim() ||
      !passwords.newPassword.trim() ||
      !passwords.confirmPassword.trim()
    ) {
      setPasswordError('All password fields are required.');
      return;
    }

    if (passwords.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    try {
      await superAdminApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
      });
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      onToast('Password updated successfully');
    } catch (err) {
      setPasswordError(err.message || 'Could not update password.');
    }
  };

  const handleLogoutAllDevices = () => {
    setSessions((prev) => prev.filter((s) => s.current));
    onToast('Logged out from all other devices (demo mode)');
  };

  const cardClass = isDark
    ? 'bg-slate-900 border-slate-700 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const labelText = isDark ? 'text-slate-300' : 'text-slate-700';
  const inputClass = isDark
    ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-teal-500'
    : 'bg-white border-slate-200 text-slate-900 focus:border-teal-500';
  const borderSubtle = isDark ? 'border-slate-700' : 'border-slate-100';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Super Admin Settings
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage application preferences, security, notifications, appearance, and system details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Section Navigation */}
        <div
          className={`rounded-xl border p-3 h-fit shadow-xs space-y-1 transition-colors ${cardClass}`}
        >
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? isDark
                      ? 'bg-teal-900/50 text-teal-300 font-semibold'
                      : 'bg-teal-50 text-teal-800 font-semibold'
                    : isDark
                    ? 'text-slate-300 hover:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Section Content */}
        <div
          className={`lg:col-span-3 rounded-xl border p-6 shadow-xs transition-colors ${cardClass}`}
        >
          {/* 1. General Settings */}
          {activeTab === 'general' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className={`border-b pb-3 ${borderSubtle}`}>
                <h3 className="text-base font-semibold">General Settings</h3>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Configure basic application details and regional formatting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelText}`}>
                    Application Name
                  </label>
                  <input
                    type="text"
                    value={form.appName}
                    onChange={(e) =>
                      setForm({ ...form, appName: e.target.value })
                    }
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelText}`}>
                    Time Zone
                  </label>
                  <select
                    value={form.timeZone}
                    onChange={(e) =>
                      setForm({ ...form, timeZone: e.target.value })
                    }
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  >
                    <option>Asia/Kolkata (IST)</option>
                    <option>UTC (GMT+0)</option>
                    <option>America/New_York (EST)</option>
                    <option>America/Los_Angeles (PST)</option>
                    <option>Europe/London (GMT)</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelText}`}>
                    Date Format
                  </label>
                  <select
                    value={form.dateFormat}
                    onChange={(e) =>
                      setForm({ ...form, dateFormat: e.target.value })
                    }
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  >
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelText}`}>
                    Language
                  </label>
                  <select
                    value={form.language}
                    onChange={(e) =>
                      setForm({ ...form, language: e.target.value })
                    }
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  >
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Spanish</option>
                    <option>French</option>
                  </select>
                </div>
              </div>

              <div className={`pt-4 border-t flex justify-end gap-2.5 ${borderSubtle}`}>
                <button
                  type="button"
                  onClick={handleCancelSettings}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium hover:bg-slate-100/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* 2. Security Settings */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className={`border-b pb-3 ${borderSubtle}`}>
                <h3 className="text-base font-semibold">Security Settings</h3>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Update your password, two-factor authentication, and active sessions.
                </p>
              </div>

              {/* Change Password */}
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <h4 className="text-sm font-semibold">Change Password</h4>
                {passwordError && (
                  <div className="px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {passwordError}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="password"
                    value={passwords.currentPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder="Current password"
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  />
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        newPassword: e.target.value,
                      })
                    }
                    placeholder="New password"
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  />
                  <input
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Confirm password"
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPasswords({
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: '',
                      });
                      setPasswordError('');
                    }}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </form>

              {/* Two-Factor Authentication */}
              <div
                className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${borderSubtle}`}
              >
                <div>
                  <h4 className="text-sm font-semibold">
                    Two-Factor Authentication (2FA)
                  </h4>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>
                    Require a verification code on sign-in (demo UI).
                  </p>
                </div>
                <ToggleSwitch
                  checked={form.twoFactorEnabled}
                  onChange={(val) => {
                    const updated = { ...form, twoFactorEnabled: val };
                    setForm(updated);
                    setSavedSettings(updated);
                    onToast(
                      `Two-Factor Authentication ${val ? 'enabled' : 'disabled'}`
                    );
                  }}
                  label="Two-Factor Authentication"
                />
              </div>

              {/* Login Session Management */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h4 className="text-sm font-semibold">
                    Login Session Management
                  </h4>
                  <button
                    type="button"
                    onClick={handleLogoutAllDevices}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 cursor-pointer self-start sm:self-auto"
                  >
                    Logout from All Devices
                  </button>
                </div>

                <div className={`rounded-xl border divide-y ${borderSubtle}`}>
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className={`p-3.5 flex items-center justify-between gap-3 text-sm ${borderSubtle}`}
                    >
                      <div>
                        <p className="font-semibold">
                          {s.device}{' '}
                          {s.current && (
                            <span className="ml-1.5 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-700">
                              Current
                            </span>
                          )}
                        </p>
                        <p className={`text-xs ${mutedText}`}>
                          {s.location} · {s.lastActive}
                        </p>
                      </div>
                      <span className={`text-xs font-mono ${mutedText}`}>
                        {s.id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. Notification Settings */}
          {activeTab === 'notifications' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className={`border-b pb-3 ${borderSubtle}`}>
                <h3 className="text-base font-semibold">
                  Notification Settings
                </h3>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Choose which alerts and updates you want to receive.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: 'emailNotifications',
                    title: 'Email Notifications',
                    desc: 'Receive daily summaries and important billing emails.',
                  },
                  {
                    key: 'newUserNotifications',
                    title: 'New User Notifications',
                    desc: 'Get notified when a new pharmacy tenant or user signs up.',
                  },
                  {
                    key: 'contactEnquiryNotifications',
                    title: 'Contact Enquiry Notifications',
                    desc: 'Receive alerts for incoming support and sales enquiries.',
                  },
                  {
                    key: 'systemAlerts',
                    title: 'System Alerts',
                    desc: 'Critical uptime, security, and maintenance notifications.',
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${borderSubtle}`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        {item.desc}
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={form[item.key]}
                      onChange={(val) =>
                        setForm({ ...form, [item.key]: val })
                      }
                      label={item.title}
                    />
                  </div>
                ))}
              </div>

              <div className={`pt-4 border-t flex justify-end gap-2.5 ${borderSubtle}`}>
                <button
                  type="button"
                  onClick={handleCancelSettings}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* 4. Appearance Settings */}
          {activeTab === 'appearance' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className={`border-b pb-3 ${borderSubtle}`}>
                <h3 className="text-base font-semibold">Appearance Settings</h3>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Switch between light and dark preview modes and layout preferences.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <p className={`text-xs font-semibold mb-2 ${labelText}`}>
                    Theme Mode
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, theme: 'light' })}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        form.theme === 'light'
                          ? 'border-teal-600 ring-2 ring-teal-500/20 bg-teal-50/40 text-slate-900'
                          : 'border-slate-300 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="text-sm font-semibold">Light Mode</div>
                      <div className={`text-xs mt-0.5 ${mutedText}`}>
                        Bright white cards with light grey canvas.
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setForm({ ...form, theme: 'dark' })}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        form.theme === 'dark'
                          ? 'border-teal-500 ring-2 ring-teal-500/25 bg-slate-800 text-white'
                          : 'border-slate-300 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="text-sm font-semibold">Dark Mode</div>
                      <div className={`text-xs mt-0.5 ${mutedText}`}>
                        Sleek dark slate surface for low-light environments.
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${labelText}`}>
                      Sidebar Preferences
                    </label>
                    <select
                      value={form.sidebarPreference}
                      onChange={(e) =>
                        setForm({ ...form, sidebarPreference: e.target.value })
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                    >
                      <option>Expanded</option>
                      <option>Compact</option>
                      <option>Auto-collapse on tablet</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${labelText}`}>
                      Dashboard Layout
                    </label>
                    <select
                      value={form.dashboardLayout}
                      onChange={(e) =>
                        setForm({ ...form, dashboardLayout: e.target.value })
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none ${inputClass}`}
                    >
                      <option>Comfortable</option>
                      <option>Compact</option>
                      <option>Wide Grid</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className={`pt-4 border-t flex justify-end gap-2.5 ${borderSubtle}`}>
                <button
                  type="button"
                  onClick={handleCancelSettings}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* 5. System Information (Read-Only) */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <div className={`border-b pb-3 ${borderSubtle}`}>
                <h3 className="text-base font-semibold">System Information</h3>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Read-only platform status and version details.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Application Version', value: 'v2.4.0' },
                  { label: 'System Status', value: 'Operational (99.98%)' },
                  { label: 'Last Updated', value: '2027-01-01' },
                  { label: 'Database Status', value: 'Connected (Demo Mode)' },
                ].map((info) => (
                  <div
                    key={info.label}
                    className={`p-4 rounded-xl border ${borderSubtle} ${
                      isDark ? 'bg-slate-800/60' : 'bg-slate-50'
                    }`}
                  >
                    <p className={`text-xs font-semibold ${mutedText}`}>
                      {info.label}
                    </p>
                    <p className="text-base font-bold mt-1">{info.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
