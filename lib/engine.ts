import type { Deal, RiskAssessment, RiskFactor, ForecastScenario, ProductInsight, CommitteeMember, SequenceStep, DealStage } from "./types";

const STAGE_WEIGHT: Record<DealStage, number> = {
  discovery: 0.15,
  qualification: 0.3,
  proposal: 0.5,
  negotiation: 0.7,
  "closed-won": 1,
  "closed-lost": 1,
};

export function isClosedDeal(deal: Pick<Deal, "stage">): boolean {
  return deal.stage === "closed-won" || deal.stage === "closed-lost";
}

// DIFFERENTIATOR 4: Explainable Risk Scoring
export function assessRisk(deal: Deal): RiskAssessment {
  if (isClosedDeal(deal)) {
    return { score: 0, confidence: 1, factors: [] };
  }

  const factors: RiskFactor[] = [];
  const stageProgress = STAGE_WEIGHT[deal.stage];
  const daysOpen = daysSince(deal.updatedAt);

  if (stageProgress < 0.5 && daysOpen > 45) {
    factors.push({
      factor: "Deal aging without advancing",
      weight: Math.min(20, Math.round(daysOpen / 6)),
      evidence: `Last activity ${daysOpen} days ago at "${deal.stage}" stage`,
    });
  }

  const gaps = committeeGaps(deal.committee);
  if (gaps.length > 0) {
    factors.push({
      factor: "Buying committee coverage gap",
      weight: Math.min(25, gaps.length * 8),
      evidence: gaps.join("; "),
    });
  }

  const engagedCount = deal.committee.filter((m) => m.engaged).length;
  if (engagedCount <= 1) {
    factors.push({
      factor: "Single-threaded relationship",
      weight: 15,
      evidence: `Only ${engagedCount} of ${deal.committee.length} committee members engaged`,
    });
  }

  if (deal.nextSteps.length === 0) {
    factors.push({
      factor: "No defined next step",
      weight: 12,
      evidence: "Deal has no scheduled follow-up action",
    });
  }

  const objections = deal.insights.filter((i) => i.type === "objection");
  if (objections.length > 0) {
    const top = objections.reduce((a, b) => (a.frequency > b.frequency ? a : b));
    factors.push({
      factor: "Recurring objection",
      weight: Math.min(18, top.frequency * 5),
      evidence: `"${top.theme}" raised in ${top.frequency} conversations`,
    });
  }

  if (daysUntil(deal.closeDate) < 0) {
    factors.push({
      factor: "Close date passed",
      weight: 20,
      evidence: `Expected close ${deal.closeDate} has passed`,
    });
  }

  const raw = factors.reduce((sum, f) => sum + f.weight, 0);

  return {
    score: Math.min(100, raw),
    confidence: Math.min(0.95, 0.35 + factors.length * 0.12),
    factors: factors.sort((a, b) => b.weight - a.weight),
  };
}

// DIFFERENTIATOR 3: Buying Committee Coverage
export function committeeGaps(committee: CommitteeMember[]): string[] {
  const REQUIRED: CommitteeMember["role"][] = ["economic-buyer", "champion", "technical-evaluator"];
  const present = new Set(committee.map((m) => m.role));
  const gaps: string[] = [];

  for (const role of REQUIRED) {
    if (!present.has(role)) gaps.push(`No ${role.replace("-", " ")} identified`);
  }

  const champion = committee.find((m) => m.role === "champion");
  if (champion && !champion.engaged) gaps.push("Champion not actively engaged");

  const blockers = committee.filter((m) => m.role === "blocker");
  if (blockers.length > 0) gaps.push(`${blockers.length} blocker(s) unaddressed`);

  return gaps;
}

// DIFFERENTIATOR 1: Voice-of-Customer to Product Insight
export function aggregateInsights(deals: Deal[]): ProductInsight[] {
  const byTheme = new Map<string, ProductInsight>();

  for (const deal of deals) {
    for (const insight of deal.insights) {
      const key = `${insight.type}::${insight.theme.toLowerCase()}`;
      const existing = byTheme.get(key);
      if (existing) {
        existing.frequency += insight.frequency;
        if (insight.lastSeen > existing.lastSeen) existing.lastSeen = insight.lastSeen;
      } else {
        byTheme.set(key, { ...insight, id: `agg-${key}` });
      }
    }
  }

  return Array.from(byTheme.values()).sort((a, b) => b.frequency - a.frequency);
}

// DIFFERENTIATOR 5: Forecast Scenarios
export function forecast(deals: Deal[]): ForecastScenario[] {
  const open = deals.filter((d) => !isClosedDeal(d));
  const pipeline = open.reduce((sum, d) => sum + d.value, 0);

  const weighted = open.reduce((sum, d) => {
    const base = STAGE_WEIGHT[d.stage];
    const riskScore = d.risk?.score ?? assessRisk(d).score;
    const riskDiscount = 1 - riskScore / 200;
    return sum + d.value * base * riskDiscount;
  }, 0);

  return [
    { name: "worst", amount: Math.round(pipeline * 0.4), reasoning: "Assumes 40% of open pipeline converts. Applies if high-risk deals stall." },
    { name: "likely", amount: Math.round(weighted), reasoning: "Stage-weighted conversion, discounted by each deal's explainable risk score." },
    { name: "best", amount: Math.round(pipeline * 0.75), reasoning: "Assumes strong execution: committee coverage closed and objections resolved." },
  ];
}

