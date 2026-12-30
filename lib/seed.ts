import type { Deal, Lead, Meeting, ProductInsight, Sequence, WorkspaceSnapshot } from "./types";

const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
const isoFuture = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

const insight = (
  id: string,
  type: ProductInsight["type"],
  theme: string,
  detail: string,
  frequency: number,
  productArea: string,
  daysAgo: number,
): ProductInsight => ({
  id,
  type,
  theme,
  detail,
  frequency,
  productArea,
  firstSeen: iso(daysAgo),
  lastSeen: iso(Math.max(0, daysAgo - 3)),
});

export const leads: Lead[] = [
  { id: "l1", name: "Priya Raman", title: "VP Sales", company: "Northwind Labs", industry: "B2B SaaS", location: "Austin, TX", employees: "120", revenue: "$18M", email: "priya@northwindlabs.com", signalScore: 92, enriched: true, reviewed: false },
  { id: "l2", name: "Marcus Bell", title: "Head of Revenue Ops", company: "Cobalt Systems", industry: "Fintech", location: "London, UK", employees: "340", revenue: "$62M", email: "m.bell@cobaltsys.io", signalScore: 78, enriched: true, reviewed: false },
  { id: "l3", name: "Dana Whitfield", title: "CRO", company: "Meridian Health", industry: "Healthcare", location: "Chicago, IL", employees: "800", revenue: "$140M", email: "dana.w@meridianhealth.com", signalScore: 64, enriched: false, reviewed: false },
  { id: "l4", name: "Tomás Rivera", title: "Sales Director", company: "Lumen Freight", industry: "Logistics", location: "Rotterdam, NL", employees: "210", revenue: "$45M", email: "t.rivera@lumenfreight.eu", signalScore: 71, enriched: false, reviewed: false },
  { id: "l5", name: "Hannah Park", title: "VP Revenue", company: "Kestrel Cloud", industry: "Developer Tools", location: "Seattle, WA", employees: "185", revenue: "$29M", email: "hannah@kestrelcloud.dev", signalScore: 88, enriched: true, reviewed: true },
  { id: "l6", name: "Omar Haddad", title: "Commercial Director", company: "Atlas Retail Tech", industry: "Commerce SaaS", location: "Dubai, UAE", employees: "260", revenue: "$51M", email: "o.haddad@atlasretail.io", signalScore: 76, enriched: false, reviewed: false },
];

