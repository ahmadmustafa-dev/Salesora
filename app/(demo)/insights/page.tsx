import InsightsClient from "@/components/InsightsClient";

export default function Insights() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Learn</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Customer intelligence</h1>
        <p className="mt-2 text-sm text-slate-500">Turn recurring customer language into product and deal actions, with closed win/loss evidence kept distinct from open watch items.</p>
      </div>
      <InsightsClient />
    </div>
  );
}