// DIFFERENTIATOR 6: Multi-Channel Sequence Generation
export function buildSequence(persona: string, valueProp: string): SequenceStep[] {
  const cleanPersona = persona.trim() || "Revenue Leader";
  const cleanProp = valueProp.trim() || "bring deal signals and next steps into one workspace";
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const template: Omit<SequenceStep, "status">[] = [
    { id: `s1-${uid}`, channel: "email", day: 1, subject: `${cleanProp} for ${cleanPersona}`, body: `Hi {{first_name}}, noticed {{company}} is scaling. Teams like yours use Salesora to ${cleanProp}. Worth a quick look?` },
    { id: `s2-${uid}`, channel: "linkedin", day: 3, body: `Thanks for connecting, {{first_name}}. Sharing a short note on why {{company}} might care about ${cleanProp}.` },
    { id: `s3-${uid}`, channel: "email", day: 6, subject: "Quick example", body: `One of your peers cut review time and surfaced missing stakeholders earlier with this approach. Happy to share the breakdown if useful.` },
    { id: `s4-${uid}`, channel: "phone", day: 9, body: `Call {{company}} main line. Ask for {{first_name}}. Reference the ${cleanProp} thread.` },
    { id: `s5-${uid}`, channel: "email", day: 13, subject: "Closing the loop", body: `I'll stop here for now. If ${cleanProp} becomes a priority for {{company}}, my door is open.` },
  ];

  return template.map((s) => ({ ...s, status: "pending" as const }));
}

export function riskLabel(score: number): { label: string; color: string } {
  if (score >= 65) return { label: "High risk", color: "text-red-600 bg-red-50" };
  if (score >= 35) return { label: "Watch", color: "text-amber-600 bg-amber-50" };
  return { label: "Healthy", color: "text-emerald-600 bg-emerald-50" };
}

export interface WinLossPattern {
  pattern: string;
  direction: "win" | "loss" | "watch";
  evidence: string;
  action: string;
}

export function winLossPatterns(deals: Deal[]): WinLossPattern[] {
  const patterns: WinLossPattern[] = [];
  const open = deals.filter((deal) => !isClosedDeal(deal));
  const closedLost = deals.filter((deal) => deal.stage === "closed-lost");
  const closedWon = deals.filter((deal) => deal.stage === "closed-won");
  const openObjections = aggregateInsights(open).filter((insight) => insight.type === "objection");
  const lostObjections = aggregateInsights(closedLost).filter((insight) => insight.type === "objection");

  for (const objection of lostObjections.slice(0, 3)) {
    patterns.push({
      pattern: objection.theme,
      direction: "loss",
      evidence: `${objection.frequency} related mentions in closed-lost deal records`,
      action: `Add a proof point and enablement response for "${objection.theme}".`,
    });
  }

  for (const objection of openObjections.slice(0, 3)) {
    patterns.push({
      pattern: objection.theme,
      direction: "watch",
      evidence: `${objection.frequency} related mentions across open deals; outcome not yet known`,
      action: `Track "${objection.theme}" and prepare a proof point before attributing it to a loss.`,
    });
  }

  const strongCommittees = closedWon.filter((deal) => deal.committee.filter((member) => member.engaged).length >= 3);
  if (strongCommittees.length > 0) {
    patterns.push({
      pattern: "Multi-threaded deals",
      direction: "win",
      evidence: `${strongCommittees.length} closed-won deal(s) had at least three engaged stakeholders`,
      action: "Replicate the stakeholder expansion motion in deals below this threshold.",
    });
  }

  return patterns;
}

export function summarizeWorkspaceMetrics(deals: Deal[]) {
  const scored = deals.map((deal) => ({ ...deal, risk: assessRisk(deal) }));
  const open = scored.filter((deal) => !isClosedDeal(deal));
  const closedWon = scored.filter((deal) => deal.stage === "closed-won");
  const closedLost = scored.filter((deal) => deal.stage === "closed-lost");
  const openPipeline = open.reduce((sum, deal) => sum + deal.value, 0);
  const wonValue = closedWon.reduce((sum, deal) => sum + deal.value, 0);
  const lostValue = closedLost.reduce((sum, deal) => sum + deal.value, 0);
  const atRiskCount = open.filter((deal) => deal.risk.score >= 35).length;
  const scenarios = forecast(open);

  return {
    scored,
    open,
    openPipeline,
    openDealCount: open.length,
    atRiskCount,
    wonValue,
    wonCount: closedWon.length,
    lostValue,
    lostCount: closedLost.length,
    winRate: closedWon.length + closedLost.length > 0
      ? Math.round((closedWon.length / (closedWon.length + closedLost.length)) * 100)
      : 0,
    scenarios,
  };
}

export function formatCompactCurrency(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `$${Math.round(amount / 1_000)}K`;
  }
  return `$${Math.round(amount).toLocaleString()}`;
}

export function formatCurrency(amount: number): string {
  return `$${Math.round(amount).toLocaleString()}`;
}

function daysSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
}

function daysUntil(iso: string): number {
  const datePart = iso.slice(0, 10);
  const target = new Date(`${datePart}T23:59:59Z`).getTime();
  return Math.floor((target - Date.now()) / 86400000);
}
