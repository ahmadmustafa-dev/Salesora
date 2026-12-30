"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import { aggregateInsights, winLossPatterns } from "@/lib/engine";
import type { InsightType } from "@/lib/types";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

const TYPES: ("all" | InsightType)[] = [
  "all",
  "objection",
  "pain-point",
  "feature-request",
  "competitor",
  "buying-signal",
  "praise",
];

export default function InsightsClient() {
  const { deals } = useDemoWorkspace();
  const [typeFilter, setTypeFilter] = useState<"all" | InsightType>("all");
  const [areaFilter, setAreaFilter] = useState("all");

  const allInsights = useMemo(() => aggregateInsights(deals), [deals]);
  const patterns = useMemo(() => winLossPatterns(deals), [deals]);

  const productAreas = useMemo(
    () => Array.from(new Set(allInsights.map((i) => i.productArea))).sort(),
    [allInsights],
  );

  const filteredInsights = useMemo(
    () =>
      allInsights
        .filter((i) => (typeFilter === "all" ? true : i.type === typeFilter))
        .filter((i) => (areaFilter === "all" ? true : i.productArea === areaFilter)),
    [allInsights, areaFilter, typeFilter],
  );

  const totalMentions = allInsights.reduce((sum, i) => sum + i.frequency, 0);
  const objectionsCount = allInsights.filter((i) => i.type === "objection").length;

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-3 sm:grid-cols-3">
        <motion.div variants={hoverScale}>
          <Card className="p-4">
            <p className="text-xs font-medium text-slate-500">Distinct themes</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{allInsights.length}</p>
          </Card>
        </motion.div>
        <motion.div variants={hoverScale}>
          <Card className="p-4">
            <p className="text-xs font-medium text-slate-500">Total mentions</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{totalMentions}</p>
          </Card>
        </motion.div>
        <motion.div variants={hoverScale}>
          <Card className="p-4">
            <p className="text-xs font-medium text-slate-500">Objection themes</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{objectionsCount}</p>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div variants={slideUp} initial="hidden" animate="visible" className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card
          title="Voice of customer"
          subtitle="Aggregated live across open and closed deals"
          action={
            <select
              aria-label="Filter by product area"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="all">All areas</option>
              {productAreas.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          }
        >
          <motion.div variants={slideUp} initial="hidden" animate="visible" className="mb-4 flex flex-wrap gap-1.5">
            {TYPES.map((type) => (
              <motion.button
                key={type}
                {...hoverScale}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${typeFilter === type ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {type}
              </motion.button>
            ))}
          </motion.div>

          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
            {filteredInsights.map((insight) => (
              <motion.div key={insight.id} variants={hoverScale} className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={insight.type === "objection" ? "red" : insight.type === "buying-signal" || insight.type === "praise" ? "green" : "brand"}>
                      {insight.type}
                    </Badge>
                    <Badge>{insight.productArea}</Badge>
                  </div>
                  <p className="mt-2 font-medium text-slate-900">{insight.theme}</p>
                  <p className="mt-1 text-sm text-slate-500">{insight.detail}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xl font-semibold text-slate-900">{insight.frequency}</p>
                  <p className="text-xs text-slate-500">mentions</p>
                </div>
              </motion.div>
            ))}
            {filteredInsights.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No signals match the active filters.</p>
            )}
          </motion.div>
        </Card>

        <Card title="Win/loss learning loop" subtitle="Closed outcomes vs. open-deal watch items">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
            {patterns.map((pattern) => (
              <motion.div key={`${pattern.direction}-${pattern.pattern}`} variants={hoverScale} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{pattern.pattern}</p>
                  <Badge tone={pattern.direction === "win" ? "green" : pattern.direction === "loss" ? "red" : "amber"}>
                    {pattern.direction}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-slate-500">{pattern.evidence}</p>
                <p className="mt-3 text-sm text-slate-700">{pattern.action}</p>
              </motion.div>
            ))}
            {patterns.length === 0 && (
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-700">No patterns yet</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">Close deals in Pipeline or log customer objections to populate evidence-backed patterns.</p>
              </div>
            )}
          </motion.div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
