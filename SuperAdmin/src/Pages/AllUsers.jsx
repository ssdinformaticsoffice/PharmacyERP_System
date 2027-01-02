import React, { useState, useMemo } from 'react';
import { StatCard, StatusBadge, Modal } from './SharedUI';
import {
  UsersIcon,
  ShieldIcon,
  CheckCircleIcon,
  ClockIcon,
  SearchIcon,
  PlusIcon,
} from './Icons';
import { getInitials } from './mockData';
import { superAdminApi, normalizeUser } from '../services/api';

export default function AllUsers({
  users,
  setUsers,
  tenants,
  globalSearch,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    role: 'Pharmacist',
    tenant: tenants[0]?.name || 'PharmaSmart HQ',
  });

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchSearch =
        !effectiveSearch ||
        u.name.toLowerCase().includes(effectiveSearch) ||
        u.email.toLowerCase().includes(effectiveSearch) ||
        u.tenant.toLowerCase().includes(effectiveSearch);
      return matchRole && matchStatus && matchSearch;
    });
  }, [users, roleFilter, statusFilter, effectiveSearch]);

  const handleToggleStatus = async (user) => {
    const next = user.status === 'Active' ? 'Suspended' : 'Active';
    try {
      await superAdminApi.updateUserStatus(user._id || user.id, next === 'Active');
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: next } : u))
      );
      onToast(`${user.name} is now ${next}`);
    } catch (err) {
      onToast(err.message || 'Could not update user status');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return;
    try {
      const data = await superAdminApi.inviteUser({
        name: inviteForm.name.trim(),
        email: inviteForm.email.trim(),
        role: inviteForm.role,
        tenant: inviteForm.tenant,
      });
      const created = normalizeUser(data.data || data, users.length);
      created.role = inviteForm.role;
      created.tenant = inviteForm.tenant;
      created.lastActive = 'Pending invite';
      created.status = 'Invited';
      setUsers((prev) => [created, ...prev]);
      setInviteOpen(false);
      setInviteForm({
        name: '',
        email: '',
        role: 'Pharmacist',
        tenant: tenants[0]?.name || 'PharmaSmart HQ',
      });
      onToast(`Invitation sent to ${created.email}`);
    } catch (err) {
      onToast(err.message || 'Could not send invitation');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            All Platform Users
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Directory of Super Admins, Tenant Owners, and Pharmacy Staff across all workspaces.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <PlusIcon className="w-4 h-4" />
          Invite User
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Directory Users"
          value={users.length}
          subtitle="Across all tenants"
          icon={<UsersIcon className="w-5 h-5" />}
          iconBg="bg-slate-100 text-slate-700"
        />
        <StatCard
          title="Active Accounts"
          value={users.filter((u) => u.status === 'Active').length}
          subtitle="Verified sessions"
          icon={<CheckCircleIcon className="w-5 h-5" />}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="2FA Protected"
          value={users.filter((u) => u.twoFactor).length}
          subtitle="Hardware / TOTP enabled"
          icon={<ShieldIcon className="w-5 h-5" />}
          iconBg="bg-teal-50 text-teal-600"
        />
        <StatCard
          title="Pending Invites"
          value={users.filter((u) => u.status === 'Invited').length}
          subtitle="Awaiting acceptance"
          icon={<ClockIcon className="w-5 h-5" />}
          iconBg="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search user, email, tenant..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="All">All Roles</option>
              <option value="Super Admin">Super Admin</option>
              <option value="Tenant Owner">Tenant Owner</option>
              <option value="Chief Pharmacist">Chief Pharmacist</option>
              <option value="Pharmacist">Pharmacist</option>
              <option value="Inventory Manager">Inventory Manager</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
          <span className="text-xs text-slate-500">
            Showing <strong className="text-slate-800">{filtered.length}</strong>{' '}
            users
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5 font-semibold">User</th>
                <th className="px-4 py-3.5 font-semibold">Role</th>
                <th className="px-4 py-3.5 font-semibold">Tenant / Workspace</th>
                <th className="px-4 py-3.5 font-semibold">2FA</th>
                <th className="px-4 py-3.5 font-semibold">Last Active</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-teal-600/10 text-teal-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(u.name, 'U')}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">
                          {u.name}
                        </div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 font-medium">
                    {u.tenant}
                  </td>
                  <td className="px-4 py-3.5">
                    {u.twoFactor ? (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        Enabled
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-400">
                        Off
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {u.lastActive}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        Details
                      </button>
                      {u.role !== 'Super Admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            u.status === 'Active'
                              ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {u.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name || 'User Profile'}
        subtitle={selectedUser ? `${selectedUser.id} · ${selectedUser.role}` : ''}
      >
        {selectedUser && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500">Email</div>
                <div className="font-medium text-slate-900 mt-0.5 break-all">
                  {selectedUser.email}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500">Workspace</div>
                <div className="font-medium text-slate-900 mt-0.5">
                  {selectedUser.tenant}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500">Last Activity</div>
                <div className="font-medium text-slate-900 mt-0.5">
                  {selectedUser.lastActive}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500">Status</div>
                <div className="mt-1">
                  <StatusBadge status={selectedUser.status} />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  onToast(`Password reset link sent to ${selectedUser.email}`);
                  setSelectedUser(null);
                }}
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
              >
                Send Password Reset
              </button>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Platform User"
        subtitle="Send an onboarding link to a pharmacy staff member or owner."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name *
            </label>
            <input
              required
              type="text"
              value={inviteForm.name}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, name: e.target.value })
              }
              placeholder="e.g. Dr. Kevin Patel"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={inviteForm.email}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, email: e.target.value })
              }
              placeholder="kevin@medcarerx.com"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Role
              </label>
              <select
                value={inviteForm.role}
                onChange={(e) =>
                  setInviteForm({ ...inviteForm, role: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-500"
              >
                <option value="Tenant Owner">Tenant Owner</option>
                <option value="Chief Pharmacist">Chief Pharmacist</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Inventory Manager">Inventory Manager</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assign Tenant
              </label>
              <select
                value={inviteForm.tenant}
                onChange={(e) =>
                  setInviteForm({ ...inviteForm, tenant: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-500"
              >
                <option value="PharmaSmart HQ">PharmaSmart HQ</option>
                {tenants.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              Send Invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
