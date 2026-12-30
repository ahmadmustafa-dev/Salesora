"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MotionLink } from "@/components/MotionLink";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import Icon from "@/components/Icon";
import { formatCompactCurrency, formatCurrency, riskLabel, summarizeWorkspaceMetrics } from "@/lib/engine";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

export default function OverviewClient() {
  const { deals, meetings, leads, resetDemoData } = useDemoWorkspace();
  const metrics = summarizeWorkspaceMetrics(deals);
  const openSorted = [...metrics.open].sort((a, b) => b.risk.score - a.risk.score);
  const recentMeetings = [...meetings].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const barBase = Math.max(1, metrics.openPipeline);

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={slideUp} initial="hidden" animate="visible" className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-600">Revenue command center</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Overview</h1>
          <p className="mt-2 text-sm text-slate-600">A live, local-persisted view of every account, meeting, risk signal, and forecast scenario.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <motion.button {...hoverScale} type="button" onClick={resetDemoData} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            <Icon name="reset" size={15} />
            Reset demo data
          </motion.button>
          <MotionLink {...hoverScale} href="/pipeline" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            <Icon name="pipeline" size={15} />
            Manage pipeline
          </MotionLink>
          <MotionLink {...hoverScale} href="/discover" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700">
            <Icon name="plus" size={15} />
            Add / find accounts
          </MotionLink>
        </div>
      </motion.div>

      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Open pipeline",
            value: formatCompactCurrency(metrics.openPipeline),
            detail: `Across ${metrics.openDealCount} active deal${metrics.openDealCount === 1 ? "" : "s"}`,
          },
          {
            label: "Likely forecast",
            value: formatCompactCurrency(metrics.scenarios[1].amount),
            detail: "Stage & risk-adjusted",
          },
          {
            label: "At-risk deals",
            value: String(metrics.atRiskCount),
            detail: metrics.atRiskCount === 1 ? "Needs attention" : "Open deals scored ≥ 35",
          },
          {
            label: "Closed won",
            value: formatCompactCurrency(metrics.wonValue),
            detail: `${metrics.wonCount} won · ${metrics.lostCount} lost (${metrics.winRate}% win rate)`,
          },
        ].map((kpi) => (
          <motion.div key={kpi.label} variants={hoverScale} className="overflow-hidden">
            <Card className="overflow-hidden">
              <p className="text-sm text-slate-500">{kpi.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{kpi.value}</p>
              <p className="mt-1 text-xs text-slate-500">{kpi.detail}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={slideUp} initial="hidden" animate="visible" className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <Card
          title="Open deals prioritized by risk"
          subtitle="Click any deal to edit stage, committee coverage, or next steps"
          action={<Badge tone="brand">{openSorted.length} open</Badge>}
        >
          {openSorted.length ? (
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
              {openSorted.map((deal) => {
                const label = riskLabel(deal.risk.score);
                const topReason = deal.risk.factors[0]?.factor ?? "No material risks detected";
                return (
                  <MotionLink
                    key={deal.id}
                    variants={hoverScale}
                    href="/pipeline"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/30"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{deal.company}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {deal.name} · {formatCurrency(deal.value)} · {topReason}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge tone={deal.risk.score >= 65 ? "red" : deal.risk.score >= 35 ? "amber" : "green"}>{label.label}</Badge>
                      <p className="mt-1 text-xs text-slate-500">{deal.risk.score}/100 risk</p>
                    </div>
                  </MotionLink>
                );
              })}
            </motion.div>
          ) : (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No open deals yet. Convert a lead from Discover or create a deal in Pipeline.</p>
          )}
        </Card>

        <Card title="Forecast scenarios" subtitle="Three outcomes from your active pipeline">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-5">
            {metrics.scenarios.map((scenario) => (
              <motion.div key={scenario.name} variants={listItem} initial="hidden" animate="visible">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium capitalize text-slate-700">{scenario.name}</p>
                  <p className="font-semibold text-slate-900">{formatCompactCurrency(scenario.amount)}</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={
                      scenario.name === "likely"
                        ? "h-full rounded-full bg-brand-600 transition-all"
                        : scenario.name === "best"
                          ? "h-full rounded-full bg-emerald-500 transition-all"
                          : "h-full rounded-full bg-slate-300 transition-all"
                    }
                    style={{ width: `${Math.min(100, Math.round((scenario.amount / barBase) * 100))}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] leading-4 text-slate-500">{scenario.reasoning}</p>
              </motion.div>
            ))}
          </motion.div>
        </Card>
      </motion.div>

      <motion.div variants={slideUp} initial="hidden" animate="visible" className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Recent meeting context"
          subtitle={`${meetings.length} meeting${meetings.length === 1 ? "" : "s"} captured in workspace`}
          action={<Link href="/meetings" className="text-xs font-semibold text-brand-700 hover:text-brand-800">Open meetings</Link>}
        >
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
            {recentMeetings.map((meeting) => {
              const deal = deals.find((d) => d.id === meeting.dealId);
              return (
                <motion.div key={meeting.id} variants={listItem} initial="hidden" animate="visible" className="rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900">{meeting.title}</p>
                    <Badge tone={meeting.sentiment === "positive" ? "green" : meeting.sentiment === "negative" ? "red" : "slate"}>
                      {meeting.sentiment}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {deal?.company ?? "Account"} · {new Date(meeting.date).toLocaleDateString()}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{meeting.summary}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </Card>

        <Card
          title="Quick workspace pulse"
          subtitle="Jump straight to the next workflow"
          action={<Link href="/ask" className="text-xs font-semibold text-brand-700 hover:text-brand-800">Ask context</Link>}
        >
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-3 sm:grid-cols-2">
            {[
              { href: "/discover", title: "Target accounts", value: `${leads.length} leads`, note: `${leads.filter((l) => l.reviewed).length} reviewed` },
              { href: "/outreach", title: "Multi-channel drafts", value: "Sequences", note: "Build & edit cadences" },
              { href: "/insights", title: "Voice of customer", value: "Win / Loss", note: "Live from deal outcomes" },
              { href: "/workspace", title: "Live SaaS workspace", value: "Auth + RLS", note: "Connect Supabase project" },
            ].map((item) => (
              <MotionLink key={item.href} variants={hoverScale} href={item.href} className="group rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-brand-200 hover:bg-brand-50/40">
                <p className="text-xs font-medium text-slate-500">{item.title}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900 group-hover:text-brand-700">{item.value}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{item.note}</p>
              </MotionLink>
            ))}
          </motion.div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
