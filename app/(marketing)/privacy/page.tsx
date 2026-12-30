import type { Metadata } from "next";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeIn, slideUp, slideDown } from "@/lib/animations";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Salesora handles demo browser storage and authenticated workspace data.",
};

export default function PrivacyPage() {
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
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Privacy Policy</h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 29, 2026</p>

        <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-700 sm:p-8">
          <section>
            <h2 className="text-base font-semibold text-slate-900">1. Public Demo Workspace</h2>
            <p className="mt-2">
              The public demo routes (<code>/overview</code>, <code>/discover</code>, <code>/outreach</code>, <code>/meetings</code>, <code>/pipeline</code>, <code>/insights</code>, and <code>/ask</code>) operate entirely with sample data stored in your browser’s <code>localStorage</code>. Changes made in the demo are not transmitted to external servers, CRMs, email providers, or third-party AI APIs. You can clear them at any time using “Reset demo data” on the Overview page.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-slate-900">2. Authenticated Live Workspaces</h2>
            <p className="mt-2">
              When configured with a Supabase project, live workspace authentication uses email sign-in links via Supabase Auth. Workspace records (leads, deals, buying committees, meetings, insights, sequences, invitations, and membership) are stored in PostgreSQL and isolated per workspace using row-level security (RLS) policies.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-slate-900">3. No Unsolicited Messaging or Tracking</h2>
            <p className="mt-2">
              Salesora does not send outbound sales emails or messages from the demo or live workspace without an explicitly configured mail integration. No third-party advertising trackers are embedded in this application.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-slate-900">4. Contact</h2>
            <p className="mt-2">
              For privacy questions, data deletion requests, or early-access security reviews, contact Ahmad Mustafa at{" "}
              <a href="mailto:ahmadmustafa.dev@gmail.com" className="font-medium text-brand-700 underline">ahmadmustafa.dev@gmail.com</a>.
            </p>
          </section>
        </div>
      </motion.main>
    </motion.div>
  );
}
