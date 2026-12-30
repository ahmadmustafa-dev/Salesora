"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Card } from "@/components/Card";
import Icon from "@/components/Icon";
import { aggregateInsights, assessRisk, buildSequence, formatCompactCurrency, formatCurrency, riskLabel, summarizeWorkspaceMetrics, winLossPatterns } from "@/lib/engine";
import { searchEvidence } from "@/lib/ask";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import type { CommitteeRole, Deal, DealStage, Lead, Meeting, ProductInsight } from "@/lib/types";

type LeadRow = Database["public"]["Tables"]["leads"]["Row"];
type DealRow = Database["public"]["Tables"]["deals"]["Row"];
type CommitteeRow = Database["public"]["Tables"]["committee_members"]["Row"];
type MeetingRow = Database["public"]["Tables"]["meetings"]["Row"];
type InsightRow = Database["public"]["Tables"]["product_insights"]["Row"];
type SequenceRow = Database["public"]["Tables"]["sequences"]["Row"];
type StepRow = Database["public"]["Tables"]["sequence_steps"]["Row"];
type MemberRow = Database["public"]["Tables"]["workspace_members"]["Row"];
type InviteRow = Database["public"]["Tables"]["workspace_invitations"]["Row"];
type SubRow = Database["public"]["Tables"]["workspace_subscriptions"]["Row"];

type Tab = "overview" | "leads" | "pipeline" | "meetings" | "insights" | "outreach" | "ask" | "team";

const STAGES: DealStage[] = ["discovery", "qualification", "proposal", "negotiation", "closed-won", "closed-lost"];

interface Props {
  workspace: { id: string; name: string; created_at: string };
  currentUserId: string;
  currentUserEmail: string;
  initialLeads: LeadRow[];
  initialDeals: DealRow[];
  initialCommittee: CommitteeRow[];
  initialMeetings: MeetingRow[];
  initialInsights: InsightRow[];
  initialSequences: SequenceRow[];
  initialSteps: StepRow[];
  initialMembers: MemberRow[];
  initialInvites: InviteRow[];
  subscription: SubRow | null;
}

