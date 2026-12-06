import { useState } from 'react';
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

export function ProviderJobsPage() {
  const { data, loading, refreshNow } = useProviderJobPolling(true);
  const [filter, setFilter] = useState('All');

  const jobs = (data?.jobs || []).filter((j) => (filter === 'All' ? true : j.bookingStatus === filter));
  const isVerified = data?.profile?.verificationStatus === 'Approved';

  const advance = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      toast.success(`Updated to ${status}`);
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 bg-white border border-[#CBE7D8] p-1 rounded-xl w-fit">
        {['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              filter === s ? 'bg-[#059669] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#CBE7D8] p-10 text-center text-sm text-slate-500">
          No jobs match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job) => {
            const next = NEXT_STATUS[job.bookingStatus];
            return (
              <div key={job._id} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono-tabular text-xs font-bold text-[#059669]">
                      {job.trackingNumber}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                      {job.service?.title}
                    </h3>
                    <div className="text-xs text-slate-500">
                      Customer: {job.customer?.name} · {job.area}, {job.city}
                    </div>
                  </div>
                  <StatusText status={job.bookingStatus} />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="font-mono-tabular text-slate-600">
                    {job.bookingDate} · {job.bookingTime}
                  </span>
                  <span className="font-mono-tabular font-bold text-slate-900">
                    {formatPKR(job.price)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/provider/jobs/${job._id}`}
                    className="px-3.5 py-2 rounded-xl border border-[#CBE7D8] text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Job Details
                  </Link>
                  {next && isVerified && (
                    <button
                      type="button"
                      onClick={() => advance(job._id, next)}
                      className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857]"
                    >
                      Mark {next}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
