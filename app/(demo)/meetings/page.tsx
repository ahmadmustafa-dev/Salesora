import MeetingsClient from "@/components/MeetingsClient";

export default function Meetings() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Sell</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Meeting intelligence</h1>
        <p className="mt-2 text-sm text-slate-500">Log call summaries, keep transcript evidence visible, and push extracted voice-of-customer signals straight into deals and Insights.</p>
      </div>
      <MeetingsClient />
    </div>
  );
}