export default function LiveWorkspaceClient({
  workspace,
  currentUserId,
  currentUserEmail,
  initialLeads,
  initialDeals,
  initialCommittee,
  initialMeetings,
  initialInsights,
  initialSequences,
  initialSteps,
  initialMembers,
  initialInvites,
  subscription,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [leadForm, setLeadForm] = useState({ name: "", title: "", company: "", email: "", signalScore: "75" });
  const [dealForm, setDealForm] = useState({ name: "", company: "", value: "35000", stage: "discovery" as DealStage });
  const [meetingForm, setMeetingForm] = useState({ dealId: initialDeals[0]?.id ?? "", title: "", summary: "", sentiment: "positive" as Meeting["sentiment"] });
  const [seqForm, setSeqForm] = useState({ name: "", persona: "VP of Sales", valueProp: "turn call context into explainable deal health" });
  const [inviteForm, setInviteForm] = useState({ email: "", role: "member" as "admin" | "member" });
  const [askQuery, setAskQuery] = useState("");

  const myRole = initialMembers.find((m) => m.user_id === currentUserId)?.role ?? "member";
  const isAdmin = myRole === "owner" || myRole === "admin";

  const domainDeals = useMemo<Deal[]>(() => {
    return initialDeals.map((d) => {
      const steps = Array.isArray(d.next_steps) ? d.next_steps.filter((s): s is string => typeof s === "string") : [];
      const committee = initialCommittee
        .filter((c) => c.deal_id === d.id)
        .map((c) => ({
          id: c.id,
          name: c.name,
          title: c.title,
          role: c.role as CommitteeRole,
          engaged: c.engaged,
          sentiment: c.sentiment,
          lastContact: c.last_contact,
        }));
      const insights: ProductInsight[] = initialInsights
        .filter((i) => i.deal_id === d.id)
        .map((i) => ({
          id: i.id,
          type: i.type,
          theme: i.theme,
          detail: i.detail,
          frequency: i.frequency,
          productArea: i.product_area,
          firstSeen: i.first_seen,
          lastSeen: i.last_seen,
        }));
      return {
        id: d.id,
        name: d.name,
        company: d.company,
        value: Number(d.value) || 0,
        stage: d.stage,
        owner: d.owner_name,
        closeDate: d.close_date,
        updatedAt: d.updated_at,
        risk: { score: 0, confidence: 0, factors: [] },
        committee,
        insights,
        nextSteps: steps,
      };
    });
  }, [initialCommittee, initialDeals, initialInsights]);

  const domainLeads = useMemo<Lead[]>(() =>
    initialLeads.map((l) => ({
      id: l.id,
      name: l.name,
      title: l.title,
      company: l.company,
      industry: l.industry,
      location: l.location,
      employees: l.employees,
      revenue: l.revenue,
      email: l.email,
      signalScore: l.signal_score,
      enriched: l.enriched,
      reviewed: l.reviewed,
    })),
  [initialLeads]);

  const domainMeetings = useMemo<Meeting[]>(() =>
    initialMeetings.map((m) => ({
      id: m.id,
      dealId: m.deal_id ?? "",
      title: m.title,
      date: m.meeting_date,
      attendees: m.attendees,
      transcriptExcerpt: m.transcript_excerpt,
      summary: m.summary,
      sentiment: m.sentiment,
      extractedInsights: [],
    })),
  [initialMeetings]);

  const metrics = useMemo(() => summarizeWorkspaceMetrics(domainDeals), [domainDeals]);
  const insights = useMemo(() => aggregateInsights(domainDeals), [domainDeals]);
  const patterns = useMemo(() => winLossPatterns(domainDeals), [domainDeals]);
  const askResults = useMemo(
    () => (askQuery.trim() ? searchEvidence(askQuery, { deals: domainDeals, meetings: domainMeetings, leads: domainLeads }) : []),
    [askQuery, domainDeals, domainLeads, domainMeetings],
  );

  async function runDb(action: () => Promise<string>) {
    setBusy(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const msg = await action();
      setStatusMessage(msg);
      router.refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Database action failed.");
    } finally {
      setBusy(false);
    }
  }

  function handleAddLead(e: FormEvent) {
    e.preventDefault();
    void runDb(async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase not configured.");
      const { error } = await supabase.from("leads").insert({
        workspace_id: workspace.id,
        name: leadForm.name.trim(),
        title: leadForm.title.trim(),
        company: leadForm.company.trim(),
        email: leadForm.email.trim(),
        signal_score: Math.max(0, Math.min(100, Number(leadForm.signalScore) || 50)),
        created_by: currentUserId,
      });
      if (error) throw new Error(error.message);
      setLeadForm({ name: "", title: "", company: "", email: "", signalScore: "75" });
      return "Lead saved to workspace database.";
    });
  }

  function handleAddDeal(e: FormEvent) {
    e.preventDefault();
    void runDb(async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase not configured.");
      const { error } = await supabase.from("deals").insert({
        workspace_id: workspace.id,
        name: dealForm.name.trim(),
        company: dealForm.company.trim(),
        value: Math.max(0, Number(dealForm.value) || 0),
        stage: dealForm.stage,
        owner_name: currentUserEmail || "Owner",
        created_by: currentUserId,
      });
      if (error) throw new Error(error.message);
      setDealForm({ name: "", company: "", value: "35000", stage: "discovery" });
      return "Deal created in workspace database.";
    });
  }

  function handleAddMeeting(e: FormEvent) {
    e.preventDefault();
    void runDb(async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase not configured.");
      const { error } = await supabase.from("meetings").insert({
        workspace_id: workspace.id,
        deal_id: meetingForm.dealId || null,
        title: meetingForm.title.trim(),
        summary: meetingForm.summary.trim(),
        sentiment: meetingForm.sentiment,
        created_by: currentUserId,
      });
      if (error) throw new Error(error.message);
      setMeetingForm({ ...meetingForm, title: "", summary: "" });
      return "Meeting logged in workspace database.";
    });
  }

  function handleCreateSequence(e: FormEvent) {
    e.preventDefault();
    void runDb(async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase not configured.");
      const { data: seq, error } = await supabase
        .from("sequences")
        .insert({
          workspace_id: workspace.id,
          name: seqForm.name.trim() || `${seqForm.persona.trim()} Sequence`,
          target_persona: seqForm.persona.trim(),
          value_prop: seqForm.valueProp.trim(),
          created_by: currentUserId,
        })
        .select("id")
        .single();
      if (error || !seq) throw new Error(error?.message ?? "Failed to create sequence.");

      const steps = buildSequence(seqForm.persona, seqForm.valueProp);
      const { error: stepsError } = await supabase.from("sequence_steps").insert(
        steps.map((s, idx) => ({
          workspace_id: workspace.id,
          sequence_id: seq.id,
          step_order: idx + 1,
          channel: s.channel,
          day: s.day,
          subject: s.subject ?? null,
          body: s.body,
          status: "pending",
        })),
      );
      if (stepsError) throw new Error(stepsError.message);
      setSeqForm({ ...seqForm, name: "" });
      return "Sequence and steps saved to workspace database.";
    });
  }

  function handleInvite(e: FormEvent) {
    e.preventDefault();
    void runDb(async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase not configured.");
      const { error } = await supabase.from("workspace_invitations").insert({
        workspace_id: workspace.id,
        email: inviteForm.email.trim().toLowerCase(),
        role: inviteForm.role,
        invited_by: currentUserId,
      });
      if (error) throw new Error(error.message);
      setInviteForm({ email: "", role: "member" });
      return "Invitation recorded (email delivery requires SMTP/email provider configuration).";
    });
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "leads", label: `Leads (${initialLeads.length})` },
    { id: "pipeline", label: `Pipeline (${initialDeals.length})` },
    { id: "meetings", label: `Meetings (${initialMeetings.length})` },
    { id: "insights", label: "Insights" },
    { id: "outreach", label: `Outreach (${initialSequences.length})` },
    { id: "ask", label: "Ask" },
    { id: "team", label: "Team & Plan" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/workspace" className="hover:text-brand-700">Workspaces</Link>
            <span>/</span>
            <span className="font-medium text-brand-700">{myRole}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{workspace.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="green">Live PostgreSQL + RLS</Badge>
          <Badge tone="brand">Plan: {subscription?.plan ?? "free"}</Badge>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${
              tab === item.id ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {statusMessage && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">{statusMessage}</p>}
      {errorMessage && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">{errorMessage}</p>}

      {tab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card><p className="text-sm text-slate-500">Open pipeline</p><p className="mt-2 text-2xl font-semibold">{formatCompactCurrency(metrics.openPipeline)}</p><p className="mt-1 text-xs text-slate-500">{metrics.openDealCount} open deals</p></Card>
          <Card><p className="text-sm text-slate-500">Likely forecast</p><p className="mt-2 text-2xl font-semibold">{formatCompactCurrency(metrics.scenarios[1].amount)}</p><p className="mt-1 text-xs text-slate-500">Risk-adjusted</p></Card>
          <Card><p className="text-sm text-slate-500">At-risk deals</p><p className="mt-2 text-2xl font-semibold">{metrics.atRiskCount}</p><p className="mt-1 text-xs text-slate-500">Scored ≥ 35</p></Card>
          <Card><p className="text-sm text-slate-500">Closed won</p><p className="mt-2 text-2xl font-semibold">{formatCompactCurrency(metrics.wonValue)}</p><p className="mt-1 text-xs text-slate-500">{metrics.wonCount} won · {metrics.lostCount} lost</p></Card>
        </div>
      )}

      {tab === "leads" && (
        <Card title="Workspace leads" subtitle="Persisted in Supabase PostgreSQL">
          <form onSubmit={handleAddLead} className="mb-5 grid gap-2 sm:grid-cols-5">
            <input required placeholder="Name *" value={leadForm.name} onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input placeholder="Title" value={leadForm.title} onChange={(e) => setLeadForm({ ...leadForm, title: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input required placeholder="Company *" value={leadForm.company} onChange={(e) => setLeadForm({ ...leadForm, company: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input required type="email" placeholder="Email *" value={leadForm.email} onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <button disabled={busy} type="submit" className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white">Add lead</button>
          </form>
          {initialLeads.length ? (
            <div className="divide-y divide-slate-100">
              {initialLeads.map((lead) => (
                <div key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{lead.name} <span className="text-slate-500">· {lead.company}</span></p>
                    <p className="text-xs text-slate-500">{lead.title} · {lead.email} · Signal {lead.signal_score}/100</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runDb(async () => {
                        const supabase = createSupabaseBrowserClient();
                        if (!supabase) throw new Error("Supabase not configured.");
                        const { error } = await supabase.from("leads").update({ reviewed: !lead.reviewed }).eq("id", lead.id);
                        if (error) throw new Error(error.message);
                        return "Lead review status updated.";
                      })}
                      className="rounded border border-slate-200 px-2.5 py-1 text-xs"
                    >
                      {lead.reviewed ? "Reviewed" : "Mark reviewed"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runDb(async () => {
                        const supabase = createSupabaseBrowserClient();
                        if (!supabase) throw new Error("Supabase not configured.");
                        const { error } = await supabase.from("leads").delete().eq("id", lead.id);
                        if (error) throw new Error(error.message);
                        return "Lead removed.";
                      })}
                      aria-label={`Delete ${lead.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-500">No leads yet. Add your first target account above.</p>}
        </Card>
      )}

      {tab === "pipeline" && (
        <Card title="Workspace pipeline" subtitle="Real deals with live explainable risk scoring">
          <form onSubmit={handleAddDeal} className="mb-5 grid gap-2 sm:grid-cols-5">
            <input required placeholder="Deal name *" value={dealForm.name} onChange={(e) => setDealForm({ ...dealForm, name: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input required placeholder="Company *" value={dealForm.company} onChange={(e) => setDealForm({ ...dealForm, company: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input required type="number" min={0} placeholder="Value" value={dealForm.value} onChange={(e) => setDealForm({ ...dealForm, value: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <select value={dealForm.stage} onChange={(e) => setDealForm({ ...dealForm, stage: e.target.value as DealStage })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
              {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button disabled={busy} type="submit" className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white">Add deal</button>
          </form>
          {domainDeals.length ? (
            <div className="space-y-3">
              {domainDeals.map((deal) => {
                const risk = assessRisk(deal);
                const label = riskLabel(risk.score);
                return (
                  <div key={deal.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4">
                    <div>
                      <p className="font-medium text-slate-900">{deal.company} — {deal.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatCurrency(deal.value)} · Risk {risk.score}/100 ({label.label})</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={deal.stage}
                        disabled={busy}
                        onChange={(e) => void runDb(async () => {
                          const supabase = createSupabaseBrowserClient();
                          if (!supabase) throw new Error("Supabase not configured.");
                          const { error } = await supabase.from("deals").update({ stage: e.target.value as DealStage }).eq("id", deal.id);
                          if (error) throw new Error(error.message);
                          return "Deal stage updated.";
                        })}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void runDb(async () => {
                          const supabase = createSupabaseBrowserClient();
                          if (!supabase) throw new Error("Supabase not configured.");
                          const { error } = await supabase.from("deals").delete().eq("id", deal.id);
                          if (error) throw new Error(error.message);
                          return "Deal deleted.";
                        })}
                        aria-label={`Delete ${deal.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <p className="text-sm text-slate-500">No deals yet. Create your first opportunity above.</p>}
        </Card>
      )}

      {tab === "meetings" && (
        <Card title="Workspace meetings" subtitle="Log call summaries tied to your deals">
          <form onSubmit={handleAddMeeting} className="mb-5 grid gap-2 sm:grid-cols-4">
            <select value={meetingForm.dealId} onChange={(e) => setMeetingForm({ ...meetingForm, dealId: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
              <option value="">No linked deal</option>
              {initialDeals.map((d) => <option key={d.id} value={d.id}>{d.company}</option>)}
            </select>
            <input required placeholder="Meeting title *" value={meetingForm.title} onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <select value={meetingForm.sentiment} onChange={(e) => setMeetingForm({ ...meetingForm, sentiment: e.target.value as Meeting["sentiment"] })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
              <option value="positive">positive</option>
              <option value="neutral">neutral</option>
              <option value="negative">negative</option>
            </select>
            <button disabled={busy} type="submit" className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white">Log meeting</button>
            <input required placeholder="Call summary *" value={meetingForm.summary} onChange={(e) => setMeetingForm({ ...meetingForm, summary: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs sm:col-span-4" />
          </form>
          {initialMeetings.length ? (
            <div className="space-y-3">
              {initialMeetings.map((m) => (
                <div key={m.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-slate-900">{m.title}</p>
                    <Badge tone={m.sentiment === "positive" ? "green" : m.sentiment === "negative" ? "red" : "slate"}>{m.sentiment}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{m.summary}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-500">No meetings logged yet.</p>}
        </Card>
      )}

      {tab === "insights" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Voice of customer">{insights.length ? insights.map((i) => <div key={i.id} className="border-b border-slate-100 py-2 text-sm"><Badge tone="brand">{i.type}</Badge> <strong className="ml-2">{i.theme}</strong> ({i.frequency})</div>) : <p className="text-sm text-slate-500">No insights recorded yet.</p>}</Card>
          <Card title="Win/loss patterns">{patterns.length ? patterns.map((p) => <div key={`${p.direction}-${p.pattern}`} className="border-b border-slate-100 py-2 text-sm"><Badge>{p.direction}</Badge> <strong className="ml-2">{p.pattern}</strong><p className="mt-1 text-xs text-slate-500">{p.evidence}</p></div>) : <p className="text-sm text-slate-500">Close deals to generate win/loss patterns.</p>}</Card>
        </div>
      )}

      {tab === "outreach" && (
        <Card title="Saved outreach sequences" subtitle="Draft cadences stored in your workspace">
          <form onSubmit={handleCreateSequence} className="mb-5 grid gap-2 sm:grid-cols-4">
            <input placeholder="Sequence name" value={seqForm.name} onChange={(e) => setSeqForm({ ...seqForm, name: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input required placeholder="Persona *" value={seqForm.persona} onChange={(e) => setSeqForm({ ...seqForm, persona: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <input required placeholder="Value prop *" value={seqForm.valueProp} onChange={(e) => setSeqForm({ ...seqForm, valueProp: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
            <button disabled={busy} type="submit" className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white">Generate &amp; save</button>
          </form>
          {initialSequences.length ? (
            <div className="space-y-4">
              {initialSequences.map((seq) => (
                <div key={seq.id} className="rounded-lg border border-slate-200 p-4">
                  <p className="font-semibold text-slate-900">{seq.name}</p>
                  <p className="text-xs text-slate-500">{seq.target_persona}</p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600">
                    {initialSteps.filter((s) => s.sequence_id === seq.id).map((step) => (
                      <li key={step.id}>Day {step.day} · <strong>{step.channel}</strong> — {step.subject ?? step.body.slice(0, 70)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-500">No sequences saved yet.</p>}
        </Card>
      )}

      {tab === "ask" && (
        <Card title="Ask your live workspace" subtitle="Searches your persisted leads, deals, meetings, and signals">
          <input value={askQuery} onChange={(e) => setAskQuery(e.target.value)} placeholder="Search company, stage, blocker, or signal..." className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" />
          <div className="mt-4 space-y-2">
            {askResults.map((r) => (
              <div key={r.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                <Badge tone="brand">{r.type}</Badge> <strong className="ml-2">{r.title}</strong>
                <p className="mt-1 text-xs text-slate-500">{r.context}</p>
                <p className="mt-1 text-xs text-slate-700">{r.excerpt}</p>
              </div>
            ))}
            {askQuery.trim() && askResults.length === 0 && <p className="text-sm text-slate-500">No matching workspace records.</p>}
          </div>
        </Card>
      )}

      {tab === "team" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Workspace members & invitations" subtitle={`Your role: ${myRole}`}>
            <ul className="divide-y divide-slate-100 text-sm">
              {initialMembers.map((m) => (
                <li key={m.user_id} className="flex items-center justify-between py-2.5">
                  <span className="font-mono text-xs text-slate-600">{m.user_id === currentUserId ? `${currentUserEmail} (you)` : m.user_id}</span>
                  <Badge tone={m.role === "owner" ? "brand" : "slate"}>{m.role}</Badge>
                </li>
              ))}
            </ul>
            {isAdmin && (
              <form onSubmit={handleInvite} className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <input required type="email" placeholder="teammate@company.com" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                <select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as "admin" | "member" })} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs">
                  <option value="member">member</option>
                  <option value="admin">admin</option>
                </select>
                <button disabled={busy} type="submit" className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white">Invite</button>
              </form>
            )}
            {initialInvites.length > 0 && (
              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-700">Recorded invitations</p>
                {initialInvites.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-1.5">
                    <span>{inv.email} ({inv.role})</span>
                    <Badge tone="amber">{inv.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Subscription & billing" subtitle="Managed server-side via billing webhooks">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Current plan</span><span className="font-semibold capitalize">{subscription?.plan ?? "free"}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-medium capitalize">{subscription?.status ?? "inactive"}</span></div>
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                Automated checkout is intentionally disabled until Stripe keys and verified webhook endpoints are configured for production. Reach out to Ahmad Mustafa for early-access activation.
              </p>
              <a href="mailto:ahmadmustafa.dev@gmail.com?subject=Salesora%20Plan%20Activation" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">
                Request plan activation <Icon name="arrowRight" size={14} />
              </a>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
