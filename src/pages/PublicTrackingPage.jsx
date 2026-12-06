import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Search } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { StatusText } from '../components/StatusText.jsx';
import { api, extractErrorMessage } from '../services/api.js';
import { formatDateTime } from '../utils/formatters.js';

export function PublicTrackingPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [lookupInput, setLookupInput] = useState(token && token !== 'lookup' ? token : '');
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || token === 'lookup') {
      setTracking(null);
      setError('');
      return;
    }
    setLoading(true);
    setError('');
    api
      .get(`/public/track/${encodeURIComponent(token)}`)
      .then((res) => setTracking(res.data.tracking))
      .catch((err) => {
        setTracking(null);
        setError(extractErrorMessage(err, 'Tracking record not found.'));
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleLookup = (e) => {
    e.preventDefault();
    if (lookupInput.trim()) {
      navigate(`/track/${encodeURIComponent(lookupInput.trim())}`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
          <Lock className="h-3.5 w-3.5" />
          <span>Privacy-Safe Public QR Verification</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900">Public Booking Status</h1>
        <p className="text-sm text-slate-600">
          Displays only non-sensitive tracking number, category, general status, and permanent status timestamps. Personal addresses, CNIC, and wallet info are never exposed.
        </p>
      </div>

      <form onSubmit={handleLookup} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value)}
            placeholder="Enter public QR tracking token..."
            className="w-full rounded-xl border border-[#CBE7D8] bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#059669]"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-[#059669] transition-colors"
        >
          Lookup
        </button>
      </form>

      {loading && <div className="h-48 rounded-2xl bg-slate-200 animate-pulse" />}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {tracking && (
        <div className="bg-white rounded-2xl border border-[#CBE7D8] p-6 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#CBE7D8]">
            <div>
              <div className="font-mono-tabular text-xl font-bold text-slate-900">
                {tracking.trackingNumber}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {tracking.serviceCategory} · {tracking.serviceTitle}
              </div>
            </div>
            <StatusText status={tracking.generalStatus} />
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Permanent Status Timeline</h2>
            <div className="space-y-3">
              {tracking.history?.map((entry, idx) => (
                <div
                  key={`${entry.newStatus}-${idx}`}
                  className="flex items-start justify-between gap-4 py-3 border-b border-slate-100 last:border-0"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-4 w-4 text-[#059669] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{entry.newStatus}</div>
                      {entry.note && <div className="text-xs text-slate-500 mt-0.5">{entry.note}</div>}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular shrink-0">
                    {formatDateTime(entry.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
