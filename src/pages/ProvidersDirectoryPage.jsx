import { useEffect, useState } from 'react';
import { MapPin, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { formatPKR } from '../utils/formatters.js';

export function ProvidersDirectoryPage() {
  const [providers, setProviders] = useState([]);
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = city ? `?city=${encodeURIComponent(city)}` : '';
    api
      .get(`/providers${params}`)
      .then((res) => {
        if (active) setProviders(res.data.providers || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [city]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#059669]">Verified Workforce</div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            CNIC-Verified Sahulat Providers
          </h1>
        </div>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-xl border border-[#CBE7D8] bg-white px-4 py-2 text-sm"
        >
          <option value="">All Cities</option>
          <option value="Karachi">Karachi</option>
          <option value="Lahore">Lahore</option>
          <option value="Islamabad">Islamabad</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {providers.map((prov) => (
            <div key={prov._id} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                    <ShieldCheck className="h-4 w-4" /> Verified
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-slate-900">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                    {(prov.averageRating || 0).toFixed(2)} ({prov.reviewCount})
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">{prov.businessName}</h2>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {prov.user?.name} · {prov.experienceYears} yrs · {prov.completedJobsCount} completed jobs
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{prov.bio}</p>

                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                  <span className="truncate">{prov.operatingAreas?.join(', ')}</span>
                </div>
              </div>

              {prov.services?.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500">Offered Services</div>
                  {prov.services.slice(0, 2).map((svc) => (
                    <Link
                      key={svc._id}
                      to={`/book/${svc._id}?providerId=${prov.user?._id}`}
                      className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-[#ECFDF5] transition-colors"
                    >
                      <span className="font-medium text-slate-800 truncate">{svc.title}</span>
                      <span className="font-mono-tabular font-semibold text-[#059669] ml-2 shrink-0">
                        {formatPKR(svc.basePrice)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
