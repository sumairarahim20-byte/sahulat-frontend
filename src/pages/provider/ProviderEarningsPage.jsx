import { StatusText } from '../../components/StatusText.jsx';
import { useProviderJobPolling } from '../../hooks/useSmartPolling.js';
import { formatPKR } from '../../utils/formatters.js';

export function ProviderEarningsPage() {
  const { data, loading } = useProviderJobPolling(true);
  const stats = data?.stats || {};
  const completedJobs = (data?.jobs || []).filter((j) => j.bookingStatus === 'Completed');

  if (loading && !data) return <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-6">
          <div className="text-xs text-emerald-100">Paid Completed Earnings (Simulated)</div>
          <div className="font-mono-tabular text-3xl font-bold mt-2">{formatPKR(stats.totalEarnings || 0)}</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#CBE7D8] p-6">
          <div className="text-xs text-slate-500">Awaiting Customer Payment</div>
          <div className="font-mono-tabular text-3xl font-bold text-slate-900 mt-2">
            {formatPKR(stats.pendingPayout || 0)}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#CBE7D8] p-6">
          <div className="text-xs text-slate-500">Completed Jobs</div>
          <div className="font-mono-tabular text-3xl font-bold text-slate-900 mt-2">
            {completedJobs.length}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBE7D8] font-display text-base font-bold text-slate-900">
          Completed Job Earnings Breakdown
        </div>
        {completedJobs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No completed jobs yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                  <th className="py-3 px-5">Tracking #</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {completedJobs.map((job) => (
                  <tr key={job._id}>
                    <td className="py-3 px-5 font-mono-tabular font-semibold">{job.trackingNumber}</td>
                    <td className="py-3 px-4">{job.service?.title}</td>
                    <td className="py-3 px-4 font-mono-tabular">{job.bookingDate}</td>
                    <td className="py-3 px-4"><StatusText status={job.paymentStatus} /></td>
                    <td className="py-3 px-5 text-right font-mono-tabular font-bold text-[#059669]">
                      {formatPKR(job.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
