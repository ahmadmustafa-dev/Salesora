"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createInitialWorkspaceSnapshot } from "@/lib/seed";
import type {
  CommitteeMember,
  CommitteeRole,
  Deal,
  DealStage,
  InsightType,
  Lead,
  Meeting,
  ProductInsight,
  Sequence,
  SequenceStep,
  WorkspaceSnapshot,
} from "@/lib/types";

const STORAGE_KEY = "salesora_demo_workspace_v1";

function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function isValidSnapshot(value: unknown): value is WorkspaceSnapshot {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.leads) &&
    Array.isArray(candidate.deals) &&
    Array.isArray(candidate.meetings) &&
    Array.isArray(candidate.sequences)
  );
}

interface NewLeadInput {
  name: string;
  title: string;
  company: string;
  industry: string;
  location: string;
  employees: string;
  revenue: string;
  email: string;
  signalScore: number;
}

interface NewDealInput {
  name: string;
  company: string;
  value: number;
  stage: DealStage;
  closeDate: string;
  owner?: string;
}

interface NewMeetingInput {
  dealId: string;
  title: string;
  date: string;
  attendees: string[];
  sentiment: Meeting["sentiment"];
  summary: string;
  transcriptExcerpt: string;
  insight?: {
    type: InsightType;
    theme: string;
    detail: string;
    productArea: string;
  };
}

interface DemoWorkspaceContextValue {
  leads: Lead[];
  deals: Deal[];
  meetings: Meeting[];
  sequences: Sequence[];
  hydrated: boolean;
  addLead: (input: NewLeadInput) => Lead;
  toggleLeadReviewed: (leadId: string) => void;
  deleteLead: (leadId: string) => void;
  convertLeadToDeal: (leadId: string, value?: number) => Deal | null;
  addDeal: (input: NewDealInput) => Deal;
  updateDeal: (dealId: string, patch: Partial<Pick<Deal, "name" | "company" | "value" | "stage" | "closeDate" | "owner">>) => void;
  deleteDeal: (dealId: string) => void;
  addCommitteeMember: (dealId: string, member: { name: string; title: string; role: CommitteeRole; engaged: boolean; sentiment: CommitteeMember["sentiment"] }) => void;
  toggleCommitteeEngaged: (dealId: string, memberId: string) => void;
  updateCommitteeRole: (dealId: string, memberId: string, role: CommitteeRole) => void;
  removeCommitteeMember: (dealId: string, memberId: string) => void;
  addNextStep: (dealId: string, step: string) => void;
  removeNextStep: (dealId: string, index: number) => void;
  addDealInsight: (dealId: string, input: { type: InsightType; theme: string; detail: string; productArea: string }) => void;
  addMeeting: (input: NewMeetingInput) => Meeting;
  deleteMeeting: (meetingId: string) => void;
  saveSequence: (sequence: Omit<Sequence, "id" | "createdAt">) => Sequence;
  updateSequenceStep: (sequenceId: string, stepId: string, patch: Partial<SequenceStep>) => void;
  addSequenceStep: (sequenceId: string, step: Omit<SequenceStep, "id">) => void;
  removeSequenceStep: (sequenceId: string, stepId: string) => void;
  deleteSequence: (sequenceId: string) => void;
  resetDemoData: () => void;
}

const DemoWorkspaceContext = createContext<DemoWorkspaceContextValue | null>(null);

