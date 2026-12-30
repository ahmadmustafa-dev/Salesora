"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { slideUp } from "@/lib/animations";
import { DemoWorkspaceProvider } from "@/components/DemoWorkspaceProvider";
import Nav from "@/components/Nav";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <DemoWorkspaceProvider>
      <div className="min-h-screen md:flex">
        <Nav mode="demo" />
        <div className="min-w-0 flex-1">
          <header className="hidden h-[57px] items-center justify-between border-b border-slate-200 bg-white px-8 md:flex">
            <p className="text-sm font-medium text-slate-700">Revenue workspace</p>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> Demo data · saved locally
              </span>
              <span className="h-5 w-px bg-slate-200" />
              <Link href="/" className="text-xs font-medium text-brand-700 hover:text-brand-800">Back to landing page</Link>
            </div>
          </header>
          <motion.main variants={slideUp} initial="hidden" animate="visible" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </motion.main>
          <footer className="mx-auto max-w-7xl px-4 pb-6 text-center text-[11px] text-slate-400 sm:px-6 lg:px-8">
            Salesora interactive demo · Sample data saved locally in your browser · No messages sent and no external CRM connected
          </footer>
        </div>
      </div>
    </DemoWorkspaceProvider>
  );
}
