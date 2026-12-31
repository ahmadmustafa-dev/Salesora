"use client";

import Nav from "@/components/Nav";
import { SignOutButton } from "@/components/WorkspaceActions";
import { motion } from "framer-motion";
import { slideUp } from "@/lib/animations";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Nav mode="live" />
      <div className="min-w-0 flex-1">
        <header className="hidden h-[57px] items-center justify-between border-b border-slate-200 bg-white px-8 md:flex">
          <p className="text-sm font-medium text-slate-700">Live workspace</p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-xs text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Authenticated session
            </span>
            <span className="h-5 w-px bg-slate-200" />
            <span className="text-xs text-slate-500">PostgreSQL RLS</span>
            <span className="h-5 w-px bg-slate-200" />
            <SignOutButton />
          </div>
        </header>
        <motion.main variants={slideUp} initial="hidden" animate="visible" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </motion.main>
        <footer className="mx-auto max-w-7xl px-4 pb-6 text-center text-[11px] text-slate-400 sm:px-6 lg:px-8">
          Salesora live workspace · Tenant-isolated via PostgreSQL row-level security
        </footer>
      </div>
    </div>
  );
}
