import { useEffect, useState } from 'react';
import { FileCheck2, ShieldCheck, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { StatusText } from '../../components/StatusText.jsx';
import { api, extractErrorMessage, getApiAccessToken, API_BASE_URL } from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

export function ProviderDocumentsPage() {
  const [profile, setProfile] = useState(null);
  const [docType, setDocType] = useState('cnic_front');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const loadProfile = async () => {
    const { data } = await api.get('/providers/me/profile');
    setProfile(data.profile);
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files.length) {
      toast.error('Please select a JPG, PNG, or PDF file (max 5MB).');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append('documents', file);
        formData.append('docTypes', docType);
      }
      await api.post('/providers/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Verification documents uploaded securely.');
      setFiles([]);
      await loadProfile();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleAuthorizedView = async (doc) => {
    try {
      const token = getApiAccessToken();
      const url = `${API_BASE_URL}/providers/${profile.user}/documents/${doc._id}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to authorize document download.');
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await res.json();
        toast.info(`Stored on Cloudinary: ${json.document?.originalName}`);
        return;
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = doc.originalName;
      a.click();
      URL.revokeObjectURL(objUrl);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl border border-[#CBE7D8] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-[#059669]" />
          <div>
            <div className="text-sm font-bold text-slate-900">Verification Status</div>
            <div className="text-xs text-slate-500">CNIC: {profile?.cnicMasked || 'Not submitted yet'}</div>
          </div>
        </div>
        <StatusText status={profile?.verificationStatus || 'Pending'} />
      </div>

      <form onSubmit={handleUpload} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">Upload Protected Verification Documents</h2>
        <p className="text-xs text-slate-500">
          Accepted formats: JPG, PNG, PDF (max 5MB). Files are protected and accessible only to you and authorized Sahulat Admins.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Document Category</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm bg-white"
            >
              <option value="cnic_front">CNIC Front</option>
              <option value="cnic_back">CNIC Back</option>
              <option value="identity">Identity Document</option>
              <option value="certificate">Professional Certificate</option>
              <option value="service_license">Service License</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select File(s)</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="w-full rounded-xl border border-[#CBE7D8] px-3 py-1.5 text-xs bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] disabled:opacity-60"
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Documents'}</span>
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBE7D8] font-display text-base font-bold text-slate-900">
          Uploaded Documents ({profile?.documents?.length || 0})
        </div>
        {!profile?.documents?.length ? (
          <div className="p-8 text-center text-xs text-slate-500">No documents uploaded yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {profile.documents.map((doc) => (
              <div key={doc._id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <FileCheck2 className="h-4 w-4 text-[#059669]" />
                  <div>
                    <div className="font-semibold text-slate-900">{doc.originalName}</div>
                    <div className="text-slate-500">
                      {doc.docType} · {(doc.size / 1024).toFixed(1)} KB · {doc.storageType} · {formatDateTime(doc.uploadedAt)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAuthorizedView(doc)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800"
                >
                  Download Verified File
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
