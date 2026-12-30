"use client";

import { FormEvent, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import Icon from "@/components/Icon";
import type { InsightType, Meeting } from "@/lib/types";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

const sentimentTones = { positive: "green", neutral: "slate", negative: "red" } as const;

export default function MeetingsClient() {
  const { meetings, deals, addMeeting, deleteMeeting } = useDemoWorkspace();
  const [sentimentFilter, setSentimentFilter] = useState<"all" | Meeting["sentiment"]>("all");
  const [dealFilter, setDealFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    dealId: deals[0]?.id ?? "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    attendees: "",
    sentiment: "positive" as Meeting["sentiment"],
    summary: "",
    transcriptExcerpt: "",
    insightType: "objection" as InsightType,
    insightTheme: "",
    insightProductArea: "Integrations",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return meetings
      .filter((m) => (sentimentFilter === "all" ? true : m.sentiment === sentimentFilter))
      .filter((m) => (dealFilter === "all" ? true : m.dealId === dealFilter))
      .filter((m) => {
        if (!q) return true;
        const deal = deals.find((d) => d.id === m.dealId);
        return [m.title, m.summary, m.transcriptExcerpt, deal?.company ?? "", ...m.attendees]
          .some((field) => field.toLowerCase().includes(q));
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [deals, dealFilter, meetings, query, sentimentFilter]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim() || !form.summary.trim() || !form.dealId) return;
    addMeeting({
      dealId: form.dealId,
      title: form.title,
      date: form.date,
      attendees: form.attendees.split(","),
      sentiment: form.sentiment,
      summary: form.summary,
      transcriptExcerpt: form.transcriptExcerpt,
      insight: form.insightTheme.trim()
        ? {
            type: form.insightType,
            theme: form.insightTheme,
            detail: form.summary,
            productArea: form.insightProductArea,
          }
        : undefined,
    });
    setForm({
      ...form,
      title: "",
      attendees: "",
      summary: "",
      transcriptExcerpt: "",
      insightTheme: "",
    });
    setShowAdd(false);
  }

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={slideUp} initial="hidden" animate="visible" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search calls, transcripts, attendees..."
            className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <select value={dealFilter} onChange={(e) => setDealFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
            <option value="all">All deals</option>
            {deals.map((deal) => (
              <option key={deal.id} value={deal.id}>{deal.company}</option>
            ))}
          </select>
          <select value={sentimentFilter} onChange={(e) => setSentimentFilter(e.target.value as "all" | Meeting["sentiment"])} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
            <option value="all">All sentiments</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
        </div>
        <motion.button {...hoverScale} type="button" onClick={() => setShowAdd((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">
          <Icon name="plus" size={14} />
          Log meeting
        </motion.button>
      </motion.div>

      {showAdd && (
        <motion.div variants={slideUp} initial="hidden" animate="visible">
          <Card title="Log a call summary & extracted signal" subtitle="Any extracted voice-of-customer insight automatically feeds into the deal and Insights page">
            <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">Deal *</label>
                <select required value={form.dealId} onChange={(e) => setForm({ ...form, dealId: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                  {deals.map((deal) => (
                    <option key={deal.id} value={deal.id}>{deal.company} — {deal.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Meeting title *</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Security review call" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Sentiment</label>
                <select value={form.sentiment} onChange={(e) => setForm({ ...form, sentiment: e.target.value as Meeting["sentiment"] })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                  <option value="positive">positive</option>
                  <option value="neutral">neutral</option>
                  <option value="negative">negative</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600">Attendees (comma-separated)</label>
                <input value={form.attendees} onChange={(e) => setForm({ ...form, attendees: e.target.value })} placeholder="Priya Raman, Jordan Pike" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600">Summary *</label>
                <textarea required rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Key outcomes, commitments, blockers..." className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600">Transcript excerpt</label>
                <textarea rows={2} value={form.transcriptExcerpt} onChange={(e) => setForm({ ...form, transcriptExcerpt: e.target.value })} placeholder="Direct buyer quote..." className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div className="rounded-lg bg-slate-50 p-3 md:col-span-2">
                <p className="text-xs font-semibold text-slate-700">Optional: extract a voice-of-customer signal</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <select value={form.insightType} onChange={(e) => setForm({ ...form, insightType: e.target.value as InsightType })} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs">
                    <option value="objection">objection</option>
                    <option value="pain-point">pain-point</option>
                    <option value="feature-request">feature-request</option>
                    <option value="competitor">competitor</option>
                    <option value="buying-signal">buying-signal</option>
                    <option value="praise">praise</option>
                  </select>
                  <input value={form.insightTheme} onChange={(e) => setForm({ ...form, insightTheme: e.target.value })} placeholder="Signal theme (e.g. SSO requirement)" className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" />
                  <input value={form.insightProductArea} onChange={(e) => setForm({ ...form, insightProductArea: e.target.value })} placeholder="Product area" className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" />
                </div>
              </div>
              <div className="flex justify-end gap-2 md:col-span-2">
                <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700">Cancel</button>
                <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Save meeting</button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {filtered.length ? (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
          {filtered.map((meeting) => {
            const deal = deals.find((item) => item.id === meeting.dealId);
            return (
              <motion.div key={meeting.id} variants={hoverScale}>
                <Card
                  title={meeting.title}
                  subtitle={deal ? `${deal.company} · ${new Date(meeting.date).toLocaleDateString()}` : new Date(meeting.date).toLocaleDateString()}
                  action={
                    <button
                      type="button"
                      onClick={() => deleteMeeting(meeting.id)}
                      aria-label={`Delete ${meeting.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  }
                >
                  <div className="space-y-5">
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={sentimentTones[meeting.sentiment]}>{meeting.sentiment}</Badge>
                      {meeting.attendees.map((attendee) => (
                        <Badge key={attendee}>{attendee}</Badge>
                      ))}
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Summary</p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700">{meeting.summary}</p>
                    </div>
                    {meeting.transcriptExcerpt && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Transcript evidence</p>
                        <blockquote className="mt-2 border-l-2 border-brand-200 pl-3 text-sm italic text-slate-600">{meeting.transcriptExcerpt}</blockquote>
                      </div>
                    )}
                    {meeting.extractedInsights.length > 0 && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Extracted voice of customer</p>
                        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-2 space-y-2">
                          {meeting.extractedInsights.map((insight) => (
                            <motion.div key={insight.id} variants={listItem} initial="hidden" animate="visible" className="flex flex-wrap items-start gap-2 text-sm">
                              <Badge tone="brand">{insight.type}</Badge>
                              <span><strong>{insight.theme}</strong> · {insight.detail}</span>
                            </motion.div>
                          ))}
                        </motion.div>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <motion.div variants={slideUp} initial="hidden" animate="visible">
          <Card>
            <p className="py-6 text-center text-sm text-slate-600">No meetings match your filters.</p>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
