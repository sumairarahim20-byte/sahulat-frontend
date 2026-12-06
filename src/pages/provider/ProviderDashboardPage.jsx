import { RefreshCw, ShieldAlert, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { StatusText } from '../../components/StatusText.jsx';
import { useProviderJobPolling } from '../../hooks/useSmartPolling.js';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatPKR } from '../../utils/formatters.js';

const NEXT_STATUS = {
  Requested: 'Accepted',
  Accepted: 'On the way',
  'On the way': 'In Progress',
  'In Progress': 'Completed',
};

export function ProviderDashboardPage() {
  const { data, loading, lastSyncedAt, refreshNow } = useProviderJobPolling(true);

  const profile = data?.profile;
  const stats = data?.stats || {};
  const jobs = data?.jobs || [];

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(`Job updated to ${status}`);
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading && !data) {
    return <div className="h-80 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />;
  }

  const isVerified = profile?.verificationStatus === 'Approved';

  return (
    <div className="space-y-6">
      {/* Verification Status Banner */}
      <div
        className={`rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-4 ${
          isVerified
            ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#052E16]'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-center gap-3">
          {isVerified ? (
            <ShieldCheck className="h-6 w-6 text-[#059669] shrink-0" />
          ) : (
            <ShieldAlert className="h-6 w-6 text-amber-600 shrink-0" />
          )}
          <div>
            <div className="text-sm font-bold">
              {profile?.businessName || 'Provider Account'} · Verification: {profile?.verificationStatus || 'Pending'}
            </div>
            <div className="text-xs text-slate-600">
              {isVerified
                ? 'Verified Badge Active — New customer bookings appear automatically via 6s smart polling.'
                : profile?.rejectionReason || 'Complete your CNIC details and upload verification documents to receive jobs.'}
            </div>
          </div>
        </div>
        {!isVerified && (
          <Link
            to="/provider/documents"
            className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold"
          >
            Upload Verification Docs
          </Link>
        )}
      </div>

      {/* Cobalt + Crisp White KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-6 shadow-[0_18px_38px_-14px_rgba(5,150,105,0.45)] flex flex-col justify-between gap-4">
          <div className="text-xs text-emerald-100 font-medium">Simulated Earnings</div>
          <div className="font-mono-tabular text-3xl font-extrabold">{formatPKR(stats.totalEarnings || 0)}</div>
          <div className="text-xs text-emerald-100/90">
            Pending collection: {formatPKR(stats.pendingPayout || 0)}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#CBE7D8] p-6 flex flex-col justify-between gap-4">
          <div className="text-xs text-slate-500 font-medium">Active & New Requests</div>
          <div className="font-mono-tabular text-3xl font-extrabold text-[#052E16]">
            {(stats.requestedJobs || 0) + (stats.activeJobs || 0)}
          </div>
          <div className="text-xs text-[#059669] font-semibold">
            {stats.requestedJobs || 0} waiting acceptance · {stats.activeJobs || 0} active
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#CBE7D8] p-6 flex flex-col justify-between gap-4">
          <div className="text-xs text-slate-500 font-medium">Provider Rating & Jobs</div>
          <div className="flex items-baseline gap-2 font-mono-tabular text-3xl font-extrabold text-[#052E16]">
            <span>{(profile?.averageRating || 0).toFixed(2)}</span>
            <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-xs text-slate-500">
            {profile?.reviewCount || 0} reviews · {stats.completedJobs || 0} completed jobs
          </div>
        </div>
      </div>

      {/* Live Job Queue */}
      <div className="bg-white rounded-3xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6F5EC] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#052E16]">Live Job Queue</h2>
            <p className="text-xs text-slate-500">
              Auto-syncing every 6 seconds{lastSyncedAt ? ` · Updated ${new Date(lastSyncedAt).toLocaleTimeString()}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={refreshNow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBE7D8] text-xs font-semibold text-slate-700 hover:border-[#059669] hover:text-[#059669]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync Jobs</span>
          </button>
        </div>

        {jobs.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No jobs assigned yet. Incoming bookings will appear automatically here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6F5EC] text-[11px] font-semibold text-slate-400 bg-[#FAFBFD]">
                  <th className="py-3 px-5">Tracking #</th>
                  <th className="py-3 px-4">Service & Area</th>
                  <th className="py-3 px-4">Schedule</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF9F2] text-xs">
                {jobs.map((job) => {
                  const nextStatus = NEXT_STATUS[job.bookingStatus];
                  return (
                    <tr key={job._id} className="hover:bg-[#F4FCF8]">
                      <td className="py-3.5 px-5 font-mono-tabular font-semibold text-[#052E16]">
                        <Link to={`/provider/jobs/${job._id}`} className="hover:text-[#059669]">
                          {job.trackingNumber}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#052E16]">{job.service?.title}</div>
                        <div className="text-slate-500">{job.area}, {job.city} · {job.customer?.name}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-slate-600">
                        {job.bookingDate} · {job.bookingTime}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusText status={job.bookingStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#059669]">
                        {formatPKR(job.price)}
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                        {nextStatus && isVerified && (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(job._id, nextStatus)}
                            className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold"
                          >
                            Mark {nextStatus}
                          </button>
                        )}
                        {['Requested', 'Accepted'].includes(job.bookingStatus) && (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(job._id, 'Cancelled')}
                            className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
