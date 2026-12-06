import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useParams } from 'react-router-dom';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatDateTime, formatPKR } from '../../utils/formatters.js';

export function ReceiptPage() {
  const { id } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/payments/receipt/${id}`)
      .then((res) => setReceipt(res.data.receipt))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="h-80 rounded-2xl bg-slate-200 animate-pulse" />;
  if (error) return <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-sm text-rose-700">{error}</div>;
  if (!receipt) return null;

  const publicUrl = `${window.location.origin}/track/${receipt.publicTrackingToken}`;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/payments" className="text-xs font-semibold text-slate-600 hover:text-slate-900">
          ← Back to Payment History
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print Receipt</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-6 flex items-center justify-between">
          <div>
            <div className="font-display text-xl font-bold">{receipt.brand}</div>
            <div className="text-xs text-emerald-100 mt-0.5">Official Simulated Payment Receipt</div>
          </div>
          <div className="text-right font-mono-tabular">
            <div className="text-xs text-slate-300">Receipt No.</div>
            <div className="text-base font-bold">{receipt.receiptNumber}</div>
          </div>
        </div>

        <div className="p-6 lg:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Booking Tracking #</span>
              <span className="font-mono-tabular font-bold text-slate-900">{receipt.bookingTrackingNumber}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Customer</span>
              <span className="font-semibold text-slate-900">{receipt.customer}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Provider</span>
              <span className="font-semibold text-slate-900">{receipt.provider}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Service</span>
              <span className="font-semibold text-slate-900">{receipt.service}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Transaction Reference</span>
              <span className="font-mono-tabular text-slate-800">{receipt.transactionReference}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Date & Status</span>
              <span className="font-semibold text-[#059669]">
                {formatDateTime(receipt.date)} · {receipt.paymentStatus}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-base">
              <span className="font-semibold text-slate-900">Amount Paid (Simulated)</span>
              <span className="font-mono-tabular font-bold text-[#059669]">{formatPKR(receipt.amount)}</span>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 border border-[#CBE7D8] text-center space-y-3">
            <QRCodeSVG value={publicUrl} size={136} bgColor="#F8FAFC" fgColor="#052E16" />
            <div className="text-[11px] text-slate-600 leading-snug">
              Scan to open privacy-safe public tracking
            </div>
            <Link
              to={`/track/${receipt.publicTrackingToken}`}
              className="text-xs font-semibold text-[#059669] hover:underline"
            >
              Open Public Tracker →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
