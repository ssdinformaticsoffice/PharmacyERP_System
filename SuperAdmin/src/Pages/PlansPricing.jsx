import React, { useState } from 'react';
import { Modal } from './SharedUI';
import { CheckIcon, EditIcon, PlusIcon, PlansIcon } from './Icons';
import { superAdminApi, normalizePlan } from '../services/api';

const PLAN_TYPES = [
  { key: 'free_trial', label: 'Free', name: 'Free Trial', durationDays: 14 },
  { key: 'monthly', label: 'Monthly', name: 'Monthly Plan', durationDays: 30 },
  { key: 'yearly', label: 'Yearly', name: 'Yearly Plan', durationDays: 365 },
];
const DEFAULT_PRICES = { free_trial: 0, monthly: 1999, yearly: 14999 };

const makePlanForm = (plan = null, key = 'free_trial') => {
  const planType = plan?.planType || (PLAN_TYPES.some((item) => item.key === plan?.key) ? plan.key : key);
  const type = PLAN_TYPES.find((item) => item.key === planType) || PLAN_TYPES[0];
  return {
    key: plan?.key || '',
    planType: type.key,
    name: plan?.planName || type.name,
    tagline: plan?.tagline || '',
    monthlyPrice: plan?.monthlyPrice ?? DEFAULT_PRICES[type.key],
    annualPrice: plan?.annualPrice ?? DEFAULT_PRICES[type.key],
    durationDays: plan?.durationDays ?? type.durationDays,
    branchesLimit: plan?.branchesLimit || '',
    usersLimit: plan?.usersLimit || '',
    storage: plan?.storage || '',
    featuresText: (plan?.features || []).join('\n'),
    popular: Boolean(plan?.popular),
    isActive: plan?.isActive ?? true,
    sortOrder: plan?.sortOrder ?? 0,
  };
};

const serializePlan = (form) => ({
  planType: form.planType,
  name: form.name.trim(),
  tagline: form.tagline.trim(),
  monthlyPrice: Number(form.monthlyPrice),
  annualPrice: Number(form.annualPrice),
  durationDays: Number(form.durationDays),
  branchesLimit: form.branchesLimit.trim(),
  usersLimit: form.usersLimit.trim(),
  storage: form.storage.trim(),
  features: form.featuresText.split('\n').map((feature) => feature.trim()).filter(Boolean),
  popular: form.popular,
  isActive: form.isActive,
  sortOrder: Number(form.sortOrder),
});

