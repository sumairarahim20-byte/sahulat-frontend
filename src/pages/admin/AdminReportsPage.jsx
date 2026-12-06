import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { api, API_BASE_URL, getApiAccessToken } from '../../services/api.js';

const REPORT_TYPES = [
  { key: 'bookings', label: 'Bookings' },
  { key: 'payments', label: 'Payments' },
  { key: 'revenue', label: 'Revenue' },
  { key: 'providers', label: 'Provider Performance' },
  { key: 'customers', label: 'Customer Activity' },
  { key: 'categories', label: 'Service Categories' },
];

export function AdminReportsPage() {
  const [selectedType, setSelectedType] = useState('bookings');
  const [preview, setPreview] = useState({ title: '', headers: [], rows: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/reports/preview?type=${selectedType}`)
      .then((res) => setPreview(res.data))
      .finally(() => setLoading(false));
  }, [selectedType]);

  const downloadExport = async (format) => {
    try {
      const res = await fetch(`${API_BASE_URL}/reports/export/${format}?type=${selectedType}`, {
        headers: { Authorization: `Bearer ${getApiAccessToken()}` },
      });
      if (!res.ok) throw new Error(`Export ${format.toUpperCase()} failed`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sahulat-${selectedType}-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${selectedType} ${format.toUpperCase()} report.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 bg-white border border-[#CBE7D8] p-1 rounded-xl">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.key}
              type="button"
              onClick={() => setSelectedType(rt.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                selectedType === rt.key ? 'bg-[#059669] text-white' : 'text-slate-600'
              }`}
            >
              {rt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadExport('csv')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => downloadExport('pdf')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBE7D8] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">{preview.title || 'Report Preview'}</h2>
          <span className="text-xs text-slate-500 tabular-nums">{preview.rows?.length || 0} records</span>
        </div>

        {loading ? (
          <div className="h-56 bg-slate-100 animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                  {preview.headers?.map((h) => (
                    <th key={h} className="py-3 px-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {preview.rows?.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="py-3 px-4 whitespace-nowrap font-mono-tabular text-slate-700">
                        {String(cell ?? '-')}
                      </td>
                    ))}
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
