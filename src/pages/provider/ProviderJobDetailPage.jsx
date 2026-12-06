import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { StatusText } from '../../components/StatusText.jsx';
import { useBookingPolling } from '../../hooks/useSmartPolling.js';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatDateTime, formatPKR } from '../../utils/formatters.js';

const NEXT_STATUS = {
  Requested: 'Accepted',
  Accepted: 'On the way',
  'On the way': 'In Progress',
  'In Progress': 'Completed',
};

export function ProviderJobDetailPage() {
  const { id } = useParams();
  const { data, loading, refreshNow } = useBookingPolling(id, true);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const booking = data?.booking;
  const history = data?.history || [];

  const handleUpdate = async (status) => {
    setUpdating(true);
    try {
      await api.patch(`/bookings/${booking._id}/status`, {
        status,
        note: note.trim() || undefined,
      });
      toast.success(`Job status updated to ${status}`);
      setNote('');
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  if (loading && !booking) return <div className="h-72 rounded-2xl bg-slate-200 animate-pulse" />;
  if (!booking) return <div className="p-8 bg-white rounded-2xl border border-[#CBE7D8] text-sm">Job not found.</div>;

  const next = NEXT_STATUS[booking.bookingStatus];
  const hideCustomerPrivate = ['Requested', 'Cancelled'].includes(booking.bookingStatus);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white rounded-2xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono-tabular text-xs text-emerald-100">{booking.trackingNumber}</div>
          <h2 className="font-display text-2xl font-bold mt-1">{booking.service?.title}</h2>
          <div className="text-xs text-slate-300 mt-1">
            {booking.bookingDate} · {booking.bookingTime} · {formatPKR(booking.price)}
          </div>
        </div>
        <StatusText status={booking.bookingStatus} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">Job & Customer Details</h3>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <dt className="text-slate-500">Customer</dt>
              <dd className="font-semibold text-slate-900">{booking.customer?.name}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <dt className="text-slate-500">Phone</dt>
              <dd className="font-mono-tabular text-slate-800">
                {hideCustomerPrivate ? 'Unlocked after acceptance' : booking.customer?.phone}
              </dd>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <dt className="text-slate-500">Area & Address</dt>
              <dd className="text-right text-slate-800">
                {hideCustomerPrivate ? `${booking.area}, ${booking.city}` : `${booking.address} (${booking.area})`}
              </dd>
            </div>
            <div className="pt-2">
              <dt className="text-slate-500 mb-1">Description</dt>
              <dd className="text-slate-800 leading-relaxed">{booking.description}</dd>
            </div>
          </dl>

          {next && (
            <div className="pt-4 border-t border-[#CBE7D8] space-y-3">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional status note (e.g., En route with spare parts)..."
                className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2 text-xs"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdate(next)}
                  className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] disabled:opacity-60"
                >
                  Update Status → {next}
                </button>
                {['Requested', 'Accepted'].includes(booking.bookingStatus) && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleUpdate('Cancelled')}
                    className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                  >
                    Reject / Cancel
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">Append-Only Status Log</h3>
          <div className="space-y-3">
            {history.map((h) => (
              <div key={h._id} className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 last:border-0 text-xs">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#059669] mt-0.5 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">{h.newStatus}</div>
                    <div className="text-slate-500">{h.note}</div>
                  </div>
                </div>
                <div className="font-mono-tabular text-slate-500 shrink-0">{formatDateTime(h.timestamp)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