function PlanForm({ value, onChange, onCancel, availableTypes, onSubmit, submitLabel }) {
  const update = (patch) => onChange((previous) => ({ ...previous, ...patch }));
  const handleTypeChange = (key) => {
    const type = PLAN_TYPES.find((item) => item.key === key);
    if (type) {
      update({
        planType: key,
        name: type.name,
        durationDays: type.durationDays,
        monthlyPrice: type.key === 'free_trial' ? 0 : (Number(value.monthlyPrice) || DEFAULT_PRICES[type.key]),
        annualPrice: type.key === 'free_trial' ? 0 : (Number(value.annualPrice) || DEFAULT_PRICES[type.key]),
      });
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Type *</label>
          <select
            required
            value={value.planType}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          >
            {availableTypes.map((type) => (
              <option key={type.key} value={type.key}>{type.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Name *</label>
          <input
            required
            type="text"
            value={value.name}
            onChange={(e) => update({ name: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
        <input
          type="text"
          value={value.tagline}
          onChange={(e) => update({ tagline: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Price (INR)</label>
          <input
            required
            type="number"
            min="0"
            disabled={value.planType === 'free_trial'}
            value={value.monthlyPrice}
            onChange={(e) => update({ monthlyPrice: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Annual Price (INR)</label>
          <input
            required
            type="number"
            min="0"
            disabled={value.planType === 'free_trial'}
            value={value.annualPrice}
            onChange={(e) => update({ annualPrice: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (days)</label>
          <input
            required
            type="number"
            min="1"
            value={value.durationDays}
            onChange={(e) => update({ durationDays: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Branches Limit</label>
          <input
            type="text"
            value={value.branchesLimit}
            onChange={(e) => update({ branchesLimit: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Users Limit</label>
          <input
            type="text"
            value={value.usersLimit}
            onChange={(e) => update({ usersLimit: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Storage Quota</label>
        <input
          type="text"
          value={value.storage}
          onChange={(e) => update({ storage: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Features (one per line)</label>
        <textarea
          rows={4}
          value={value.featuresText}
          onChange={(e) => update({ featuresText: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <input type="checkbox" checked={value.popular} onChange={(e) => update({ popular: e.target.checked })} />
          Most popular
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <input type="checkbox" checked={value.isActive} onChange={(e) => update({ isActive: e.target.checked })} />
          Active
        </label>
      </div>
      <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export default function PlansPricing({ plans, setPlans, onToast }) {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [editingPlan, setEditingPlan] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newPlan, setNewPlan] = useState(() => makePlanForm());

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = serializePlan(editingPlan.form);
      const data = await superAdminApi.updatePlan(editingPlan.id, payload);
      const updated = normalizePlan(data.data || { ...payload, _id: editingPlan.id }, editingPlan.index);
      setPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? updated : p)));
      onToast(`Updated ${updated.planName || updated.name} plan configuration`);
      setEditingPlan(null);
    } catch (err) {
      onToast(err.message || 'Could not update plan');
    }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    try {
      const payload = serializePlan(newPlan);
      const data = await superAdminApi.createPlan(payload);
      const created = normalizePlan(data.data || data, plans.length);
      setPlans((prev) => [...prev, created]);
      setCreateOpen(false);
      onToast(`Created new subscription tier: ${created.planName || created.name}`);
    } catch (err) {
      onToast(err.message || 'Could not create plan');
    }
  };

  const handleDeletePlan = async (plan) => {
    const planName = plan.planName || plan.name;
    if (!window.confirm(`Delete the "${planName}" plan?`)) return;
    try {
      await superAdminApi.deletePlan(plan.id);
      setPlans((previous) => previous.filter((item) => item.id !== plan.id));
      onToast(`Deleted ${planName} plan`);
    } catch (err) {
      onToast(err.message || 'Could not delete plan');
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
            onClick={() => {
              setNewPlan(makePlanForm());
              setCreateOpen(true);
            }}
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
          const isYearlyPlan = plan.planType === 'yearly' || plan.durationDays >= 365;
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
                    {plan.planName || plan.name}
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
                  <span className="text-sm text-slate-500">{isYearlyPlan ? '/year' : '/month'}</span>
                </div>
                {billingCycle === 'annual' && !isYearlyPlan && (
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
                  onClick={() => setEditingPlan({
                    id: plan.id,
                    index: plans.findIndex((item) => item.id === plan.id),
                    key: plan.key,
                    form: makePlanForm(plan),
                  })}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-500 hover:bg-teal-50/40 cursor-pointer"
                >
                  <EditIcon className="w-4 h-4 text-teal-600" />
                  Edit Plan
                </button>
                <button
                  type="button"
                  title="Delete plan"
                  onClick={() => handleDeletePlan(plan)}
                  className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2.5 text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
                >
                  Delete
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
                <th className="px-6 py-3 font-semibold">Free</th>
                <th className="px-6 py-3 font-semibold">Monthly</th>
                <th className="px-6 py-3 font-semibold">Yearly</th>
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
        title={`Edit ${editingPlan?.form.name || ''} Plan`}
        subtitle="Changes apply to new subscriptions immediately."
      >
        {editingPlan && (
          <PlanForm
            value={editingPlan.form}
            onChange={(update) => setEditingPlan((previous) => previous
              ? { ...previous, form: typeof update === 'function' ? update(previous.form) : update }
              : previous)}
            onCancel={() => setEditingPlan(null)}
            availableTypes={PLAN_TYPES}
            onSubmit={handleSaveEdit}
            submitLabel="Save Plan"
          />
        )}
      </Modal>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Subscription Plan"
        subtitle="Add a new SaaS tier for pharmacy organizations."
      >
        <PlanForm
          value={newPlan}
          onChange={setNewPlan}
          onCancel={() => setCreateOpen(false)}
          availableTypes={PLAN_TYPES}
          onSubmit={handleCreatePlan}
          submitLabel="Create Plan"
        />
      </Modal>
    </div>
  );
}
