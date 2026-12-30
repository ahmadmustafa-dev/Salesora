"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import Icon from "@/components/Icon";
import type { Lead } from "@/lib/types";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

type LeadFilter = "all" | "needs-review" | "reviewed" | "high-signal";
type LeadSort = "signal" | "company" | "name";

export default function LeadExplorer() {
  const router = useRouter();
  const { leads, addLead, toggleLeadReviewed, deleteLead, convertLeadToDeal } = useDemoWorkspace();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LeadFilter>("all");
  const [sortBy, setSortBy] = useState<LeadSort>("signal");
  const [notice, setNotice] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    title: "",
    company: "",
    industry: "B2B SaaS",
    location: "",
    employees: "120",
    revenue: "$20M",
    email: "",
    signalScore: "80",
  });

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matched = leads.filter((lead) => {
      const matchesQuery = !normalizedQuery || [
        lead.name,
        lead.title,
        lead.company,
        lead.industry,
        lead.location,
        lead.email,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
      const isReviewed = Boolean(lead.reviewed);
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "reviewed"
            ? isReviewed
            : filter === "high-signal"
              ? lead.signalScore >= 75
              : !isReviewed;
      return matchesQuery && matchesFilter;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === "company") return a.company.localeCompare(b.company);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return b.signalScore - a.signalScore;
    });
  }, [filter, leads, query, sortBy]);

  const highSignal = leads.filter((lead) => lead.signalScore >= 75).length;
  const reviewedCount = leads.filter((lead) => lead.reviewed).length;

  function handleAddLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.company.trim() || !form.email.trim()) return;
    const created = addLead({
      ...form,
      signalScore: Number(form.signalScore) || 70,
    });
    setNotice(`Added ${created.name} (${created.company}) to your demo workspace (saved locally).`);
    setForm({
      name: "",
      title: "",
      company: "",
      industry: "B2B SaaS",
      location: "",
      employees: "120",
      revenue: "$20M",
      email: "",
      signalScore: "80",
    });
    setShowAddForm(false);
  }

  function handleToggleReview(lead: Lead) {
    const willBeReviewed = !lead.reviewed;
    toggleLeadReviewed(lead.id);
    setNotice(`${lead.company} ${willBeReviewed ? "marked reviewed" : "moved back to needs review"}. Saved in this browser only.`);
  }

  function handleConvert(lead: Lead) {
    const deal = convertLeadToDeal(lead.id, 45000);
    if (deal) {
      setNotice(`Created pipeline deal "${deal.name}" ($45,000) in Discovery.`);
    }
  }

  function handleDelete(lead: Lead) {
    deleteLead(lead.id);
    setNotice(`Removed ${lead.name} (${lead.company}) from demo workspace.`);
  }

  const filters: { value: LeadFilter; label: string }[] = [
    { value: "all", label: "All leads" },
    { value: "high-signal", label: "High signal" },
    { value: "needs-review", label: "Needs review" },
    { value: "reviewed", label: "Reviewed" },
  ];

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Accounts in view", value: leads.length, hint: "Persisted locally" },
          { label: "High signal", value: highSignal, hint: "Score 75 or above" },
          { label: "Reviewed", value: reviewedCount, hint: `${leads.length - reviewedCount} awaiting review` },
        ].map((item) => (
          <motion.div key={item.label} variants={hoverScale}>
            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <div className="mt-2 flex items-end justify-between">
                <p className="text-2xl font-semibold tracking-tight text-slate-900">{item.value}</p>
                <p className="pb-1 text-[11px] text-slate-400">{item.hint}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={slideUp} initial="hidden" animate="visible">
        <Card
          title="Qualified leads"
          subtitle="Filter, add buyers, convert accounts into pipeline deals, or launch an outreach draft"
          action={
            <div className="flex items-center gap-2">
              <Badge tone="brand">{filtered.length} shown</Badge>
              <motion.button {...hoverScale} type="button" onClick={() => setShowAddForm((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700">
                <Icon name="plus" size={14} />
                Add lead
              </motion.button>
            </div>
          }
        >
          {showAddForm && (
            <motion.form variants={slideUp} initial="hidden" animate="visible" onSubmit={handleAddLead} className="mb-5 rounded-xl border border-brand-200 bg-brand-50/40 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">New prospect account</h3>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-500 hover:text-slate-800" aria-label="Close form">
                  <Icon name="close" size={16} />
                </button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input required placeholder="Buyer full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input required placeholder="Title (e.g. VP Sales) *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input required placeholder="Company *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input required type="email" placeholder="Work email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input placeholder="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input placeholder="Employees" value={form.employees} onChange={(e) => setForm({ ...form, employees: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <input placeholder="Est. revenue" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                  <span>Signal</span>
                  <input type="number" min={0} max={100} value={form.signalScore} onChange={(e) => setForm({ ...form, signalScore: e.target.value })} className="w-full text-sm text-slate-900 focus:ring-0" />
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddForm(false)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">
                  Save lead
                </button>
              </div>
            </motion.form>
          )}

          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <label className="relative block w-full sm:max-w-sm">
                <span className="sr-only">Search leads</span>
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Icon name="discover" size={18} />
                </span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search buyer, company, industry..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400"
                />
              </label>
              <select
                aria-label="Sort leads"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as LeadSort)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700"
              >
                <option value="signal">Sort: Signal score</option>
                <option value="company">Sort: Company A–Z</option>
                <option value="name">Sort: Buyer A–Z</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1" aria-label="Filter leads">
              {filters.map((item) => (
                <motion.button key={item.value} {...hoverScale} type="button" onClick={() => setFilter(item.value)} aria-pressed={filter === item.value} className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${filter === item.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                  {item.label}
                </motion.button>
              ))}
            </div>
          </div>

          {notice && (
            <motion.div variants={slideUp} initial="hidden" animate="visible" role="status" className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-brand-100 bg-brand-50 px-3.5 py-3 text-xs text-brand-800">
              <span className="flex flex-wrap items-center gap-2">
                {notice}
                {notice.includes("pipeline deal") && (
                  <Link href="/pipeline" className="font-semibold underline">View pipeline</Link>
                )}
              </span>
              <button type="button" className="shrink-0 text-brand-700" onClick={() => setNotice("")} aria-label="Dismiss message">
                <Icon name="close" size={16} />
              </button>
            </motion.div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[10px] uppercase tracking-[0.12em] text-slate-400">
                  <th scope="col" className="pb-3 pr-4 font-semibold">Buyer</th>
                  <th scope="col" className="pb-3 pr-4 font-semibold">Company</th>
                  <th scope="col" className="pb-3 pr-4 font-semibold">Company profile</th>
                  <th scope="col" className="pb-3 pr-4 font-semibold">Signal</th>
                  <th scope="col" className="pb-3 pr-4 font-semibold">Status</th>
                  <th scope="col" className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <motion.tbody variants={staggerContainer} initial="hidden" animate="visible" className="divide-y divide-slate-100">
                {filtered.map((lead) => {
                  const isReviewed = Boolean(lead.reviewed);
                  return (
                    <motion.tr key={lead.id} variants={listItem} initial="hidden" animate="visible" className="transition hover:bg-slate-50/80">
                      <td className="py-4 pr-4">
                        <p className="font-medium text-slate-800">{lead.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{lead.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{lead.email}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <p className="font-medium text-slate-700">{lead.company}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{lead.location}</p>
                      </td>
                      <td className="py-4 pr-4 text-slate-600">
                        {lead.industry}
                        <p className="mt-0.5 text-xs text-slate-500">{lead.employees} people · {lead.revenue} revenue</p>
                      </td>
                      <td className="py-4 pr-4">
                        <span className="font-semibold text-slate-800">{lead.signalScore}</span>
                        <span className="text-xs text-slate-400"> / 100</span>
                      </td>
                      <td className="py-4 pr-4">
                        {isReviewed
                          ? <Badge tone="green">Reviewed</Badge>
                          : lead.enriched
                            ? <Badge tone="brand">Sample profile</Badge>
                            : <Badge tone="amber">Needs review</Badge>}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <motion.button {...hoverScale} type="button" onClick={() => handleToggleReview(lead)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-200 hover:text-brand-700">
                            {isReviewed ? "Undo" : "Review"}
                          </motion.button>
                          <motion.button {...hoverScale} type="button" onClick={() => handleConvert(lead)} className="rounded-md border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-brand-100">
                            To deal
                          </motion.button>
                          <motion.button {...hoverScale} type="button" onClick={() => router.push(`/outreach?lead=${encodeURIComponent(lead.id)}`)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900">
                            Outreach
                          </motion.button>
                          <motion.button {...hoverScale} type="button" onClick={() => handleDelete(lead)} aria-label={`Delete ${lead.name}`} className="rounded-md border border-transparent p-1.5 text-slate-400 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600">
                            <Icon name="trash" size={14} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </motion.tbody>
            </table>
            {filtered.length === 0 && (
              <motion.div variants={slideUp} initial="hidden" animate="visible" className="py-10 text-center">
                <p className="text-sm font-medium text-slate-700">No leads match this view</p>
                <p className="mt-1 text-xs text-slate-500">Try another search or clear the filter.</p>
                <button type="button" onClick={() => { setQuery(""); setFilter("all"); }} className="mt-3 text-xs font-semibold text-brand-700 hover:text-brand-800">
                  Clear search and filters
                </button>
              </motion.div>
            )}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
