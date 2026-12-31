"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import SignInForm from "@/components/SignInForm";
import { fadeIn, slideUp } from "@/lib/animations";

type SignInPageClientProps = {
  isConfigured: boolean;
  nextPath: string;
  errorMessage: string;
};

export default function SignInPageClient({
  isConfigured,
  nextPath,
  errorMessage,
}: SignInPageClientProps) {
  return (
    <motion.div variants={fadeIn} initial={false} animate="visible" className="mx-auto max-w-xl">
      <motion.section variants={slideUp} initial={false} animate="visible" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Live workspace</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Sign in to your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          The sample-data demo remains public. Sign in with email and password, a magic link, or Google. Your live workspace is protected by tenant-scoped database policies.
        </p>

        {errorMessage && (
          <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
            {errorMessage}
          </p>
        )}

        {isConfigured ? (
          <div className="mt-6">
            <SignInForm nextPath={nextPath} />
          </div>
        ) : (
          <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600" role="status">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable live sign-in.
          </p>
        )}

        <Link href="/" className="mt-6 inline-flex text-sm font-medium text-brand-700 hover:text-brand-800">
          Return to the public demo
        </Link>
      </motion.section>
    </motion.div>
  );
}