export const deals: Deal[] = [
  {
    id: "d1", name: "Northwind - Enterprise Rollout", company: "Northwind Labs",
    value: 84000, stage: "proposal", owner: "You", closeDate: isoFuture(24), updatedAt: iso(52),
    risk: { score: 0, confidence: 0, factors: [] },
    committee: [
      { id: "c1", name: "Priya Raman", title: "VP Sales", role: "economic-buyer", engaged: true, sentiment: "positive", lastContact: iso(6) },
      { id: "c2", name: "Alex Chen", title: "Sales Ops Lead", role: "champion", engaged: false, sentiment: "neutral", lastContact: iso(40) },
      { id: "c3", name: "Jordan Pike", title: "IT Manager", role: "technical-evaluator", engaged: true, sentiment: "neutral", lastContact: iso(14) },
    ],
    insights: [
      insight("i1", "objection", "Integration with legacy CRM", "Concerned about syncing with an older Salesforce setup.", 4, "Integrations", 45),
      insight("i2", "pain-point", "Rep time lost to manual CRM updates", "Reps spend roughly 5 hours weekly typing notes.", 6, "CRM Automation", 50),
      insight("i3", "feature-request", "Custom forecast weighting", "Wants to weight forecast by deal type.", 2, "Forecasting", 30),
    ],
    nextSteps: ["Send revised proposal", "Schedule security review"],
  },
  {
    id: "d2", name: "Cobalt - Mid-Market Pilot", company: "Cobalt Systems",
    value: 32000, stage: "negotiation", owner: "You", closeDate: isoFuture(9), updatedAt: iso(4),
    risk: { score: 0, confidence: 0, factors: [] },
    committee: [
      { id: "c4", name: "Marcus Bell", title: "Head of Revenue Ops", role: "economic-buyer", engaged: true, sentiment: "positive", lastContact: iso(2) },
      { id: "c5", name: "Sara Kim", title: "Sales Manager", role: "champion", engaged: true, sentiment: "positive", lastContact: iso(3) },
      { id: "c6", name: "Dev Patel", title: "Data Architect", role: "technical-evaluator", engaged: true, sentiment: "neutral", lastContact: iso(5) },
      { id: "c7", name: "Finance Lead", title: "Finance stakeholder", role: "blocker", engaged: false, sentiment: "unknown", lastContact: null },
    ],
    insights: [
      insight("i4", "objection", "Budget approval cycle", "Finance needs two more weeks to sign off.", 2, "Pricing", 20),
      insight("i5", "buying-signal", "Requested multi-year pricing", "Asked about a 2-year commit discount.", 1, "Pricing", 8),
      insight("i6", "competitor", "Compared against incumbent tool", "Evaluating us against their current call recorder.", 3, "Positioning", 25),
    ],
    nextSteps: ["Send multi-year quote"],
  },
  {
    id: "d3", name: "Meridian - Health Division", company: "Meridian Health",
    value: 156000, stage: "discovery", owner: "You", closeDate: isoFuture(70), updatedAt: iso(61),
    risk: { score: 0, confidence: 0, factors: [] },
    committee: [
      { id: "c8", name: "Dana Whitfield", title: "CRO", role: "unknown", engaged: true, sentiment: "neutral", lastContact: iso(20) },
    ],
    insights: [
      insight("i7", "pain-point", "HIPAA compliance documentation", "Needs audit-ready records for patient calls.", 5, "Compliance", 55),
      insight("i8", "feature-request", "Industry-specific call scoring", "Wants healthcare-tuned scoring rubrics.", 3, "Analytics", 48),
      insight("i9", "objection", "Change management burden", "Fears low rep adoption across 40 salespeople.", 4, "Onboarding", 52),
    ],
    nextSteps: [],
  },
  {
    id: "d4", name: "Lumen Freight - Expansion", company: "Lumen Freight",
    value: 47000, stage: "qualification", owner: "You", closeDate: isoFuture(35), updatedAt: iso(12),
    risk: { score: 0, confidence: 0, factors: [] },
    committee: [
      { id: "c9", name: "Tomás Rivera", title: "Sales Director", role: "champion", engaged: true, sentiment: "positive", lastContact: iso(4) },
      { id: "c10", name: "Elke Bakker", title: "Ops Director", role: "end-user", engaged: true, sentiment: "neutral", lastContact: iso(10) },
    ],
    insights: [
      insight("i10", "pain-point", "No visibility into deal risk", "Currently guesses which deals will slip.", 3, "Forecasting", 15),
      insight("i11", "feature-request", "Multilingual transcript handling", "Sells across EU, needs language support.", 2, "Localization", 14),
    ],
    nextSteps: ["Book technical demo"],
  },
  {
    id: "d5", name: "VectorPay - Revenue Team", company: "VectorPay",
    value: 54000, stage: "closed-won", owner: "You", closeDate: iso(18).slice(0, 10), updatedAt: iso(18),
    risk: { score: 0, confidence: 1, factors: [] },
    committee: [
      { id: "c11", name: "Nadia Okafor", title: "CRO", role: "economic-buyer", engaged: true, sentiment: "positive", lastContact: iso(18) },
      { id: "c12", name: "Liam Foster", title: "RevOps Director", role: "champion", engaged: true, sentiment: "positive", lastContact: iso(19) },
      { id: "c13", name: "Mei Zhou", title: "Security Architect", role: "technical-evaluator", engaged: true, sentiment: "positive", lastContact: iso(22) },
    ],
    insights: [
      insight("i14", "praise", "Clear deal-risk reasoning", "Executive team loved inspecting evidence instead of black-box scores.", 3, "Forecasting", 28),
      insight("i15", "buying-signal", "Annual prepay requested", "Committed early to lock onboarding capacity.", 2, "Pricing", 24),
    ],
    nextSteps: ["Complete onboarding handoff"],
  },
  {
    id: "d6", name: "Harborline - Starter Pilot", company: "Harborline",
    value: 28000, stage: "closed-lost", owner: "You", closeDate: iso(27).slice(0, 10), updatedAt: iso(27),
    risk: { score: 0, confidence: 1, factors: [] },
    committee: [
      { id: "c14", name: "Claire Bennett", title: "Sales Manager", role: "champion", engaged: true, sentiment: "neutral", lastContact: iso(28) },
    ],
    insights: [
      insight("i16", "objection", "Integration with legacy CRM", "Lost momentum when custom field mapping was delayed.", 3, "Integrations", 34),
      insight("i17", "objection", "Budget approval cycle", "Frozen headcount and tooling spend for current quarter.", 2, "Pricing", 30),
    ],
    nextSteps: ["Re-engage next quarter"],
  },
];

