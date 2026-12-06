import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusText } from '../../components/StatusText.jsx';
import { useSmartPolling } from '../../hooks/useSmartPolling.js';
import { api } from '../../services/api.js';
import { formatPKR } from '../../utils/formatters.js';

const STATUS_TABS = ['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

export function CustomerBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('All');

  const { data, loading, error, lastSyncedAt, refreshNow } = useSmartPolling({
    intervalMs: 5000,
    deps: [statusFilter],
    fetcher: async ({ signal }) => {
      const params = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await api.get(`/bookings${params}`, { signal });
      return res.data;
    },
  });

  const bookings = data?.bookings || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#CBE7D8] p-1 rounded-xl">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-[#059669] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={refreshNow}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#CBE7D8] bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Sync Now{lastSyncedAt ? ` · ${new Date(lastSyncedAt).toLocaleTimeString()}` : ''}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading && bookings.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#CBE7D8] p-12 text-center space-y-3">
          <h3 className="font-semibold text-slate-900">No bookings in this view</h3>
          <p className="text-xs text-slate-500">Book a CNIC-verified specialist to track progress live.</p>
          <Link
            to="/services"
            className="inline-block px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold"
          >
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                  <th className="py-3.5 px-5">Tracking #</th>
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Provider</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-mono-tabular font-semibold text-slate-900">
                      {b.trackingNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">{b.service?.title}</div>
                      <div className="text-slate-500">{b.area}, {b.city}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{b.provider?.name}</td>
                    <td className="py-3.5 px-4 font-mono-tabular text-slate-600">
                      {b.bookingDate} · {b.bookingTime}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusText status={b.bookingStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-slate-900">
                      {formatPKR(b.price)}
                      <div className="text-[11px] font-normal text-slate-500">{b.paymentStatus}</div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/bookings/${b._id}`}
                        className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#059669] text-white font-semibold transition-colors whitespace-nowrap"
                      >
                        Track
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
