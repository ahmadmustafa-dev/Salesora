"use client";

import { FormEvent, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import Icon from "@/components/Icon";
import { assessRisk, formatCompactCurrency, formatCurrency, riskLabel } from "@/lib/engine";
import type { CommitteeRole, DealStage, InsightType } from "@/lib/types";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

const STAGES: { value: DealStage; label: string }[] = [
  { value: "discovery", label: "Discovery" },
  { value: "qualification", label: "Qualification" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "closed-won", label: "Closed won" },
  { value: "closed-lost", label: "Closed lost" },
];

const ROLES: { value: CommitteeRole; label: string }[] = [
  { value: "economic-buyer", label: "Economic buyer" },
  { value: "champion", label: "Champion" },
  { value: "technical-evaluator", label: "Tech evaluator" },
  { value: "end-user", label: "End user" },
  { value: "blocker", label: "Blocker" },
  { value: "unknown", label: "Unknown" },
];

export default function PipelineClient() {
  const {
    deals,
    addDeal,
    updateDeal,
    deleteDeal,
    addCommitteeMember,
    toggleCommitteeEngaged,
    updateCommitteeRole,
    removeCommitteeMember,
    addNextStep,
    removeNextStep,
    addDealInsight,
  } = useDemoWorkspace();

  const [view, setView] = useState<"cards" | "board">("cards");
  const [stageFilter, setStageFilter] = useState<"open" | "all" | DealStage>("open");
  const [showAdd, setShowAdd] = useState(false);
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);

  const [newDeal, setNewDeal] = useState({
    name: "",
    company: "",
    value: "50000",
    stage: "discovery" as DealStage,
    closeDate: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
  });

  const [stepDrafts, setStepDrafts] = useState<Record<string, string>>({});
  const [memberDraft, setMemberDraft] = useState({ name: "", title: "", role: "champion" as CommitteeRole, engaged: true });
  const [insightDraft, setInsightDraft] = useState({ type: "objection" as InsightType, theme: "", detail: "", productArea: "General" });

  const scored = useMemo(() => deals.map((deal) => ({ ...deal, risk: assessRisk(deal) })), [deals]);

  const filtered = useMemo(() => {
    if (stageFilter === "all") return scored;
    if (stageFilter === "open") return scored.filter((d) => !d.stage.startsWith("closed"));
    return scored.filter((d) => d.stage === stageFilter);
  }, [scored, stageFilter]);

  function handleAddDeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newDeal.name.trim() || !newDeal.company.trim()) return;
    const created = addDeal({
      name: newDeal.name,
      company: newDeal.company,
      value: Number(newDeal.value) || 0,
      stage: newDeal.stage,
      closeDate: newDeal.closeDate,
    });
    setNewDeal({
      name: "",
      company: "",
      value: "50000",
      stage: "discovery",
      closeDate: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
    });
    setShowAdd(false);
    setExpandedDealId(created.id);
  }

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={slideUp} initial="hidden" animate="visible" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <motion.div {...hoverScale} className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setView("cards")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${view === "cards" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
            >
              <Icon name="list" size={14} /> Cards
            </button>
            <button
              type="button"
              onClick={() => setView("board")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${view === "board" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
            >
              <Icon name="kanban" size={14} /> Stage board
            </button>
          </motion.div>
          {view === "cards" && (
            <select
              aria-label="Filter deals by stage"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as "open" | "all" | DealStage)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
            >
              <option value="open">Open deals</option>
              <option value="all">All deals (incl. closed)</option>
              {STAGES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          )}
        </div>

        <motion.button {...hoverScale} type="button" onClick={() => setShowAdd((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">
          <Icon name="plus" size={14} />
          Add deal
        </motion.button>
      </motion.div>

      {showAdd && (
        <motion.div variants={slideUp} initial="hidden" animate="visible">
          <Card title="Create a new deal" subtitle="Risk score updates automatically from stage, committee coverage, next steps, and objections">
            <form onSubmit={handleAddDeal} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input required placeholder="Deal name *" value={newDeal.name} onChange={(e) => setNewDeal({ ...newDeal, name: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Company *" value={newDeal.company} onChange={(e) => setNewDeal({ ...newDeal, company: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <input required type="number" min={0} step={500} placeholder="Value ($)" value={newDeal.value} onChange={(e) => setNewDeal({ ...newDeal, value: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <select value={newDeal.stage} onChange={(e) => setNewDeal({ ...newDeal, stage: e.target.value as DealStage })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                {STAGES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <input type="date" value={newDeal.closeDate} onChange={(e) => setNewDeal({ ...newDeal, closeDate: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-5">
                <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Cancel</button>
                <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Create deal</button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {view === "board" ? (
        <motion.div variants={slideUp} initial="hidden" animate="visible" className="overflow-x-auto pb-2">
          <div className="grid min-w-[1100px] grid-cols-6 gap-3">
            {STAGES.map((stage) => {
              const stageDeals = scored.filter((d) => d.stage === stage.value);
              const total = stageDeals.reduce((sum, d) => sum + d.value, 0);
              return (
                <motion.div key={stage.value} variants={hoverScale} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between gap-2 pb-3">
                    <h2 className="text-xs font-semibold text-slate-800">{stage.label}</h2>
                    <span className="text-[11px] font-medium text-slate-500">{stageDeals.length} · {formatCompactCurrency(total)}</span>
                  </div>
                  <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-2.5">
                    {stageDeals.map((deal) => {
                      const isClosed = deal.stage.startsWith("closed");
                      return (
                        <motion.div key={deal.id} variants={hoverScale} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                          <p className="text-xs font-semibold text-slate-900">{deal.company}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{deal.name}</p>
                          <p className="mt-2 text-sm font-semibold text-slate-900">{formatCurrency(deal.value)}</p>
                          {!isClosed && (
                            <p className="mt-1 text-[11px] text-slate-500">Risk {deal.risk.score}/100 · {deal.committee.filter((m) => m.engaged).length} engaged</p>
                          )}
                          <select
                            aria-label={`Move ${deal.company} stage`}
                            value={deal.stage}
                            onChange={(e) => updateDeal(deal.id, { stage: e.target.value as DealStage })}
                            className="mt-2.5 w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                          >
                            {STAGES.map((s) => (
                              <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                          </select>
                        </motion.div>
                      );
                    })}
                    {stageDeals.length === 0 && (
                      <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-[11px] text-slate-400">Empty</p>
                    )}
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-4 lg:grid-cols-2">
          {filtered.map((deal) => {
            const isClosed = deal.stage.startsWith("closed");
            const label = isClosed
              ? { label: deal.stage === "closed-won" ? "Won" : "Lost", color: "" }
              : riskLabel(deal.risk.score);
            const isExpanded = expandedDealId === deal.id;

            return (
              <motion.div key={deal.id} variants={hoverScale}>
                <Card
                  title={deal.company}
                  subtitle={`${deal.name} · ${formatCurrency(deal.value)} · Close ${deal.closeDate}`}
                  action={
                    <div className="flex items-center gap-2">
                      <Badge tone={deal.stage === "closed-won" ? "green" : deal.stage === "closed-lost" ? "slate" : deal.risk.score >= 65 ? "red" : deal.risk.score >= 35 ? "amber" : "green"}>
                        {label.label}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => deleteDeal(deal.id)}
                        aria-label={`Delete ${deal.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  }
                >
                  <div className="space-y-4">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="text-xs text-slate-500">
                        Stage
                        <select
                          value={deal.stage}
                          onChange={(e) => updateDeal(deal.id, { stage: e.target.value as DealStage })}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-800"
                        >
                          {STAGES.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs text-slate-500">
                        Deal value (USD)
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={deal.value}
                          onChange={(e) => updateDeal(deal.id, { value: Math.max(0, Number(e.target.value) || 0) })}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-800"
                        />
                      </label>
                    </div>

                    {!isClosed && (
                      <>
                        <div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">Risk score (confidence {Math.round(deal.risk.confidence * 100)}%)</span>
                            <span className="font-semibold text-slate-900">{deal.risk.score}/100</span>
                          </div>
                          <div className="mt-2 h-2 rounded-full bg-slate-100">
                            <div
                              className={deal.risk.score >= 65 ? "h-full rounded-full bg-red-500 transition-all" : deal.risk.score >= 35 ? "h-full rounded-full bg-amber-500 transition-all" : "h-full rounded-full bg-emerald-500 transition-all"}
                              style={{ width: `${deal.risk.score}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Why it is at risk</p>
                          {deal.risk.factors.length ? (
                            <ul className="mt-2 space-y-2">
                              {deal.risk.factors.map((factor) => (
                                <li key={factor.factor} className="rounded-lg bg-slate-50 p-3">
                                  <p className="text-sm font-medium text-slate-900">{factor.factor} <span className="text-slate-500">+{factor.weight}</span></p>
                                  <p className="mt-1 text-xs text-slate-500">{factor.evidence}</p>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-sm text-emerald-700">No material risk factors detected.</p>
                          )}
                        </div>
                      </>
                    )}

                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Buying committee ({deal.committee.length})</p>
                      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-2 space-y-2">
                        {deal.committee.map((member) => (
                          <motion.div key={member.id} variants={hoverScale} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-medium text-slate-800">{member.name}</p>
                              <p className="text-[11px] text-slate-500">{member.title}</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <select
                                aria-label={`Role for ${member.name}`}
                                value={member.role}
                                onChange={(e) => updateCommitteeRole(deal.id, member.id, e.target.value as CommitteeRole)}
                                className="rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                              >
                                {ROLES.map((r) => (
                                  <option key={r.value} value={r.value}>{r.label}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => toggleCommitteeEngaged(deal.id, member.id)}
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${member.engaged ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}
                              >
                                {member.engaged ? "engaged" : "not engaged"}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeCommitteeMember(deal.id, member.id)}
                                aria-label={`Remove ${member.name}`}
                                className="rounded p-1 text-slate-400 hover:text-red-600"
                              >
                                <Icon name="close" size={12} />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Next steps</p>
                      {deal.nextSteps.length ? (
                        <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="mt-2 space-y-1.5">
                          {deal.nextSteps.map((step, index) => (
                            <motion.li key={`${step}-${index}`} variants={listItem} initial="hidden" animate="visible" className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-3 py-1.5 text-sm text-slate-700">
                              <span>• {step}</span>
                              <button type="button" onClick={() => removeNextStep(deal.id, index)} className="text-[11px] font-medium text-emerald-700 hover:underline">
                                Done
                              </button>
                            </motion.li>
                          ))}
                        </motion.ul>
                      ) : (
                        <p className="mt-2 text-sm text-red-600">No next step defined.</p>
                      )}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = stepDrafts[deal.id] ?? "";
                          if (!val.trim()) return;
                          addNextStep(deal.id, val);
                          setStepDrafts((prev) => ({ ...prev, [deal.id]: "" }));
                        }}
                        className="mt-2 flex gap-2"
                      >
                        <input
                          value={stepDrafts[deal.id] ?? ""}
                          onChange={(e) => setStepDrafts((prev) => ({ ...prev, [deal.id]: e.target.value }))}
                          placeholder="Add next step..."
                          className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <button type="submit" className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                          Add
                        </button>
                      </form>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedDealId(isExpanded ? null : deal.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                    >
                      <Icon name="plus" size={13} />
                      {isExpanded ? "Hide stakeholder & signal forms" : "Add stakeholder or customer signal"}
                    </button>

                    {isExpanded && (
                      <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!memberDraft.name.trim()) return;
                            addCommitteeMember(deal.id, {
                              name: memberDraft.name.trim(),
                              title: memberDraft.title.trim() || "Stakeholder",
                              role: memberDraft.role,
                              engaged: memberDraft.engaged,
                              sentiment: "neutral",
                            });
                            setMemberDraft({ name: "", title: "", role: "champion", engaged: true });
                          }}
                          className="space-y-2"
                        >
                          <p className="text-xs font-semibold text-slate-700">Add buying-committee member</p>
                          <div className="grid gap-2 sm:grid-cols-3">
                            <input required placeholder="Name" value={memberDraft.name} onChange={(e) => setMemberDraft({ ...memberDraft, name: e.target.value })} className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                            <input placeholder="Title" value={memberDraft.title} onChange={(e) => setMemberDraft({ ...memberDraft, title: e.target.value })} className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                            <select value={memberDraft.role} onChange={(e) => setMemberDraft({ ...memberDraft, role: e.target.value as CommitteeRole })} className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs">
                              {ROLES.map((r) => (
                                <option key={r.value} value={r.value}>{r.label}</option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-xs text-slate-600">
                              <input type="checkbox" checked={memberDraft.engaged} onChange={(e) => setMemberDraft({ ...memberDraft, engaged: e.target.checked })} />
                              Actively engaged
                            </label>
                            <button type="submit" className="rounded bg-slate-900 px-3 py-1 text-xs font-medium text-white">Add member</button>
                          </div>
                        </form>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!insightDraft.theme.trim()) return;
                            addDealInsight(deal.id, insightDraft);
                            setInsightDraft({ type: "objection", theme: "", detail: "", productArea: "General" });
                          }}
                          className="space-y-2 border-t border-slate-200 pt-3"
                        >
                          <p className="text-xs font-semibold text-slate-700">Log objection or customer signal</p>
                          <div className="grid gap-2 sm:grid-cols-3">
                            <select value={insightDraft.type} onChange={(e) => setInsightDraft({ ...insightDraft, type: e.target.value as InsightType })} className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs">
                              <option value="objection">objection</option>
                              <option value="pain-point">pain-point</option>
                              <option value="feature-request">feature-request</option>
                              <option value="competitor">competitor</option>
                              <option value="buying-signal">buying-signal</option>
                              <option value="praise">praise</option>
                            </select>
                            <input required placeholder="Theme" value={insightDraft.theme} onChange={(e) => setInsightDraft({ ...insightDraft, theme: e.target.value })} className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                            <input placeholder="Product area" value={insightDraft.productArea} onChange={(e) => setInsightDraft({ ...insightDraft, productArea: e.target.value })} className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                          </div>
                          <div className="flex gap-2">
                            <input placeholder="Detail / quote" value={insightDraft.detail} onChange={(e) => setInsightDraft({ ...insightDraft, detail: e.target.value })} className="flex-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                            <button type="submit" className="rounded bg-slate-900 px-3 py-1 text-xs font-medium text-white">Log signal</button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
    </motion.div>
        )
      }
  </motion.div>
  );
}
