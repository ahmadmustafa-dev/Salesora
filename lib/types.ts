export type DealStage = "discovery" | "qualification" | "proposal" | "negotiation" | "closed-won" | "closed-lost";

export type CommitteeRole = "champion" | "economic-buyer" | "end-user" | "technical-evaluator" | "blocker" | "unknown";

export type InsightType = "objection" | "pain-point" | "feature-request" | "competitor" | "buying-signal" | "praise";

export type Channel = "email" | "linkedin" | "phone" | "task";

// --- DIFFERENTIATOR 3: Buying Committee Coverage ---
export interface CommitteeMember {
  id: string;
  name: string;
  title: string;
  role: CommitteeRole;
  engaged: boolean;
  sentiment: "positive" | "neutral" | "negative" | "unknown";
  lastContact: string | null;
}

// --- DIFFERENTIATOR 1: VoC -> Product Insight ---
export interface ProductInsight {
  id: string;
  type: InsightType;
  theme: string;
  detail: string;
  frequency: number;
  productArea: string;
  firstSeen: string;
  lastSeen: string;
}

// --- DIFFERENTIATOR 4: Explainable Risk ---
export interface RiskFactor {
  factor: string;
  weight: number;
  evidence: string;
}

export interface RiskAssessment {
  score: number;
  confidence: number;
  factors: RiskFactor[];
}

// --- DIFFERENTIATOR 5: Forecast Scenarios ---
export interface ForecastScenario {
  name: "likely" | "best" | "worst";
  amount: number;
  reasoning: string;
}

export interface Deal {
  id: string;
  name: string;
  company: string;
  value: number;
  stage: DealStage;
  owner: string;
  closeDate: string;
  updatedAt: string;
  risk: RiskAssessment;
  committee: CommitteeMember[];
  insights: ProductInsight[];
  nextSteps: string[];
}

// --- DIFFERENTIATOR 6: Multi-Channel Sequences ---
export interface SequenceStep {
  id: string;
  channel: Channel;
  day: number;
  subject?: string;
  body: string;
  status: "pending" | "sent" | "replied" | "bounced";
}

export interface Sequence {
  id: string;
  name: string;
  targetPersona: string;
  valueProp?: string;
  leadId?: string;
  createdAt?: string;
  steps: SequenceStep[];
}

export interface Meeting {
  id: string;
  dealId: string;
  title: string;
  date: string;
  attendees: string[];
  transcriptExcerpt: string;
  summary: string;
  sentiment: "positive" | "neutral" | "negative";
  extractedInsights: ProductInsight[];
}

export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  industry: string;
  location: string;
  employees: string;
  revenue: string;
  email: string;
  signalScore: number;
  enriched: boolean;
  reviewed?: boolean;
}

export interface WorkspaceSnapshot {
  leads: Lead[];
  deals: Deal[];
  meetings: Meeting[];
  sequences: Sequence[];
}
