"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import Icon from "@/components/Icon";
import { buildSequence } from "@/lib/engine";
import type { Channel, SequenceStep } from "@/lib/types";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

const channelTones = { email: "brand", linkedin: "green", phone: "amber", task: "slate" } as const;
const statusTones = { pending: "slate", sent: "brand", replied: "green", bounced: "red" } as const;

export default function SequenceDraft({ initialLeadId }: { initialLeadId?: string }) {
  const { leads, sequences, saveSequence, updateSequenceStep, addSequenceStep, removeSequenceStep, deleteSequence } = useDemoWorkspace();
  const [selectedId, setSelectedId] = useState<string>(sequences[0]?.id ?? "");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [showBuilder, setShowBuilder] = useState(Boolean(initialLeadId));

  const initialLead = leads.find((lead) => lead.id === initialLeadId);
  const [leadId, setLeadId] = useState(initialLead?.id ?? "");
  const [name, setName] = useState(initialLead ? `${initialLead.company} — ${initialLead.title}` : "");
  const [persona, setPersona] = useState(initialLead?.title ?? "VP of Sales");
  const [valueProp, setValueProp] = useState("replace manual CRM work with evidence-backed deal health");

  const [newStep, setNewStep] = useState<{ channel: Channel; day: string; subject: string; body: string }>({
    channel: "email",
    day: "15",
    subject: "",
    body: "",
  });

  useEffect(() => {
    if (!selectedId && sequences[0]?.id) {
      setSelectedId(sequences[0].id);
    } else if (selectedId && !sequences.some((s) => s.id === selectedId)) {
      setSelectedId(sequences[0]?.id ?? "");
    }
  }, [selectedId, sequences]);

  const activeSequence = sequences.find((s) => s.id === selectedId) ?? sequences[0] ?? null;

  function handleSelectLead(nextLeadId: string) {
    setLeadId(nextLeadId);
    const matched = leads.find((l) => l.id === nextLeadId);
    if (matched) {
      setPersona(matched.title);
      setName(`${matched.company} — ${matched.title}`);
    }
  }

  function handleGenerateSequence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const steps = buildSequence(persona, valueProp);
    const created = saveSequence({
      name: name.trim() || `${persona.trim() || "Revenue"} Sequence`,
      targetPersona: persona.trim() || "Revenue Leader",
      valueProp: valueProp.trim(),
      leadId: leadId || undefined,
      steps,
    });
    setSelectedId(created.id);
    setShowBuilder(false);
    setName("");
  }

  function handleAddStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeSequence || !newStep.body.trim()) return;
    addSequenceStep(activeSequence.id, {
      channel: newStep.channel,
      day: Math.max(1, Number(newStep.day) || 1),
      subject: newStep.subject.trim() || undefined,
      body: newStep.body.trim(),
      status: "pending",
    });
    setNewStep({ channel: "email", day: String((Number(newStep.day) || 1) + 3), subject: "", body: "" });
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2400);
    } catch {
      setCopyState("error");
    }
  }

  function copySequence() {
    if (!activeSequence) return;
    const text = activeSequence.steps
      .map((step, index) => {
        const subject = step.subject ? `\nSubject: ${step.subject}` : "";
        return `Step ${index + 1} · Day ${step.day} · ${step.channel.toUpperCase()}${subject}\n${step.body}`;
      })
      .join("\n\n");
    void copyText(text);
  }

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={slideUp} initial="hidden" animate="visible" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {sequences.map((seq) => (
            <motion.button
              key={seq.id}
              {...hoverScale}
              type="button"
              onClick={() => setSelectedId(seq.id)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${activeSequence?.id === seq.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"}`}
            >
              {seq.name} ({seq.steps.length})
            </motion.button>
          ))}
        </div>
        <motion.button {...hoverScale} type="button" onClick={() => setShowBuilder((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700">
          <Icon name="plus" size={14} />
          New sequence
        </motion.button>
      </motion.div>

      {showBuilder && (
        <motion.div variants={slideUp} initial="hidden" animate="visible">
          <Card title="Build a tailored sequence" subtitle="Generate a draft 5-step multi-channel cadence (nothing is sent)">
            <form onSubmit={handleGenerateSequence} className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600" htmlFor="seq-lead">Target lead (optional)</label>
                <select
                  id="seq-lead"
                  value={leadId}
                  onChange={(e) => handleSelectLead(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Custom persona</option>
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id}>{lead.name} · {lead.company} ({lead.title})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600" htmlFor="seq-name">Sequence name</label>
                <input
                  id="seq-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fintech RevOps Q1"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600" htmlFor="seq-persona">Target persona *</label>
                <input
                  id="seq-persona"
                  required
                  value={persona}
                  onChange={(e) => setPersona(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600" htmlFor="seq-prop">Core value proposition *</label>
                <input
                  id="seq-prop"
                  required
                  value={valueProp}
                  onChange={(e) => setValueProp(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 md:col-span-2">
                <button type="button" onClick={() => setShowBuilder(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">
                  Generate &amp; save draft
                </button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {activeSequence ? (
        <motion.div variants={slideUp} initial="hidden" animate="visible">
          <Card
            title={activeSequence.name}
            subtitle={`${activeSequence.targetPersona} · ${activeSequence.steps.length} steps · edit inline or track draft status (nothing is sent)`}
            action={
              <div className="flex items-center gap-2">
                <motion.button {...hoverScale} type="button" onClick={copySequence} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700">
                  <Icon name="copy" size={14} />
                  Copy all
                </motion.button>
                <motion.button {...hoverScale} type="button" onClick={() => deleteSequence(activeSequence.id)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600" aria-label="Delete sequence">
                  <Icon name="trash" size={14} />
                </motion.button>
              </div>
            }
          >
            {copyState !== "idle" && (
              <motion.p variants={slideUp} initial="hidden" animate="visible" role="status" className={`mb-4 rounded-lg px-3.5 py-3 text-xs ${copyState === "copied" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                {copyState === "copied" ? "Draft copied to clipboard. Review and personalize before sending." : "Clipboard access was unavailable. Select and copy text manually."}
              </motion.p>
            )}

            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
              {activeSequence.steps.map((step, index) => (
                <motion.div key={step.id} variants={hoverScale} className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:gap-4">
                  <div className="flex shrink-0 items-center justify-between sm:w-20 sm:flex-col sm:justify-start sm:text-center">
                    <div>
                      <p className="text-lg font-semibold text-slate-900">Day {step.day}</p>
                      <p className="text-xs text-slate-500">Step {index + 1}</p>
                    </div>
                    <select
                      aria-label={`Status for step ${index + 1}`}
                      value={step.status}
                      onChange={(e) => updateSequenceStep(activeSequence.id, step.id, { status: e.target.value as SequenceStep["status"] })}
                      className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      <option value="pending">pending</option>
                      <option value="sent">sent</option>
                      <option value="replied">replied</option>
                      <option value="bounced">bounced</option>
                    </select>
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={channelTones[step.channel]}>{step.channel}</Badge>
                        <Badge tone={statusTones[step.status]}>{step.status}</Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <motion.button {...hoverScale} type="button" onClick={() => void copyText(step.subject ? `${step.subject}\n\n${step.body}` : step.body)} className="rounded px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800">
                          Copy
                        </motion.button>
                        <motion.button {...hoverScale} type="button" onClick={() => removeSequenceStep(activeSequence.id, step.id)} aria-label={`Remove step ${index + 1}`} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
                          <Icon name="trash" size={14} />
                        </motion.button>
                      </div>
                    </div>
                    {step.channel === "email" && (
                      <input
                        aria-label={`Subject for step ${index + 1}`}
                        value={step.subject ?? ""}
                        onChange={(e) => updateSequenceStep(activeSequence.id, step.id, { subject: e.target.value })}
                        placeholder="Email subject line"
                        className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-800"
                      />
                    )}
                    <textarea
                      aria-label={`Message body for step ${index + 1}`}
                      rows={2}
                      value={step.body}
                      onChange={(e) => updateSequenceStep(activeSequence.id, step.id, { body: e.target.value })}
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm leading-relaxed text-slate-600"
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <motion.form variants={slideUp} initial="hidden" animate="visible" onSubmit={handleAddStep} className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-700">Add a step to this sequence</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-[120px_90px_1fr]">
                <select value={newStep.channel} onChange={(e) => setNewStep({ ...newStep, channel: e.target.value as Channel })} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs">
                  <option value="email">email</option>
                  <option value="linkedin">linkedin</option>
                  <option value="phone">phone</option>
                  <option value="task">task</option>
                </select>
                <input type="number" min={1} max={180} value={newStep.day} onChange={(e) => setNewStep({ ...newStep, day: e.target.value })} placeholder="Day" className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" />
                <input value={newStep.subject} onChange={(e) => setNewStep({ ...newStep, subject: e.target.value })} placeholder="Subject (optional for email)" className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" />
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input required value={newStep.body} onChange={(e) => setNewStep({ ...newStep, body: e.target.value })} placeholder="Step copy or call note..." className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                  Add step
                </button>
              </div>
            </motion.form>
          </Card>
        </motion.div>
      ) : (
        <motion.div variants={slideUp} initial="hidden" animate="visible">
          <Card>
            <p className="py-6 text-center text-sm text-slate-600">No saved sequences yet. Click <strong>New sequence</strong> to generate your first cadence.</p>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
