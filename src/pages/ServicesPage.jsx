import { useEffect, useState } from 'react';
import { Clock, MapPin, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { api } from '../services/api.js';
import { formatPKR } from '../utils/formatters.js';

export function ServicesPage() {
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const pillar = searchParams.get('pillar') || '';
  const area = searchParams.get('area') || '';

  const [queryInput, setQueryInput] = useState(q);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (pillar) params.set('pillar', pillar);
    if (area) params.set('area', area);

    api
      .get(`/services?${params.toString()}`)
      .then((res) => {
        if (active) setServices(res.data.services || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, pillar, area]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === 'pillar') next.delete('category');
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilter('q', queryInput.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="text-xs font-semibold text-[#059669]">Service Directory</div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Browse Home, Health & Education Services
          </h1>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search service..."
              className="rounded-xl border border-[#CBE7D8] bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#059669]"
            />
          </div>
          <select
            value={area}
            onChange={(e) => updateFilter('area', e.target.value)}
            className="rounded-xl border border-[#CBE7D8] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#059669]"
          >
            <option value="">All Areas</option>
            <option value="Karachi">Karachi</option>
            <option value="Gulshan-e-Iqbal">Gulshan-e-Iqbal</option>
            <option value="DHA Phase 6">DHA Phase 6</option>
            <option value="Lahore">Lahore</option>
            <option value="Gulberg">Gulberg</option>
            <option value="Islamabad">Islamabad</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#059669] text-white text-sm font-medium hover:bg-[#059669] transition-colors"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Interactive Segmented Pillar Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {['', 'Home', 'Health', 'Education', 'Other'].map((p) => (
          <button
            key={p || 'all'}
            type="button"
            onClick={() => updateFilter('pillar', p)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              pillar === p
                ? 'bg-[#059669] text-white'
                : 'bg-white border border-[#CBE7D8] text-slate-700 hover:border-slate-400'
            }`}
          >
            {p ? `${p} Services` : 'All Pillars'}
          </button>
        ))}

        <select
          value={category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="ml-auto rounded-xl border border-[#CBE7D8] bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="">All 14 Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.slug}>
              {language === 'ur' && cat.nameUr ? cat.nameUr : cat.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#CBE7D8] p-12 text-center space-y-3">
          <h3 className="font-semibold text-slate-900">No matching services found</h3>
          <p className="text-sm text-slate-500">Try clearing your area or search filter.</p>
          <button
            type="button"
            onClick={() => {
              setQueryInput('');
              setSearchParams({});
            }}
            className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden flex flex-col justify-between hover:border-[#059669] transition-colors"
            >
              <div>
                <div className="h-44 overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={svc.imageUrl}
                    alt={svc.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={svc.category?.name}
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-slate-500">
                    {language === 'ur' && svc.category?.nameUr ? svc.category.nameUr : svc.category?.name}
                    {' · '}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {svc.durationMinutes}m
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {language === 'ur' && svc.titleUr ? svc.titleUr : svc.title}
                  </h2>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {language === 'ur' && svc.descriptionUr ? svc.descriptionUr : svc.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                    <MapPin className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                    <span className="truncate">{svc.areas?.join(', ')}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="font-mono-tabular text-base font-bold text-[#059669]">
                  {formatPKR(svc.basePrice)}
                </span>
                <Link
                  to={`/services/${svc.slug}`}
                  className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#059669] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Select Provider
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
