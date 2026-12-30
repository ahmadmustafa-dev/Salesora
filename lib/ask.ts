import { assessRisk } from "@/lib/engine";
import { deals as seedDeals, leads as seedLeads, meetings as seedMeetings } from "@/lib/seed";
import type { Deal, Lead, Meeting } from "@/lib/types";

export interface EvidenceResult {
  id: string;
  type: "Deal" | "Meeting" | "Customer signal" | "Lead";
  title: string;
  context: string;
  excerpt: string;
  href: string;
}

const STOP_WORDS = new Set([
  "about", "after", "also", "and", "are", "before", "between", "did", "does",
  "for", "from", "has", "have", "how", "into", "its", "last", "me", "most",
  "our", "show", "the", "their", "them", "there", "this", "those", "what",
  "when", "where", "which", "who", "with", "would",
]);

function tokenize(value: string): string[] {
  return value.toLowerCase().match(/[a-z0-9]+/g)
    ?.filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .map((word) => {
      if (word.endsWith("ies") && word.length > 5) return `${word.slice(0, -3)}y`;
      if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
      if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
      if (word.endsWith("s") && word.length > 3) return word.slice(0, -1);
      return word;
    }) ?? [];
}

function evidenceIndex(source: { deals: Deal[]; meetings: Meeting[]; leads: Lead[] }): EvidenceResult[] {
  const dealEvidence: EvidenceResult[] = source.deals.map((deal) => {
    const risk = assessRisk(deal);
    const factors = risk.factors.map((factor) => `${factor.factor}: ${factor.evidence}`).join(". ");
    const steps = deal.nextSteps.length ? `Next steps: ${deal.nextSteps.join(", ")}.` : "No next step is recorded.";
    return {
      id: `deal-${deal.id}`,
      type: "Deal",
      title: deal.name,
      context: `${deal.company} · ${deal.stage} · $${deal.value.toLocaleString()}`,
      excerpt: `${steps} ${factors}`.trim(),
      href: "/pipeline",
    };
  });

  const meetingEvidence: EvidenceResult[] = source.meetings.map((meeting) => {
    const deal = source.deals.find((item) => item.id === meeting.dealId);
    return {
      id: `meeting-${meeting.id}`,
      type: "Meeting",
      title: meeting.title,
      context: `${deal?.company ?? "Account"} · ${new Date(meeting.date).toLocaleDateString()}`,
      excerpt: `${meeting.summary} Transcript: “${meeting.transcriptExcerpt}”`,
      href: "/meetings",
    };
  });

  const signalEvidence: EvidenceResult[] = source.deals.flatMap((deal) =>
    deal.insights.map((insight) => ({
      id: `signal-${deal.id}-${insight.id}`,
      type: "Customer signal" as const,
      title: insight.theme,
      context: `${deal.company} · ${insight.type} · ${insight.frequency} mention(s)`,
      excerpt: insight.detail,
      href: "/insights",
    })),
  );

  const leadEvidence: EvidenceResult[] = source.leads.map((lead) => ({
    id: `lead-${lead.id}`,
    type: "Lead",
    title: `${lead.name} · ${lead.company}`,
    context: `${lead.title} · ${lead.industry} · ${lead.location} · Signal ${lead.signalScore}/100`,
    excerpt: `${lead.employees} employees, ${lead.revenue} revenue. Contact: ${lead.email}. Status: ${lead.reviewed ? "Reviewed" : lead.enriched ? "Profile available" : "Needs review"}.`,
    href: "/discover",
  }));

  return [...meetingEvidence, ...dealEvidence, ...signalEvidence, ...leadEvidence];
}

export function searchEvidence(
  question: string,
  source: { deals?: Deal[]; meetings?: Meeting[]; leads?: Lead[] } = {},
  filterType: EvidenceResult["type"] | "All" = "All",
): EvidenceResult[] {
  const terms = Array.from(new Set(tokenize(question)));
  if (terms.length === 0) return [];

  const resolvedSource = {
    deals: source.deals ?? seedDeals,
    meetings: source.meetings ?? seedMeetings,
    leads: source.leads ?? seedLeads,
  };

  return evidenceIndex(resolvedSource)
    .filter((item) => filterType === "All" || item.type === filterType)
    .map((item) => {
      const searchable = new Set(tokenize(`${item.type} ${item.title} ${item.context} ${item.excerpt}`));
      const score = terms.reduce((total, term) => total + (searchable.has(term) ? 1 : 0), 0);
      return { item, score };
    })
    .filter((result) => result.score >= Math.max(1, Math.ceil(terms.length / 2)))
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, 8)
    .map(({ item }) => item);
}