export function DemoWorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceSnapshot>(() => createInitialWorkspaceSnapshot());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isValidSnapshot(parsed)) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore corrupt or blocked localStorage and stay on seed data.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/storage errors in private browsing.
    }
  }, [hydrated, state]);

  const addLead = useCallback((input: NewLeadInput): Lead => {
    const created: Lead = {
      id: newId("l"),
      name: input.name.trim(),
      title: input.title.trim(),
      company: input.company.trim(),
      industry: input.industry.trim() || "B2B SaaS",
      location: input.location.trim() || "Remote",
      employees: input.employees.trim() || "50",
      revenue: input.revenue.trim() || "$5M",
      email: input.email.trim(),
      signalScore: Math.max(0, Math.min(100, Math.round(input.signalScore))),
      enriched: true,
      reviewed: false,
    };
    setState((prev) => ({ ...prev, leads: [created, ...prev.leads] }));
    return created;
  }, []);

  const toggleLeadReviewed = useCallback((leadId: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) => (lead.id === leadId ? { ...lead, reviewed: !lead.reviewed } : lead)),
    }));
  }, []);

  const deleteLead = useCallback((leadId: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((lead) => lead.id !== leadId),
    }));
  }, []);

  const addDeal = useCallback((input: NewDealInput): Deal => {
    const created: Deal = {
      id: newId("d"),
      name: input.name.trim(),
      company: input.company.trim(),
      value: Math.max(0, Math.round(input.value)),
      stage: input.stage,
      owner: input.owner?.trim() || "You",
      closeDate: input.closeDate,
      updatedAt: new Date().toISOString(),
      risk: { score: 0, confidence: 0, factors: [] },
      committee: [],
      insights: [],
      nextSteps: [],
    };
    setState((prev) => ({ ...prev, deals: [created, ...prev.deals] }));
    return created;
  }, []);

  const convertLeadToDeal = useCallback((leadId: string, value = 45000): Deal | null => {
    const lead = state.leads.find((item) => item.id === leadId);
    if (!lead) return null;
    const created: Deal = {
      id: newId("d"),
      name: `${lead.company} - Initial Opportunity`,
      company: lead.company,
      value: Math.max(0, Math.round(value)),
      stage: "discovery",
      owner: "You",
      closeDate: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
      risk: { score: 0, confidence: 0, factors: [] },
      committee: [
        {
          id: newId("c"),
          name: lead.name,
          title: lead.title,
          role: "champion",
          engaged: true,
          sentiment: "neutral",
          lastContact: new Date().toISOString(),
        },
      ],
      insights: [],
      nextSteps: ["Schedule discovery call"],
    };
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((item) => (item.id === leadId ? { ...item, reviewed: true } : item)),
      deals: [created, ...prev.deals],
    }));
    return created;
  }, [state.leads]);

  const updateDeal = useCallback((
    dealId: string,
    patch: Partial<Pick<Deal, "name" | "company" | "value" | "stage" | "closeDate" | "owner">>,
  ) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId ? { ...deal, ...patch, updatedAt: new Date().toISOString() } : deal,
      ),
    }));
  }, []);

  const deleteDeal = useCallback((dealId: string) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.filter((deal) => deal.id !== dealId),
      meetings: prev.meetings.filter((meeting) => meeting.dealId !== dealId),
    }));
  }, []);

  const addCommitteeMember = useCallback((
    dealId: string,
    member: { name: string; title: string; role: CommitteeRole; engaged: boolean; sentiment: CommitteeMember["sentiment"] },
  ) => {
    const created: CommitteeMember = {
      id: newId("c"),
      ...member,
      lastContact: member.engaged ? new Date().toISOString() : null,
    };
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? { ...deal, updatedAt: new Date().toISOString(), committee: [...deal.committee, created] }
          : deal,
      ),
    }));
  }, []);

  const toggleCommitteeEngaged = useCallback((dealId: string, memberId: string) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? {
              ...deal,
              updatedAt: new Date().toISOString(),
              committee: deal.committee.map((m) =>
                m.id === memberId
                  ? { ...m, engaged: !m.engaged, lastContact: !m.engaged ? new Date().toISOString() : m.lastContact }
                  : m,
              ),
            }
          : deal,
      ),
    }));
  }, []);

  const updateCommitteeRole = useCallback((dealId: string, memberId: string, role: CommitteeRole) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? {
              ...deal,
              updatedAt: new Date().toISOString(),
              committee: deal.committee.map((m) => (m.id === memberId ? { ...m, role } : m)),
            }
          : deal,
      ),
    }));
  }, []);

  const removeCommitteeMember = useCallback((dealId: string, memberId: string) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? { ...deal, updatedAt: new Date().toISOString(), committee: deal.committee.filter((m) => m.id !== memberId) }
          : deal,
      ),
    }));
  }, []);

  const addNextStep = useCallback((dealId: string, step: string) => {
    const trimmed = step.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? { ...deal, updatedAt: new Date().toISOString(), nextSteps: [...deal.nextSteps, trimmed] }
          : deal,
      ),
    }));
  }, []);

  const removeNextStep = useCallback((dealId: string, index: number) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? { ...deal, updatedAt: new Date().toISOString(), nextSteps: deal.nextSteps.filter((_, i) => i !== index) }
          : deal,
      ),
    }));
  }, []);

  const addDealInsight = useCallback((
    dealId: string,
    input: { type: InsightType; theme: string; detail: string; productArea: string },
  ) => {
    const now = new Date().toISOString();
    const created: ProductInsight = {
      id: newId("i"),
      type: input.type,
      theme: input.theme.trim(),
      detail: input.detail.trim(),
      frequency: 1,
      productArea: input.productArea.trim() || "General",
      firstSeen: now,
      lastSeen: now,
    };
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((deal) =>
        deal.id === dealId
          ? { ...deal, updatedAt: now, insights: [created, ...deal.insights] }
          : deal,
      ),
    }));
  }, []);

  const addMeeting = useCallback((input: NewMeetingInput): Meeting => {
    const now = new Date().toISOString();
    const extractedInsights: ProductInsight[] = input.insight && input.insight.theme.trim()
      ? [{
          id: newId("i"),
          type: input.insight.type,
          theme: input.insight.theme.trim(),
          detail: input.insight.detail.trim() || input.summary.trim(),
          frequency: 1,
          productArea: input.insight.productArea.trim() || "General",
          firstSeen: now,
          lastSeen: now,
        }]
      : [];

    const created: Meeting = {
      id: newId("m"),
      dealId: input.dealId,
      title: input.title.trim(),
      date: input.date ? new Date(input.date).toISOString() : now,
      attendees: input.attendees.map((a) => a.trim()).filter(Boolean),
      sentiment: input.sentiment,
      summary: input.summary.trim(),
      transcriptExcerpt: input.transcriptExcerpt.trim(),
      extractedInsights,
    };

    setState((prev) => ({
      ...prev,
      meetings: [created, ...prev.meetings],
      deals: extractedInsights.length
        ? prev.deals.map((deal) =>
            deal.id === input.dealId
              ? { ...deal, updatedAt: now, insights: [...extractedInsights, ...deal.insights] }
              : deal,
          )
        : prev.deals,
    }));
    return created;
  }, []);

  const deleteMeeting = useCallback((meetingId: string) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.filter((meeting) => meeting.id !== meetingId),
    }));
  }, []);

  const saveSequence = useCallback((sequence: Omit<Sequence, "id" | "createdAt">): Sequence => {
    const created: Sequence = {
      ...sequence,
      id: newId("seq"),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, sequences: [created, ...prev.sequences] }));
    return created;
  }, []);

  const updateSequenceStep = useCallback((sequenceId: string, stepId: string, patch: Partial<SequenceStep>) => {
    setState((prev) => ({
      ...prev,
      sequences: prev.sequences.map((seq) =>
        seq.id === sequenceId
          ? { ...seq, steps: seq.steps.map((step) => (step.id === stepId ? { ...step, ...patch } : step)) }
          : seq,
      ),
    }));
  }, []);

  const addSequenceStep = useCallback((sequenceId: string, step: Omit<SequenceStep, "id">) => {
    const created: SequenceStep = { ...step, id: newId("s") };
    setState((prev) => ({
      ...prev,
      sequences: prev.sequences.map((seq) =>
        seq.id === sequenceId
          ? { ...seq, steps: [...seq.steps, created].sort((a, b) => a.day - b.day) }
          : seq,
      ),
    }));
  }, []);

  const removeSequenceStep = useCallback((sequenceId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      sequences: prev.sequences.map((seq) =>
        seq.id === sequenceId
          ? { ...seq, steps: seq.steps.filter((step) => step.id !== stepId) }
          : seq,
      ),
    }));
  }, []);

  const deleteSequence = useCallback((sequenceId: string) => {
    setState((prev) => ({
      ...prev,
      sequences: prev.sequences.filter((seq) => seq.id !== sequenceId),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialWorkspaceSnapshot();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const value = useMemo<DemoWorkspaceContextValue>(
    () => ({
      leads: state.leads,
      deals: state.deals,
      meetings: state.meetings,
      sequences: state.sequences,
      hydrated,
      addLead,
      toggleLeadReviewed,
      deleteLead,
      convertLeadToDeal,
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
      addMeeting,
      deleteMeeting,
      saveSequence,
      updateSequenceStep,
      addSequenceStep,
      removeSequenceStep,
      deleteSequence,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      addLead,
      toggleLeadReviewed,
      deleteLead,
      convertLeadToDeal,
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
      addMeeting,
      deleteMeeting,
      saveSequence,
      updateSequenceStep,
      addSequenceStep,
      removeSequenceStep,
      deleteSequence,
      resetDemoData,
    ],
  );

  return <DemoWorkspaceContext.Provider value={value}>{children}</DemoWorkspaceContext.Provider>;
}

export function useDemoWorkspace() {
  const ctx = useContext(DemoWorkspaceContext);
  if (!ctx) {
    throw new Error("useDemoWorkspace must be used inside DemoWorkspaceProvider");
  }
  return ctx;
}