export const meetings: Meeting[] = [
  {
    id: "m1", dealId: "d1", title: "Proposal walkthrough", date: iso(6),
    attendees: ["Priya Raman", "Alex Chen", "Jordan Pike"],
    transcriptExcerpt: "Priya: The pricing works, but how does this actually talk to our older Salesforce instance? That's my main worry.",
    summary: "Pricing accepted. Primary concern is legacy CRM integration. Technical evaluator requested API documentation.",
    sentiment: "positive",
    extractedInsights: [insight("i12", "objection", "Integration with legacy CRM", "Explicit concern about older Salesforce compatibility.", 1, "Integrations", 6)],
  },
  {
    id: "m2", dealId: "d2", title: "Negotiation call", date: iso(2),
    attendees: ["Marcus Bell", "Sara Kim"],
    transcriptExcerpt: "Marcus: If we do two years, what does that look like? And finance still needs to sign off on the budget.",
    summary: "Strong momentum. Multi-year interest signals intent. Finance approval is the remaining blocker.",
    sentiment: "positive",
    extractedInsights: [insight("i13", "buying-signal", "Requested multi-year pricing", "Proactively asked about 2-year terms.", 1, "Pricing", 2)],
  },
  {
    id: "m3", dealId: "d3", title: "Initial discovery review", date: iso(20),
    attendees: ["Dana Whitfield"],
    transcriptExcerpt: "Dana: Our biggest hurdle is getting 40 reps to actually adopt another tool without adding admin overhead.",
    summary: "Single-threaded with CRO. Compliance documentation and rep adoption are key evaluation gates.",
    sentiment: "neutral",
    extractedInsights: [insight("i18", "objection", "Change management burden", "Needs low-friction onboarding plan for 40 reps.", 1, "Onboarding", 20)],
  },
];

export const seedSequences: Sequence[] = [
  {
    id: "seq-1",
    name: "VP Sales — CRM Automation",
    targetPersona: "VP of Sales",
    valueProp: "replace manual CRM updates with evidence-backed deal notes",
    leadId: "l1",
    createdAt: iso(5),
    steps: [
      { id: "s1", channel: "email", day: 1, subject: "Cutting manual CRM work for VP of Sales", body: "Hi {{first_name}}, noticed {{company}} is scaling. Teams like yours use Salesora to replace manual CRM updates with evidence-backed deal notes. Worth a look?", status: "sent" },
      { id: "s2", channel: "linkedin", day: 3, body: "Thanks for connecting, {{first_name}}. Sharing a short note on why {{company}} might care about replacing manual CRM updates.", status: "replied" },
      { id: "s3", channel: "email", day: 6, subject: "Quick example", body: "One peer team cut weekly rep note-taking time while surfacing missing stakeholders earlier. Happy to share the breakdown if useful.", status: "pending" },
      { id: "s4", channel: "phone", day: 9, body: "Call {{company}} main line. Ask for {{first_name}}. Reference the CRM automation and forecast accuracy thread.", status: "pending" },
      { id: "s5", channel: "email", day: 13, subject: "Closing the loop", body: "I'll stop here for now. If deal-risk visibility becomes a priority for {{company}}, my door is open.", status: "pending" },
    ],
  },
];

export function createInitialWorkspaceSnapshot(): WorkspaceSnapshot {
  return structuredClone({
    leads,
    deals,
    meetings,
    sequences: seedSequences,
  });
}
