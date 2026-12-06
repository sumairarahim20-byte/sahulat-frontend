import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusText } from '../../components/StatusText.jsx';
import { api } from '../../services/api.js';
import { formatDateTime, formatPKR } from '../../utils/formatters.js';

export function PaymentHistoryPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments')
      .then((res) => setPayments(res.data.payments || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />;
  }

  return (
    <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#CBE7D8] flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">Payment History</h2>
          <p className="text-xs text-slate-500">All payments are simulated Sahulat Wallet records.</p>
        </div>
      </div>
      {payments.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">No payments recorded yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                <th className="py-3 px-5">Receipt #</th>
                <th className="py-3 px-4">Booking #</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Paid At</th>
                <th className="py-3 px-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-mono-tabular font-semibold text-slate-900">{p.receiptNumber}</td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-700">{p.booking?.trackingNumber}</td>
                  <td className="py-3 px-4 text-slate-800">{p.booking?.service?.title || '-'}</td>
                  <td className="py-3 px-4"><StatusText status={p.status} /></td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#059669]">
                    {formatPKR(p.amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-slate-500">
                    {formatDateTime(p.paidAt)}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <Link
                      to={`/receipts/${p._id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#059669] text-white font-semibold hover:bg-[#059669]"
                    >
                      QR Receipt
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
