import React, { useState } from 'react';
import { Modal } from './SharedUI';
import { CheckIcon, EditIcon, PlusIcon, PlansIcon } from './Icons';
import { superAdminApi, normalizePlan } from '../services/api';

export default function PlansPricing({ plans, setPlans, onToast }) {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [editingPlan, setEditingPlan] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newPlan, setNewPlan] = useState({
    name: '',
    tagline: '',
    monthlyPrice: 299,
    branchesLimit: 'Up to 25 branches',
    usersLimit: 'Up to 120 staff users',
    storage: '500 GB cloud storage',
  });

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const monthlyPrice = Number(editingPlan.monthlyPrice);
      const data = await superAdminApi.updatePlan(editingPlan.id, {
        monthlyPrice,
        annualPrice: Math.round(monthlyPrice * 0.8),
        tagline: editingPlan.tagline,
        branchesLimit: editingPlan.branchesLimit,
        usersLimit: editingPlan.usersLimit,
        storage: editingPlan.storage,
      });
      const updated = normalizePlan(data.data || { ...editingPlan, monthlyPrice });
      setPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? updated : p)));
      onToast(`Updated ${editingPlan.name} plan configuration`);
      setEditingPlan(null);
    } catch (err) {
      onToast(err.message || 'Could not update plan');
    }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newPlan.name.trim()) return;
    const price = Number(newPlan.monthlyPrice) || 99;
    const key = { Starter: 'free_trial', Growth: 'monthly', Enterprise: 'yearly' }[newPlan.name.trim()] || `custom_${Date.now()}`;
    try {
      const data = await superAdminApi.createPlan({
        key,
        name: newPlan.name.trim(),
        tagline: newPlan.tagline.trim() || 'Custom pharmacy tier',
        monthlyPrice: price,
        annualPrice: Math.round(price * 0.8),
        branchesLimit: newPlan.branchesLimit,
        usersLimit: newPlan.usersLimit,
        storage: newPlan.storage,
        features: [
          'POS & e-Prescription Billing',
          'Multi-branch Inventory Sync',
          'Priority Support',
        ],
        isActive: true,
      });
      const created = normalizePlan(data.data || data, plans.length);
      setPlans((prev) => [...prev, created]);
      setCreateOpen(false);
      setNewPlan({
        name: '',
        tagline: '',
        monthlyPrice: 299,
        branchesLimit: 'Up to 25 branches',
        usersLimit: 'Up to 120 staff users',
        storage: '500 GB cloud storage',
      });
      onToast(`Created new subscription tier: ${created.name}`);
    } catch (err) {
      onToast(err.message || 'Could not create plan');
    }
  };

  const totalPlanMrr = plans.reduce(
    (sum, p) => sum + p.monthlyPrice * p.activeTenants,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Subscription Plans & Pricing
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure SaaS tiers, branch quotas, and monthly/annual pricing.
            Est. recurring total:{' '}
            <strong className="text-slate-900">
              ${totalPlanMrr.toLocaleString()}/mo
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-1">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                billingCycle === 'annual'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Create Plan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const price =
            billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
          return (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl border p-6 shadow-xs flex flex-col justify-between relative ${plan.accent}`}
            >
              {plan.popular && (
                <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-teal-600 text-white text-[11px] font-bold uppercase tracking-wide shadow-xs">
                  Most Popular
                </span>
              )}
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${plan.badge}`}
                  >
                    {plan.name}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {plan.activeTenants} active tenants
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{plan.tagline}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900 tabular-nums">
                    ${price}
                  </span>
                  <span className="text-sm text-slate-500">/month</span>
                </div>
                {billingCycle === 'annual' && (
                  <p className="text-xs text-teal-600 font-medium mt-1">
                    Billed ${(price * 12).toLocaleString()} annually
                  </p>
                )}

                <div className="mt-5 pt-5 border-t border-slate-100 space-y-2 text-xs text-slate-700 font-medium">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Branches</span>
                    <span>{plan.branchesLimit}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Staff Accounts</span>
                    <span>{plan.usersLimit}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Cloud Storage</span>
                    <span>{plan.storage}</span>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <span className="mt-0.5 p-0.5 rounded-full bg-teal-50 text-teal-600 shrink-0">
                        <CheckIcon className="w-3.5 h-3.5" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan({ ...plan })}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <EditIcon className="w-4 h-4 text-teal-600" />
                  Edit Plan
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <PlansIcon className="w-5 h-5 text-teal-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Tier Capability Comparison
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-3 font-semibold">Capability</th>
                <th className="px-6 py-3 font-semibold">Starter</th>
                <th className="px-6 py-3 font-semibold">Growth</th>
                <th className="px-6 py-3 font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {[
                ['POS & e-Rx Billing', 'Included', 'Included', 'Included'],
                ['Multi-Branch Stock Transfers', '—', 'Included', 'Included'],
                ['HL7 / FHIR Pharmacy API', '—', 'Read-only', 'Full Read/Write'],
                ['SSO / SAML Authentication', '—', '—', 'Included'],
                ['Dedicated DB & SLA', '99.5%', '99.9%', '99.99%'],
              ].map(([cap, s, g, e]) => (
                <tr key={cap} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3 font-medium text-slate-900">{cap}</td>
                  <td className="px-6 py-3 text-slate-600">{s}</td>
                  <td className="px-6 py-3 text-teal-700 font-medium">{g}</td>
                  <td className="px-6 py-3 text-indigo-700 font-semibold">{e}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(editingPlan)}
        onClose={() => setEditingPlan(null)}
        title={`Edit ${editingPlan?.name || ''} Plan`}
        subtitle="Changes apply to new subscriptions immediately."
      >
        {editingPlan && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Price (USD)
              </label>
              <input
                type="number"
                min={1}
                value={editingPlan.monthlyPrice}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, monthlyPrice: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branches Limit
              </label>
              <input
                type="text"
                value={editingPlan.branchesLimit}
                onChange={(e) =>
                  setEditingPlan({
                    ...editingPlan,
                    branchesLimit: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Users Limit
              </label>
              <input
                type="text"
                value={editingPlan.usersLimit}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, usersLimit: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
              >
                Save Plan
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Subscription Plan"
        subtitle="Add a new SaaS tier for pharmacy organizations."
      >
        <form onSubmit={handleCreatePlan} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Plan Name *
            </label>
            <input
              required
              type="text"
              value={newPlan.name}
              onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
              placeholder="e.g. Regional Chain"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={newPlan.tagline}
              onChange={(e) =>
                setNewPlan({ ...newPlan, tagline: e.target.value })
              }
              placeholder="Designed for 10-25 branch networks"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Price ($)
              </label>
              <input
                type="number"
                min={1}
                value={newPlan.monthlyPrice}
                onChange={(e) =>
                  setNewPlan({ ...newPlan, monthlyPrice: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Storage Quota
              </label>
              <input
                type="text"
                value={newPlan.storage}
                onChange={(e) =>
                  setNewPlan({ ...newPlan, storage: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              Create Plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
