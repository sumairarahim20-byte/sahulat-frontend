import { useEffect, useState } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { toast } from 'sonner';
import { StatusText } from '../../components/StatusText.jsx';
import { api, API_BASE_URL, extractErrorMessage, getApiAccessToken } from '../../services/api.js';

export function AdminProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadProviders = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'All' ? `?status=${statusFilter}` : '';
      const { data } = await api.get(`/admin/providers${params}`);
      setProviders(data.providers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleDecision = async (id, decision) => {
    try {
      await api.patch(`/admin/providers/${id}/verify`, {
        decision,
        rejectionReason: decision === 'Rejected' ? 'Incomplete or unclear verification documents.' : '',
      });
      toast.success(`Provider verification ${decision}.`);
      await loadProviders();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const downloadPrivateDoc = async (providerUserId, doc) => {
    try {
      const res = await fetch(`${API_BASE_URL}/providers/${providerUserId}/documents/${doc._id}`, {
        headers: { Authorization: `Bearer ${getApiAccessToken()}` },
      });
      if (!res.ok) throw new Error('Could not fetch private document.');
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const json = await res.json();
        toast.info(`Cloudinary Asset: ${json.document?.originalName}`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.originalName;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Provider Verification & Roster</h2>
          <p className="text-xs text-slate-500">Review CNIC documents and approve or reject applications.</p>
        </div>
        <div className="flex gap-1 bg-white border border-[#CBE7D8] p-1 rounded-xl">
          {['All', 'Pending', 'Approved', 'Rejected'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                statusFilter === s ? 'bg-[#059669] text-white' : 'text-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      ) : (
        <div className="space-y-4">
          {providers.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="font-display text-lg font-bold text-slate-900">{p.businessName}</h3>
                  <StatusText status={p.verificationStatus} />
                </div>
                <div className="text-xs text-slate-600">
                  {p.user?.name} ({p.user?.email}) · CNIC: <span className="font-mono-tabular">{p.cnicMasked || 'Not provided'}</span> · {p.city}
                </div>
                <div className="text-xs text-slate-500">
                  Areas: {p.operatingAreas?.join(', ')} · Rating {(p.averageRating || 0).toFixed(2)} ({p.reviewCount} reviews)
                </div>

                {p.documents?.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {p.documents.map((doc) => (
                      <button
                        key={doc._id}
                        type="button"
                        onClick={() => downloadPrivateDoc(p.user?._id || p.user, doc)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-800"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#059669]" />
                        <span>{doc.docType}: {doc.originalName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {p.verificationStatus !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => handleDecision(p._id, 'Approved')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                )}
                {p.verificationStatus !== 'Rejected' && (
                  <button
                    type="button"
                    onClick={() => handleDecision(p._id, 'Rejected')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
