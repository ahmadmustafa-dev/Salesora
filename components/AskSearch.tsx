"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Badge, Card } from "@/components/Card";
import { useDemoWorkspace } from "@/components/DemoWorkspaceProvider";
import Icon from "@/components/Icon";
import { searchEvidence, type EvidenceResult } from "@/lib/ask";
import { slideUp, hoverScale, listItem, staggerContainer } from "@/lib/animations";

const suggestions = [
  "Which deals have an integration concern?",
  "What is blocking the Cobalt deal?",
  "What customer pains keep coming up?",
  "Who are the high signal fintech leads?",
];

const sourceFilters: ("All" | EvidenceResult["type"])[] = ["All", "Deal", "Meeting", "Customer signal", "Lead"];

export default function AskSearch() {
  const { deals, meetings, leads } = useDemoWorkspace();
  const [question, setQuestion] = useState("");
  const [filterType, setFilterType] = useState<"All" | EvidenceResult["type"]>("All");
  const [results, setResults] = useState<EvidenceResult[]>([]);
  const [searched, setSearched] = useState(false);

  function runSearch(nextQuestion = question, nextFilter = filterType) {
    setQuestion(nextQuestion);
    setFilterType(nextFilter);
    setResults(searchEvidence(nextQuestion, { deals, meetings, leads }, nextFilter));
    setSearched(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch();
  }

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-5">
      <motion.div variants={slideUp} initial="hidden" animate="visible">
        <Card className="overflow-hidden">
          <div className="mx-auto max-w-3xl py-5 text-center sm:py-9">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <Icon name="ask" size={24} />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Ask Salesora</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Find the evidence behind your next move</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
              Searches your live workspace deals, meetings, customer signals, and leads — including anything you added this session.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row">
              <label className="sr-only" htmlFor="evidence-question">Ask about your pipeline</label>
              <input
                id="evidence-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about a deal, objection, lead, or customer need..."
                className="min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400"
              />
              <button type="submit" disabled={!question.trim()} className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50">
                Search evidence
              </button>
            </form>

            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-4 flex flex-wrap justify-center gap-1.5">
              {sourceFilters.map((type) => (
                <motion.button key={type} {...hoverScale} type="button" onClick={() => (searched ? runSearch(question, type) : setFilterType(type))} className={`rounded-full px-3 py-1 text-xs font-medium transition ${filterType === type ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {type}
                </motion.button>
              ))}
            </motion.div>

            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <motion.button key={suggestion} {...hoverScale} type="button" onClick={() => runSearch(suggestion, filterType)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 transition hover:border-brand-200 hover:text-brand-700">
                  {suggestion}
                </motion.button>
              ))}
            </motion.div>
          </div>
        </Card>
      </motion.div>

      <div role="status" aria-live="polite">
        {searched && (
          results.length ? (
            <motion.div variants={slideUp} initial="hidden" animate="visible">
              <Card title="Evidence found" subtitle={`${results.length} matching workspace record${results.length === 1 ? "" : "s"} · verify before acting`}>
                <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
                  {results.map((result) => (
                    <motion.article key={result.id} variants={hoverScale} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={result.type === "Meeting" ? "brand" : result.type === "Customer signal" ? "amber" : result.type === "Lead" ? "green" : "slate"}>
                              {result.type}
                            </Badge>
                            <p className="font-medium text-slate-900">{result.title}</p>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">{result.context}</p>
                        </div>
                        <Link href={result.href} className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800">
                          Open source <Icon name="arrowRight" size={14} />
                        </Link>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">{result.excerpt}</p>
                    </motion.article>
                  ))}
                </motion.div>
              </Card>
            </motion.div>
          ) : (
            <motion.div variants={slideUp} initial="hidden" animate="visible">
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
                <p className="text-sm font-medium text-slate-800">No matching evidence</p>
                <p className="mt-1 text-xs text-slate-500">Try a company name, deal stage, stakeholder, lead, or customer-signal theme.</p>
              </div>
            </motion.div>
          )
        )}
      </div>

      <motion.div variants={slideUp} initial="hidden" animate="visible">
        <Card title="Evidence, not guesswork" subtitle="How this workspace search works">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-3 sm:grid-cols-3">
            {[
              ["Grounded records", "Searches your current deals, meetings, customer signals, and leads."],
              ["Traceable sources", "Every result identifies its record type and links straight to the page."],
              ["Local deterministic search", "Runs locally with keyword matching; no external LLM key required."],
            ].map(([title, detail]) => (
              <motion.div key={title} variants={hoverScale} className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{detail}</p>
              </motion.div>
            ))}
          </motion.div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
