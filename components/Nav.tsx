"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MotionLink } from "@/components/MotionLink";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";
import { hoverScale, hoverLift } from "@/lib/animations";

const demoLinks = [
  { href: "/overview", label: "Overview", icon: "overview" },
  { href: "/discover", label: "Discover", icon: "discover" },
  { href: "/outreach", label: "Outreach", icon: "outreach" },
  { href: "/meetings", label: "Meetings", icon: "meetings" },
  { href: "/pipeline", label: "Pipeline", icon: "pipeline" },
  { href: "/insights", label: "Insights", icon: "insights" },
  { href: "/ask", label: "Ask", icon: "ask" },
  { href: "/workspace", label: "Live workspace", icon: "workspace" },
] satisfies { href: string; label: string; icon: IconName }[];

function NavigationLinks({ path }: { path: string }) {
  return (
    <>
      {demoLinks.map((link) => {
        const active = path === link.href || (link.href !== "/overview" && path.startsWith(`${link.href}/`));
        return (
          <MotionLink
            key={link.href}
            {...hoverScale}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`group flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${active ? "bg-brand-50 font-semibold text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
          >
            <span className={`grid h-5 w-5 place-items-center ${active ? "text-brand-600" : "text-slate-400 group-hover:text-slate-600"}`}>
              <Icon name={link.icon} size={18} />
            </span>
            {link.label}
          </MotionLink>
        );
      })}
    </>
  );
}

export default function Nav({ mode = "demo" }: { mode?: "demo" | "live" }) {
  const path = usePathname();
  const isLive = mode === "live";

  return (
    <>
      <motion.aside
        {...hoverLift}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-5 md:flex"
      >
        <motion.div {...hoverScale} suppressHydrationWarning className="flex items-center gap-3 px-2">
          <Link href="/" className="flex items-center gap-3 px-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg font-bold text-white shadow-sm shadow-brand-600/20">S</span>
            <span>
              <span className="block text-base font-semibold tracking-tight text-slate-900">Salesora</span>
              <span className="block text-[11px] text-slate-500">{isLive ? "Live workspace" : "Demo workspace"}</span>
            </span>
          </Link>
        </motion.div>

        <div className="mt-9 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Workspace</div>
        <nav className="mt-2 flex flex-col gap-1">
          <NavigationLinks path={path} />
        </nav>

        <div className="mt-auto space-y-4">
          <motion.div {...hoverScale} className={`rounded-xl border p-3.5 ${isLive ? "border-emerald-200 bg-emerald-50/70" : "border-slate-200 bg-slate-50"}`}>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-500" : "bg-amber-400"}`} />
              <p className="text-xs font-semibold text-slate-700">{isLive ? "Live workspace" : "Demo workspace"}</p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {isLive
                ? "Connected to Supabase Auth and PostgreSQL row-level security."
                : "Interactive sample data saved in your browser. Connectors are not configured."}
            </p>
          </motion.div>
          <MotionLink {...hoverScale} href="/" className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <span>Salesora homepage</span>
            <Icon name="arrowRight" size={14} />
          </MotionLink>
        </div>
      </motion.aside>

      <motion.div
        {...hoverLift}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden"
      >
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 font-bold text-white">S</span>
            Salesora
          </Link>
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${isLive ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
            {isLive ? "Live" : "Demo"}
          </span>
        </div>
        <nav className="mt-3 flex gap-1 overflow-x-auto pb-0.5">
          <NavigationLinks path={path} />
        </nav>
      </motion.div>
    </>
  );
}
