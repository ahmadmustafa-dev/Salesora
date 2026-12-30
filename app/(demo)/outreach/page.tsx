import { Card } from "@/components/Card";
import SequenceDraft from "@/components/SequenceDraft";

type OutreachPageProps = {
  searchParams: Promise<{ lead?: string }>;
};

export default async function Outreach({ searchParams }: OutreachPageProps) {
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Connect</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Outreach sequences</h1>
          <p className="mt-2 text-sm text-slate-500">Build, edit, copy, and track multi-channel outreach drafts across email, LinkedIn, phone, and tasks.</p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">Draft-only demo · nothing sent</span>
      </div>
      <SequenceDraft initialLeadId={params.lead} />
      <Card title="Cadence rationale" subtitle="Designed to reduce silence without creating noise">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            "Lead with a concrete value proposition tied to the buyer's signal.",
            "Switch to LinkedIn when email remains unanswered.",
            "Use a personal phone touch for senior buyers.",
            "End with a graceful closing message that keeps the door open.",
          ].map((item, i) => (
            <div key={item} className="rounded-lg bg-slate-50 p-4 text-sm">
              <span className="mr-2 font-semibold text-brand-600">{i + 1}</span>
              {item}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
