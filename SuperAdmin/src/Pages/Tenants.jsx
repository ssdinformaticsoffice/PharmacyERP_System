import React, { useState, useMemo } from 'react';
import {
  StatCard,
  StatusBadge,
  PlanBadge,
  Modal,
  Pagination,
} from './SharedUI';
import {
  TenantsIcon,
  CheckCircleIcon,
  ClockIcon,
  AlertCircleIcon,
  SearchIcon,
  PlusIcon,
  DownloadIcon,
  EyeIcon,
  TrashIcon,
} from './Icons';
import { exportRowsToCsv } from './mockData';
import { superAdminApi, normalizeTenant } from '../services/api';

const UI_STATUS_TO_DB = {
  Active: 'active',
  Pending: 'pending_payment',
  Suspended: 'suspended',
  Expired: 'expired',
  Draft: 'draft',
};

const PLAN_PRICES = {
  Starter: 79,
  Growth: 199,
  Enterprise: 499,
};

export default function Tenants({
  tenants,
  setTenants,
  globalSearch,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [planFilter, setPlanFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [viewTenant, setViewTenant] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const [newTenant, setNewTenant] = useState({
    name: '',
    owner: '',
    email: '',
    phone: '',
    city: '',
    plan: 'Growth',
    branches: 1,
    status: 'Active',
  });

  const pageSize = 6;
  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const counts = useMemo(
    () => ({
      total: tenants.length,
      active: tenants.filter((t) => t.status === 'Active').length,
      pending: tenants.filter((t) => t.status === 'Pending').length,
      suspended: tenants.filter((t) => t.status === 'Suspended').length,
    }),
    [tenants]
  );

  const filtered = useMemo(() => {
    return tenants.filter((t) => {
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesPlan = planFilter === 'All' || t.plan === planFilter;
      const matchesSearch =
        !effectiveSearch ||
        t.name.toLowerCase().includes(effectiveSearch) ||
        t.owner.toLowerCase().includes(effectiveSearch) ||
        t.id.toLowerCase().includes(effectiveSearch) ||
        t.email.toLowerCase().includes(effectiveSearch) ||
        t.city.toLowerCase().includes(effectiveSearch);
      return matchesStatus && matchesPlan && matchesSearch;
    });
  }, [tenants, statusFilter, planFilter, effectiveSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSelectAll = () => {
    const visibleIds = paginated.map((t) => t.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleStatusChange = async (id, nextStatus) => {
    const target = tenants.find((t) => t.id === id);
    try {
      await superAdminApi.updatePharmacyStatus(target?._id || id, UI_STATUS_TO_DB[nextStatus] || 'active');
      setTenants((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
      );
      if (viewTenant && viewTenant.id === id) {
        setViewTenant((prev) => ({ ...prev, status: nextStatus }));
      }
      onToast(`Tenant ${id} status updated to ${nextStatus}`);
    } catch (err) {
      onToast(err.message || 'Could not update tenant status');
    }
  };

  const handleDeleteTenant = async (id) => {
    const target = tenants.find((t) => t.id === id);
    if (!target) return;
    if (!window.confirm(`Delete tenant "${target.name}"? All related pharmacy data will be permanently removed.`)) return;
    try {
      await superAdminApi.deletePharmacy(target._id || id);
      setTenants((prev) => prev.filter((t) => t.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      if (viewTenant && viewTenant.id === id) setViewTenant(null);
      onToast(`Deleted tenant ${target.name}`);
    } catch (err) {
      onToast(err.message || 'Could not delete tenant');
    }
  };

  const handleBulkStatus = async (nextStatus) => {
    const dbStatus = UI_STATUS_TO_DB[nextStatus] || 'active';
    const selectedTenants = tenants.filter((t) => selectedIds.includes(t.id));
    const results = await Promise.allSettled(
      selectedTenants.map((t) => superAdminApi.updatePharmacyStatus(t._id || t.id, dbStatus))
    );
    const updatedIds = selectedTenants
      .filter((_, idx) => results[idx]?.status === 'fulfilled')
      .map((t) => t.id);
    if (updatedIds.length) {
      setTenants((prev) =>
        prev.map((t) =>
          updatedIds.includes(t.id) ? { ...t, status: nextStatus } : t
        )
      );
      onToast(`Updated ${updatedIds.length} tenant(s) to ${nextStatus}`);
    } else {
      onToast('Could not update selected tenants');
    }
    setSelectedIds([]);
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'pharmasmart-tenants.csv',
      ['ID', 'Name', 'Owner', 'Email', 'Plan', 'Branches', 'Users', 'MRR', 'Status'],
      filtered.map((t) => [
        t.id,
        t.name,
        t.owner,
        t.email,
        t.plan,
        t.branches,
        t.users,
        t.mrr,
        t.status,
      ])
    );
    onToast(`Exported ${filtered.length} tenants to CSV`);
  };

  const handleAddTenant = async (e) => {
    e.preventDefault();
    if (!newTenant.name.trim() || !newTenant.owner.trim() || !newTenant.email.trim()) {
      return;
    }
    try {
      const data = await superAdminApi.createPharmacy({
        name: newTenant.name.trim(),
        owner: newTenant.owner.trim(),
        email: newTenant.email.trim(),
        phone: newTenant.phone.trim() || '+1 (555) 234-5678',
        city: newTenant.city.trim() || 'New York, NY',
        plan: newTenant.plan,
        branches: Number(newTenant.branches) || 1,
        status: newTenant.status,
      });
      const created = normalizeTenant(data.data || data, tenants.length);
      created.branches = Number(newTenant.branches) || 1;
      created.users = created.branches * 5;
      created.mrr = PLAN_PRICES[newTenant.plan] || 199;
      created.status = newTenant.status;
      setTenants((prev) => [created, ...prev]);
      setAddOpen(false);
      setNewTenant({
        name: '',
        owner: '',
        email: '',
        phone: '',
        city: '',
        plan: 'Growth',
        branches: 1,
        status: 'Active',
      });
      onToast(`Added new pharmacy tenant: ${created.name}`);
    } catch (err) {
      onToast(err.message || 'Could not create tenant');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Tenant Management
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Onboard, monitor, and manage all pharmacy organizations on PharmaSmart.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
          >
            <DownloadIcon className="w-4 h-4 text-slate-500" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Add New Tenant
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Tenants"
          value={counts.total}
          subtitle="All registered pharmacies"
          icon={<TenantsIcon className="w-5 h-5" />}
          iconBg="bg-slate-100 text-slate-700"
          active={statusFilter === 'All'}
          onClick={() => {
            setStatusFilter('All');
            setPage(1);
          }}
        />
        <StatCard
          title="Active"
          value={counts.active}
          trend={`${Math.round((counts.active / Math.max(1, counts.total)) * 100)}%`}
          subtitle="Live & billing"
          icon={<CheckCircleIcon className="w-5 h-5" />}
          iconBg="bg-emerald-50 text-emerald-600"
          active={statusFilter === 'Active'}
          onClick={() => {
            setStatusFilter('Active');
            setPage(1);
          }}
        />
        <StatCard
          title="Pending"
          value={counts.pending}
          subtitle="Awaiting KYC approval"
          icon={<ClockIcon className="w-5 h-5" />}
          iconBg="bg-amber-50 text-amber-600"
          active={statusFilter === 'Pending'}
          onClick={() => {
            setStatusFilter('Pending');
            setPage(1);
          }}
        />
        <StatCard
          title="Suspended"
          value={counts.suspended}
          subtitle="Billing or policy hold"
          icon={<AlertCircleIcon className="w-5 h-5" />}
          iconBg="bg-rose-50 text-rose-600"
          active={statusFilter === 'Suspended'}
          onClick={() => {
            setStatusFilter('Suspended');
            setPage(1);
          }}
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              All Tenants
            </h3>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">
              {filtered.length}
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {['All', 'Active', 'Pending', 'Suspended'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 mr-1 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200">
                <span className="text-xs font-semibold text-teal-800">
                  {selectedIds.length} selected
                </span>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('Active')}
                  className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Activate
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('Suspended')}
                  className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                >
                  Suspend
                </button>
              </div>
            )}

            <div className="relative flex-1 sm:w-64">
              <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, owner, ID..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>

            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="All">All Plans</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Growth">Growth</option>
              <option value="Starter">Starter</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="pl-5 pr-2 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={
                      paginated.length > 0 &&
                      paginated.every((t) => selectedIds.includes(t.id))
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                </th>
                <th className="px-4 py-3.5 font-semibold">Tenant / Pharmacy</th>
                <th className="px-4 py-3.5 font-semibold">Owner & Contact</th>
                <th className="px-4 py-3.5 font-semibold">Plan</th>
                <th className="px-4 py-3.5 font-semibold">Branches / Users</th>
                <th className="px-4 py-3.5 font-semibold">MRR</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-500">
                    No tenants match your current filters.
                  </td>
                </tr>
              ) : (
                paginated.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="pl-5 pr-2 py-3.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(t.id)}
                        onChange={() => toggleSelectOne(t.id)}
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg ${t.color} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                        >
                          {t.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {t.name}
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            {t.id} · {t.city}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800">{t.owner}</div>
                      <div className="text-xs text-slate-500">{t.email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <PlanBadge plan={t.plan} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                      <span className="font-semibold">{t.branches}</span>{' '}
                      <span className="text-slate-400">branches</span> ·{' '}
                      <span className="font-semibold">{t.users}</span>{' '}
                      <span className="text-slate-400">users</span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 tabular-nums">
                      ${t.mrr}/mo
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewTenant(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                          <EyeIcon className="w-3.5 h-3.5" />
                          View
                        </button>
                        {t.status !== 'Active' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(t.id, 'Active')}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer"
                          >
                            Activate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(t.id, 'Suspended')}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                          >
                            Suspend
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteTenant(t.id)}
                          title="Delete tenant"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          itemLabel="tenants"
        />
      </div>

      <Modal
        isOpen={Boolean(viewTenant)}
        onClose={() => setViewTenant(null)}
        title={viewTenant?.name || 'Tenant Details'}
        subtitle={viewTenant ? `${viewTenant.id} · ${viewTenant.domain}` : ''}
      >
        {viewTenant && (
          <div className="space-y-5">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl ${viewTenant.color} text-white font-bold flex items-center justify-center`}
                >
                  {viewTenant.initials}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">
                    {viewTenant.owner}
                  </div>
                  <div className="text-xs text-slate-500">{viewTenant.email}</div>
                </div>
              </div>
              <StatusBadge status={viewTenant.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <div className="text-xs text-slate-500">Subscription Plan</div>
                <div className="mt-1">
                  <PlanBadge plan={viewTenant.plan} />
                </div>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <div className="text-xs text-slate-500">Monthly Billing</div>
                <div className="mt-1 font-bold text-slate-900">
                  ${viewTenant.mrr}/mo
                </div>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <div className="text-xs text-slate-500">Branches / Staff</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {viewTenant.branches} branches · {viewTenant.users} users
                </div>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <div className="text-xs text-slate-500">Rx This Month</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {viewTenant.prescriptionsMonth.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              {viewTenant.status !== 'Active' ? (
                <button
                  type="button"
                  onClick={() => handleStatusChange(viewTenant.id, 'Active')}
                  className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Approve & Activate
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStatusChange(viewTenant.id, 'Suspended')}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Suspend Tenant
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDeleteTenant(viewTenant.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                <TrashIcon className="w-4 h-4" />
                Delete Tenant
              </button>
              <button
                type="button"
                onClick={() => setViewTenant(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Onboard New Pharmacy Tenant"
        subtitle="Provision a new isolated pharmacy ERP workspace."
      >
        <form onSubmit={handleAddTenant} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pharmacy / Organization Name *
            </label>
            <input
              required
              type="text"
              value={newTenant.name}
              onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
              placeholder="e.g. CareWell Pharmacy Group"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Owner Name *
              </label>
              <input
                required
                type="text"
                value={newTenant.owner}
                onChange={(e) =>
                  setNewTenant({ ...newTenant, owner: e.target.value })
                }
                placeholder="Dr. Sarah Jenkins"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email *
              </label>
              <input
                required
                type="email"
                value={newTenant.email}
                onChange={(e) =>
                  setNewTenant({ ...newTenant, email: e.target.value })
                }
                placeholder="sarah@carewell.com"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                City, State
              </label>
              <input
                type="text"
                value={newTenant.city}
                onChange={(e) =>
                  setNewTenant({ ...newTenant, city: e.target.value })
                }
                placeholder="Dallas, TX"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Branches
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={newTenant.branches}
                onChange={(e) =>
                  setNewTenant({ ...newTenant, branches: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subscription Plan
              </label>
              <select
                value={newTenant.plan}
                onChange={(e) =>
                  setNewTenant({ ...newTenant, plan: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-500"
              >
                <option value="Starter">Starter ($79/mo)</option>
                <option value="Growth">Growth ($199/mo)</option>
                <option value="Enterprise">Enterprise ($499/mo)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Status
              </label>
              <select
                value={newTenant.status}
                onChange={(e) =>
                  setNewTenant({ ...newTenant, status: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-500"
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending KYC</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              Provision Tenant
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
