export function AdminSettingsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">Platform Architecture & Safeguards</h2>
        <div className="divide-y divide-slate-100 text-xs">
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Real-Time Update Engine</span>
            <span className="font-semibold text-[#059669]">Smart Polling (REST + Visibility Pause + Exponential Backoff)</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Socket.IO / WebSockets</span>
            <span className="font-semibold text-slate-900">Intentionally Disabled</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Active Booking Sync Cadence</span>
            <span className="font-mono-tabular font-semibold">3.5s</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Provider Job Alert Cadence</span>
            <span className="font-mono-tabular font-semibold">6.0s</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Notification Sync Cadence</span>
            <span className="font-mono-tabular font-semibold">8.0s</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Admin Overview Cadence</span>
            <span className="font-mono-tabular font-semibold">30.0s</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Wallet Payment Mode</span>
            <span className="font-semibold text-amber-700">Simulated (Idempotency Key + Atomic Balance Check)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
