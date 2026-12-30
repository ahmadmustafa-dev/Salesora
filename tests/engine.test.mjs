import test from "node:test";
import assert from "node:assert/strict";
import {
  assessRisk,
  aggregateInsights,
  buildSequence,
  committeeGaps,
  forecast,
  formatCompactCurrency,
  summarizeWorkspaceMetrics,
  winLossPatterns,
} from "../lib/engine.ts";
import { getSafeWorkspacePath } from "../lib/auth/redirect.ts";

const makeDeal = (overrides = {}) => ({
  id: "d-test",
  name: "Test Deal",
  company: "Acme Corp",
  value: 100000,
  stage: "proposal",
  owner: "You",
  closeDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  updatedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  risk: { score: 0, confidence: 0, factors: [] },
  committee: [
    { id: "c1", name: "Alice", title: "CRO", role: "economic-buyer", engaged: true, sentiment: "positive", lastContact: new Date().toISOString() },
    { id: "c2", name: "Bob", title: "VP Sales", role: "champion", engaged: true, sentiment: "positive", lastContact: new Date().toISOString() },
    { id: "c3", name: "Carol", title: "IT Lead", role: "technical-evaluator", engaged: true, sentiment: "neutral", lastContact: new Date().toISOString() },
  ],
  insights: [],
  nextSteps: ["Send final quote"],
  ...overrides,
});

test("assessRisk scores healthy complete deal at 0", () => {
  const result = assessRisk(makeDeal());
  assert.equal(result.score, 0);
  assert.equal(result.factors.length, 0);
});

test("assessRisk flags missing next step, committee gap, single-threading, aging, objection, and past close", () => {
  const risky = makeDeal({
    stage: "discovery",
    updatedAt: new Date(Date.now() - 60 * 86400000).toISOString(),
    closeDate: new Date(Date.now() - 3 * 86400000).toISOString(),
    committee: [{ id: "c1", name: "Dana", title: "CRO", role: "unknown", engaged: true, sentiment: "neutral", lastContact: null }],
    nextSteps: [],
    insights: [{ id: "i1", type: "objection", theme: "Security", detail: "Needs SOC2", frequency: 3, productArea: "Security", firstSeen: "", lastSeen: "" }],
  });
  const result = assessRisk(risky);
  assert.ok(result.score >= 80, `Expected high risk score, got ${result.score}`);
  assert.ok(result.factors.length >= 5);
});

test("assessRisk returns 0 for closed deals", () => {
  assert.equal(assessRisk(makeDeal({ stage: "closed-won", nextSteps: [] })).score, 0);
  assert.equal(assessRisk(makeDeal({ stage: "closed-lost", nextSteps: [] })).score, 0);
});

test("committeeGaps detects missing roles, disengaged champion, and blockers", () => {
  const gaps = committeeGaps([
    { id: "1", name: "A", title: "", role: "champion", engaged: false, sentiment: "neutral", lastContact: null },
    { id: "2", name: "B", title: "", role: "blocker", engaged: false, sentiment: "negative", lastContact: null },
  ]);
  assert.ok(gaps.some((g) => g.includes("economic buyer")));
  assert.ok(gaps.some((g) => g.includes("technical evaluator")));
  assert.ok(gaps.some((g) => g.includes("Champion not actively engaged")));
  assert.ok(gaps.some((g) => g.includes("blocker")));
});

test("aggregateInsights combines duplicate themes case-insensitively", () => {
  const deals = [
    makeDeal({ insights: [{ id: "1", type: "objection", theme: "Legacy CRM", detail: "Old SFDC", frequency: 2, productArea: "Integrations", firstSeen: "2026-01-01", lastSeen: "2026-01-02" }] }),
    makeDeal({ insights: [{ id: "2", type: "objection", theme: "legacy crm", detail: "Sync lag", frequency: 3, productArea: "Integrations", firstSeen: "2026-01-03", lastSeen: "2026-01-05" }] }),
  ];
  const agg = aggregateInsights(deals);
  assert.equal(agg.length, 1);
  assert.equal(agg[0].frequency, 5);
  assert.equal(agg[0].lastSeen, "2026-01-05");
});

test("forecast computes worst, likely, and best excluding closed deals", () => {
  const deals = [
    makeDeal({ value: 100000, stage: "proposal" }),
    makeDeal({ id: "d2", value: 50000, stage: "closed-won" }),
  ];
  const scenarios = forecast(deals);
  assert.equal(scenarios.length, 3);
  assert.equal(scenarios[0].amount, 40000);
  assert.equal(scenarios[1].amount, 50000);
  assert.equal(scenarios[2].amount, 75000);
});

test("winLossPatterns separates win, loss, and watch items", () => {
  const deals = [
    makeDeal({ id: "w", stage: "closed-won" }),
    makeDeal({
      id: "l",
      stage: "closed-lost",
      insights: [{ id: "1", type: "objection", theme: "Price", detail: "Too high", frequency: 2, productArea: "Pricing", firstSeen: "", lastSeen: "" }],
    }),
    makeDeal({
      id: "o",
      stage: "discovery",
      insights: [{ id: "2", type: "objection", theme: "Timeline", detail: "Q3", frequency: 1, productArea: "Onboarding", firstSeen: "", lastSeen: "" }],
    }),
  ];
  const patterns = winLossPatterns(deals);
  assert.ok(patterns.some((p) => p.direction === "win"));
  assert.ok(patterns.some((p) => p.direction === "loss" && p.pattern === "Price"));
  assert.ok(patterns.some((p) => p.direction === "watch" && p.pattern === "Timeline"));
});

test("summarizeWorkspaceMetrics calculates pipeline and win rate", () => {
  const deals = [
    makeDeal({ id: "1", value: 80000, stage: "proposal" }),
    makeDeal({ id: "2", value: 40000, stage: "closed-won" }),
    makeDeal({ id: "3", value: 20000, stage: "closed-lost" }),
  ];
  const m = summarizeWorkspaceMetrics(deals);
  assert.equal(m.openPipeline, 80000);
  assert.equal(m.openDealCount, 1);
  assert.equal(m.wonValue, 40000);
  assert.equal(m.winRate, 50);
});

test("buildSequence returns 5 pending steps across multiple channels", () => {
  const steps = buildSequence("CRO", "improve forecast accuracy");
  assert.equal(steps.length, 5);
  assert.ok(steps.every((s) => s.status === "pending"));
  assert.ok(steps.some((s) => s.channel === "linkedin"));
  assert.ok(steps.some((s) => s.channel === "phone"));
});

test("formatCompactCurrency formats thousands and millions cleanly", () => {
  assert.equal(formatCompactCurrency(319000), "$319K");
  assert.equal(formatCompactCurrency(1500000), "$1.5M");
  assert.equal(formatCompactCurrency(850), "$850");
});

test("getSafeWorkspacePath rejects open redirects", () => {
  assert.equal(getSafeWorkspacePath("/workspace"), "/workspace");
  assert.equal(getSafeWorkspacePath("/workspace/abc-123"), "/workspace/abc-123");
  assert.equal(getSafeWorkspacePath("https://evil.example"), "/workspace");
  assert.equal(getSafeWorkspacePath("//evil.example"), "/workspace");
  assert.equal(getSafeWorkspacePath("/overview"), "/workspace");
  assert.equal(getSafeWorkspacePath(null), "/workspace");
});
