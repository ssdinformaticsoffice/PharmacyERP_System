import React, { useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  PharmaLogo,
  DashboardIcon,
  TenantsIcon,
  PlansIcon,
  UsersIcon,
  PaymentsIcon,
  ReportsIcon,
  SettingsIcon,
  BellIcon,
  SearchIcon,
  MenuIcon,
  CloseIcon,
  LogoutIcon,
} from './Icons';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: DashboardIcon },
  { label: 'Tenants', path: '/tenants', icon: TenantsIcon, showCount: true },
  { label: 'Plans & Pricing', path: '/plans', icon: PlansIcon },
  { label: 'All Users', path: '/users', icon: UsersIcon },
  { label: 'Payments', path: '/payments', icon: PaymentsIcon },
  { label: 'Reports', path: '/reports', icon: ReportsIcon },
  { label: 'Settings', path: '/settings', icon: SettingsIcon },
];

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/tenants': 'Tenants',
  '/plans': 'Plans & Pricing',
  '/users': 'All Users',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/profile': 'Profile',
};

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'New tenant registration',
    desc: 'Vitality Plus Chemists submitted KYC documents.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 2,
    title: 'Invoice payment failed',
    desc: 'Harborview Pharma Chain ($199.00) card declined.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 3,
    title: 'Database backup completed',
    desc: 'Daily encrypted snapshot verified across all tenants.',
    time: '6h ago',
    unread: false,
  },
];

export default function Layout({
  authUser,
  onLogout,
  tenantsCount,
  globalSearch,
  setGlobalSearch,
  onToast,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const pageTitle = ROUTE_TITLES[pathname] || 'Page Not Found';
  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    onToast('All notifications marked as read');
  };

  const renderSidebar = () => (
    <div className="flex flex-col h-full bg-[#0D3B3E] text-white select-none">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <Link
          to="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 text-left"
        >
          <PharmaLogo className="w-9 h-9 shrink-0 shadow-sm" />
          <div>
            <div className="text-base font-bold tracking-tight text-white leading-none">
              PharmaSmart
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-teal-300 mt-1">
              Super Admin
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-teal-200 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="Sidebar">
        <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-teal-300/70">
          Platform Management
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-teal-500/20 text-white shadow-xs ring-1 ring-teal-400/30'
                    : 'text-teal-100/80 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-5 h-5 ${
                        isActive ? 'text-teal-300' : 'text-teal-200/70'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.showCount && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-teal-400 text-[#0A2E30]'
                          : 'bg-white/10 text-teal-200'
                      }`}
                    >
                      {tenantsCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 bg-[#0A2E30]">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors">
          {authUser?.avatar ? (
            <img src={authUser.avatar} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-400 to-sky-500 flex items-center justify-center text-xs font-bold text-[#0A2E30] shrink-0">
              AM
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {authUser?.name || 'Dr. Aarav Mehta'}
            </p>
            <p className="text-xs text-teal-200/70 truncate">
              {authUser?.email || 'admin@pharmasmart.io'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onLogout();
              navigate('/login', { replace: true });
            }}
            title="Log out"
            aria-label="Log out"
            className="p-1.5 rounded-lg text-teal-200/70 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <LogoutIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-900 flex">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30 shadow-xl">
        {renderSidebar()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {renderSidebar()}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="truncate">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>PharmaSmart</span>
                <span>/</span>
                <span className="text-teal-700 font-medium">{pageTitle}</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center relative w-64">
              <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Quick search tenants, users..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-100/80 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <BellIcon className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-20 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                      <span className="text-sm font-semibold text-slate-900">
                        Notifications ({unreadCount})
                      </span>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs ${
                            n.unread ? 'bg-teal-50/40' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">
                              {n.title}
                            </span>
                            <span className="text-slate-400">{n.time}</span>
                          </div>
                          <p className="text-slate-600 mt-1">{n.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="hidden sm:inline-flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-[11px] font-bold flex items-center justify-center">
                AM
              </span>
              <span className="text-xs font-semibold text-slate-700">
                Super Admin
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
