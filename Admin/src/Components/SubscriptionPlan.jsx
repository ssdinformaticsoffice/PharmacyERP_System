import React from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { motion } from 'motion/react'

const PLANS = [
  {
    name: 'Free Trial',
    subtitle: 'Try Pharmora risk-free',
    price: 'Free',
    period: '/14 days',
    cta: 'Start Free Trial',
    popular: false,
    features: ['Billing & Inventory', 'Basic Reports', 'Public Website Preview'],
  },
  {
    name: 'Monthly Plan',
    subtitle: 'Flexible month-to-month access',
    price: '₹999',
    period: '/month',
    cta: 'Choose Plan',
    popular: true,
    features: ['Full ERP & Smart POS', 'GST & Advanced Reports', 'Own Website & Priority Support'],
  },
  {
    name: 'Yearly Plan',
    subtitle: 'Best value — save ₹6,989/year',
    price: '₹4,999',
    period: '/year',
    cta: 'Choose Plan',
    badge: 'Save 58%',
    popular: false,
    features: ['All Monthly Features', 'Multi-User Access', 'Dedicated Support'],
  },
]

const SubscriptionPlan = ({ onSelectPlan }) => {
  return (
    <section id="pricing" className="scroll-mt-20 py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="text-center">
          <div className="section-eyebrow">Our Pricing Plans</div>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0f1f2e] sm:text-[2.15rem]">
            Simple &amp; Transparent Pricing
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3 md:gap-7">
          {PLANS.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className={`relative flex flex-col rounded-2xl bg-white p-7 transition-all duration-300 ${plan.popular
                ? 'popular-card-shadow border-2 border-[#0e8a52] md:-my-2 md:py-8'
                : 'soft-card-shadow border border-slate-200/80 hover:-translate-y-1 hover:border-[#9ed6bc]'
                }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#0e8e55] to-[#096d40] px-5 py-1 text-xs font-bold tracking-wide text-white shadow-md">
                  Most Popular
                </div>
              )}

              {plan.badge && !plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#e3f5ec] px-4 py-1 text-xs font-bold tracking-wide text-[#0b7a48] ring-1 ring-[#b6e4cd]">
                  {plan.badge}
                </div>
              )}

              <div className="text-center">
                <h3 className="text-xl font-bold text-[#0f1f2e]">{plan.name}</h3>
                <p className="mt-1 text-sm font-medium text-[#526575]">{plan.subtitle}</p>
              </div>

              <div className="my-5 flex items-baseline justify-center gap-1.5 border-b border-slate-100 pb-5">
                <span className="text-[2.65rem] font-extrabold leading-none tracking-tight text-[#075e38]">
                  {plan.price}
                </span>
                <span className="text-base font-medium text-[#526575]">{plan.period}</span>
              </div>

              <ul className="mx-auto mb-7 flex w-fit flex-1 flex-col gap-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-[15px] font-medium text-[#1e3141]">
                    <Check className="h-4.5 w-4.5 shrink-0 text-[#0c854e]" strokeWidth={2.75} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSelectPlan?.(plan)}
                className={`group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-3 text-[15px] font-bold transition-all duration-200 ${plan.popular
                  ? 'bg-gradient-to-r from-[#0d8b53] to-[#086b3f] text-white shadow-[0_10px_20px_-8px_rgba(8,107,63,0.65)] hover:from-[#109a5c] hover:to-[#097846]'
                  : 'border border-slate-200 bg-[#f1f4f6] text-[#0f2434] hover:border-[#0d8b53] hover:bg-[#edf9f3] hover:text-[#075e38]'
                  }`}
              >
                <span>{plan.cta || 'Choose Plan'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SubscriptionPlan
