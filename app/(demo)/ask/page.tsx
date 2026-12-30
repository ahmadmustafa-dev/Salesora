import AskSearch from "@/components/AskSearch";

export default function Ask() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Memory</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Ask your deal context</h1>
          <p className="mt-2 text-sm text-slate-500">A searchable memory of what buyers said, what the team learned, what leads fit, and what needs attention.</p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">Local evidence demo</span>
      </div>
      <AskSearch />
    </div>
  );
}
