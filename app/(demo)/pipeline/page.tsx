import PipelineClient from "@/components/PipelineClient";

export default function Pipeline() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Manage</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Pipeline health</h1>
        <p className="mt-2 text-sm text-slate-500">Switch between risk-scored cards and a stage board. Edit stages, buying committee coverage, next steps, and objections live.</p>
      </div>
      <PipelineClient />
    </div>
  );
}
