import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { StatusText } from '../../components/StatusText.jsx';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatPKR } from '../../utils/formatters.js';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
      const { data } = await api.get(`/admin/bookings${params}`);
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const adminCancel = async (id) => {
    try {
      await api.patch(`/bookings/${id}/status`, {
        status: 'Cancelled',
        note: 'Administrative cancellation',
      });
      toast.success('Booking cancelled by admin.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 bg-white border border-[#CBE7D8] p-1 rounded-xl w-fit">
        {['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              status === s ? 'bg-[#059669] text-white' : 'text-slate-600'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        {loading ? (
          <div className="h-48 bg-slate-100 animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                  <th className="py-3 px-5">Tracking #</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Provider</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-5 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 px-5 font-mono-tabular font-semibold">{b.trackingNumber}</td>
                    <td className="py-3 px-4">{b.service?.title}</td>
                    <td className="py-3 px-4">{b.customer?.name}</td>
                    <td className="py-3 px-4">{b.provider?.name}</td>
                    <td className="py-3 px-4"><StatusText status={b.bookingStatus} /></td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                      {formatPKR(b.price)} · {b.paymentStatus}
                    </td>
                    <td className="py-3 px-5 text-right">
                      {['Requested', 'Accepted', 'On the way'].includes(b.bookingStatus) && (
                        <button
                          type="button"
                          onClick={() => adminCancel(b._id)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                        >
                          Cancel
                        </button>
                      )}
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
