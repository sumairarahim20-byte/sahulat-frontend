import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { api } from '../services/api.js';
import { formatPKR } from '../utils/formatters.js';

export function ServiceDetailsPage() {
  const { idOrSlug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/services/${idOrSlug}`)
      .then((res) => {
        if (active) setData(res.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!data?.service) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Service not found</h1>
        <Link to="/services" className="text-sm font-semibold text-[#059669] hover:underline">
          ← Back to Services
        </Link>
      </div>
    );
  }

  const { service, verifiedProviders = [] } = data;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <Link to="/services" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Services</span>
      </Link>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 min-h-[260px] bg-slate-100">
          <ResilientImage
            src={service.imageUrl}
            alt={service.title}
            className="w-full h-full object-cover"
            fallbackLabel={service.category?.name}
          />
        </div>
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#059669]">
              {service.category?.pillar} · {service.category?.name} · {service.durationMinutes} min
            </div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-slate-900">
              {service.title}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <MapPin className="h-4 w-4 text-[#059669]" />
              <span>Available in: {service.areas?.join(', ')}</span>
            </div>
          </div>

          <div className="pt-5 border-t border-[#CBE7D8] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">Standard Fixed Rate</div>
              <div className="font-mono-tabular text-2xl font-bold text-slate-900">
                {formatPKR(service.basePrice)}
              </div>
            </div>
            {verifiedProviders[0] && (
              <Link
                to={`/book/${service._id}?providerId=${verifiedProviders[0].user?._id}`}
                className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors"
              >
                Book Top Verified Provider
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Verified Providers Matching This Service */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Verified Specialists ({verifiedProviders.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Only CNIC-approved providers appear below and can accept bookings.
          </p>
        </div>

        {verifiedProviders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#CBE7D8] p-8 text-center text-sm text-slate-500">
            No verified providers are currently listed for this service.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {verifiedProviders.map((prov) => (
              <div
                key={prov._id}
                className="bg-white rounded-2xl border border-[#CBE7D8] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                        <ShieldCheck className="h-4 w-4" />
                        <span>CNIC Verified Provider</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
                        {prov.businessName}
                      </h3>
                      <div className="text-xs text-slate-500">
                        {prov.user?.name} · {prov.city} · {prov.experienceYears} yrs experience
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 font-mono-tabular text-sm font-bold text-slate-900">
                        <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                        <span>{(prov.averageRating || 0).toFixed(2)}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {prov.reviewCount} reviews · {prov.completedJobsCount} jobs
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{prov.bio}</p>

                  <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                    <span>Areas: {prov.operatingAreas?.join(', ')}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-mono-tabular text-sm font-bold text-slate-900">
                    {formatPKR(service.basePrice)}
                  </span>
                  <Link
                    to={`/book/${service._id}?providerId=${prov.user?._id}`}
                    className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#059669] text-white text-xs font-semibold transition-colors"
                  >
                    Book This Provider
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
