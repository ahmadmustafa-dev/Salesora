import type { Metadata } from "next";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeIn, slideDown, slideUp } from "@/lib/animations";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing use of the Salesora demo and early-access workspace.",
};

export default function TermsPage() {
  return (
    <motion.div variants={fadeIn} initial="hidden" animate="visible" className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <motion.header variants={slideDown} initial="hidden" animate="visible" className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-bold text-white">S</span>
            Salesora
          </Link>
          <Link href="/" className="text-xs font-medium text-brand-700 hover:text-brand-800">Back to home</Link>
        </div>
      </motion.header>
      <motion.main variants={slideUp} initial="hidden" animate="visible" className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Legal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Terms of Service</h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 29, 2026</p>

        <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-700 sm:p-8">
          <section>
            <h2 className="text-base font-semibold text-slate-900">1. Early-Access &amp; Demo Status</h2>
            <p className="mt-2">
              Salesora is provided as an interactive demo and self-configurable revenue intelligence workspace. Pricing displayed on the landing page represents proposed early-access plans and does not constitute a binding subscription offer until a live billing agreement is executed.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-slate-900">2. Acceptable Use</h2>
            <p className="mt-2">
              When running a live authenticated workspace, you are responsible for ensuring you have the right to store and process any customer, contact, or meeting records you upload, and for complying with applicable privacy, data-protection, and outreach laws.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-slate-900">3. No Guarantee of Revenue Outcomes</h2>
            <p className="mt-2">
              Risk scores, forecast scenarios, and customer-insight summaries are deterministic heuristics intended to assist human judgment. They do not constitute financial, legal, or guaranteed sales predictions.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-slate-900">4. Contact</h2>
            <p className="mt-2">
              Questions regarding these terms can be sent to{" "}
              <a href="mailto:ahmadmustafa.dev@gmail.com" className="font-medium text-brand-700 underline">ahmadmustafa.dev@gmail.com</a>.
            </p>
          </section>
        </div>
      </motion.main>
    </motion.div>
  );
}
