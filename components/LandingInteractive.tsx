"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Icon from "@/components/Icon";
import { MotionLink } from "@/components/MotionLink";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

const NAV_LINKS = [
  { href: "#platform", label: "Platform" },
  { href: "#how-it-helps", label: "How it helps" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "#founder", label: "Founder" },
];

export function LandingMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="md:hidden overflow-hidden"
    >
      <motion.button
        {...hoverScale}
        whileTap={{ scale: 0.95 }}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700"
      >
        <Icon name={open ? "close" : "menu"} size={19} />
      </motion.button>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-x-0 top-full border-b border-slate-200 bg-white px-5 py-4 shadow-lg"
        >
          <motion.nav variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <motion.a key={link.href} {...hoverScale} href={link.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                {link.label}
              </motion.a>
            ))}
            <div className="my-2 border-t border-slate-100" />
            <MotionLink {...hoverScale} href="/sign-in" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Live workspace
            </MotionLink>
            <MotionLink {...hoverScale} href="/overview" onClick={() => setOpen(false)} className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white">
              Explore the demo
              <Icon name="arrowRight" size={16} />
            </MotionLink>
          </motion.nav>
        </motion.div>
      )}
    </motion.div>
  );
}

const PLANS = [
  {
    name: "Starter",
    monthly: 49,
    annual: 39,
    description: "For a small team building a consistent revenue rhythm.",
    features: ["Core revenue workspace", "Deal risk and forecast scenarios", "Meeting and customer insight views"],
    featured: false,
  },
  {
    name: "Growth",
    monthly: 149,
    annual: 119,
    description: "For growing teams that need stronger deal and learning loops.",
    features: ["Everything in Starter", "Buying-committee coverage", "Voice-of-customer and win/loss insights"],
    featured: true,
  },
  {
    name: "Scale",
    monthly: null,
    annual: null,
    description: "For teams with custom rollout, support, or integration needs.",
    features: ["Growth capabilities", "Custom onboarding discussion", "Integration and security requirements review"],
    featured: false,
  },
];

function CheckMark() {
  return (
    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700" aria-hidden="true">
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m3 8 3.2 3.2L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function LandingPricing() {
  const [annual, setAnnual] = useState(true);

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible">
      <div className="mt-7 flex items-center justify-center gap-3">
        <span className={`text-xs font-medium ${!annual ? "text-slate-900" : "text-slate-500"}`}>Monthly</span>
        <motion.button
          {...hoverScale}
          whileTap={{ scale: 0.95 }}
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label="Toggle annual billing"
          onClick={() => setAnnual((prev) => !prev)}
          className={`relative h-7 w-12 rounded-full transition ${annual ? "bg-brand-600" : "bg-slate-300"}`}
        >
          <motion.span
            animate={{ x: annual ? 6 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${annual ? "left-6" : "left-1"}`} />
        </motion.button>
        <span className={`text-xs font-medium ${annual ? "text-slate-900" : "text-slate-500"}`}>
          Annual <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Save 20%</span>
        </span>
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-10 grid items-stretch gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const price = plan.monthly === null ? "Let’s talk" : `$${annual ? plan.annual : plan.monthly}`;
          const cadence = plan.monthly === null ? "" : annual ? "/ month, billed annually" : "/ month";
          return (
            <motion.div
              key={plan.name}
              variants={hoverScale}
              className={`relative flex flex-col rounded-2xl border p-6 sm:p-7 ${
                plan.featured ? "border-brand-500 bg-white shadow-xl shadow-brand-900/10 ring-1 ring-brand-500" : "border-slate-200 bg-white"
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Proposed popular plan
                </span>
              )}
              <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
              <p className="mt-2 min-h-10 text-xs leading-5 text-slate-600">{plan.description}</p>
              <p className="mt-5">
                <span className="text-4xl font-semibold tracking-tight text-slate-950">{price}</span>
                {cadence && <span className="ml-1.5 text-xs text-slate-500">{cadence}</span>}
              </p>
              <motion.a {...hoverScale} href={`mailto:ahmadmustafa.dev@gmail.com?subject=${encodeURIComponent(`Salesora ${plan.name} early access`)}`} className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                plan.featured ? "bg-brand-600 text-white hover:bg-brand-700" : "border border-slate-300 text-slate-800 hover:border-brand-300 hover:bg-brand-50"
              }`}>
                Ask about {plan.name} <Icon name="arrowRight" size={15} />
              </motion.a>
              <div className="my-6 border-t border-slate-200" />
              <p className="text-xs font-semibold text-slate-700">Proposed plan includes</p>
              <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="mt-4 space-y-3">
                {plan.features.map((feature) => (
                  <motion.li key={feature} variants={listItem} initial="hidden" animate="visible" className="flex gap-2.5 text-xs leading-5 text-slate-600">
                    <CheckMark /> <span>{feature}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

const FAQS = [
  {
    q: "Is the demo workspace interactive?",
    a: "Yes. You can add and review leads, convert them to deals, move deals across stages on the board, edit buying-committee members, log meetings with extracted signals, generate and edit outreach sequences, and search everything in Ask. Changes persist locally in your browser and can be reset anytime from Overview.",
  },
  {
    q: "Does Salesora include a real multi-tenant backend?",
    a: "Yes. The live workspace uses Supabase email magic-link authentication and PostgreSQL row-level security migrations covering workspaces, members, invitations, leads, deals, buying committees, meetings, product insights, sequences, steps, and subscription records. Connect your own Supabase project via .env.local to activate live sign-in.",
  },
  {
    q: "Are CRM sync, email sending, or card billing turned on?",
    a: "No. Third-party CRM connectors, outbound email sending, live call transcription, and Stripe checkout are intentionally disabled until you configure those providers and credentials for your deployment.",
  },
  {
    q: "How are deal risk scores calculated?",
    a: "Every risk score is computed transparently from deterministic factors you can inspect: aging deals without advancing, missing buying-committee roles, single-threaded relationships, missing next steps, recurring objections, and passed close dates.",
  },
];

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mx-auto mt-10 max-w-3xl divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {FAQS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <motion.div
            key={item.q}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            <motion.button
              {...hoverScale}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              <span>{item.q}</span>
              <Icon
                name="chevronDown"
                size={18}
                className={`shrink-0 text-slate-400 transition-transform duration-300 ease-out ${isOpen ? "rotate-180 text-brand-600" : ""}`}
              />
            </motion.button>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="px-6 pb-5 text-sm leading-6 text-slate-600"
              >
                {item.a}
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
}
