import { Badge, Card } from "@/components/Card";
import LeadExplorer from "@/components/LeadExplorer";

export default function Discover() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Find</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Discover accounts</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">Build a focused target list, add buyers, review fit signals, convert prospects into deals, or launch an outreach draft.</p>
        </div>
        <Badge tone="amber">Demo dataset · saved locally</Badge>
      </div>

      <LeadExplorer />

      <Card title="How to read this list" subtitle="Keep evidence and demo assumptions separate">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Signal score</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Illustrative priority score from sample data, not a live model-backed prediction.</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Profile status</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Sample firmographics are shown for product exploration. No external enrichment provider is connected.</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Local persistence</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Edits save in this browser session and reset anytime from Overview.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
