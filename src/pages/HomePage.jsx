import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Search, ShieldCheck, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { api } from '../services/api.js';
import { formatPKR } from '../utils/formatters.js';

export function HomePage() {
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [featuredServices, setFeaturedServices] = useState([]);
  const [trackingTokenInput, setTrackingTokenInput] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/services?featured=true&limit=4')
      .then((res) => {
        if (active) setFeaturedServices(res.data.services || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (cityFilter) params.set('area', cityFilter);
    navigate(`/services?${params.toString()}`);
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackingTokenInput.trim()) {
      navigate(`/track/${encodeURIComponent(trackingTokenInput.trim())}`);
    }
  };

  return (
    <div className="overflow-x-hidden">
      {/* Unconventional Floating Stage Hero inspired directly by image_a4555c71.png */}
      <section className="relative pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Typographic Column */}
          <div className="lg:col-span-5 space-y-7">
            <div className="flex items-center gap-3 text-xs font-semibold text-[#059669]">
              <span>Karachi · Lahore · Islamabad</span>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={toggleLanguage}
                className="underline underline-offset-4 hover:text-[#052E16] transition-colors"
              >
                {t('langSwitchLabel')}
              </button>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold leading-[1.03] tracking-tight text-[#052E16]">
              {t('heroTitle')}
            </h1>

            <p className="text-slate-600 text-base leading-relaxed max-w-md">
              {t('heroSubtitle')}
            </p>

            {/* Primary Cobalt Action + Unconventional Secondary Link */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold shadow-[0_12px_28px_-8px_rgba(5,150,105,0.55)] transition-all whitespace-nowrap"
              >
                <span>{t('exploreServices')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="px-5 py-3 text-sm font-semibold text-[#052E16] bg-white/90 border border-[#BDE8D0] rounded-full hover:border-[#059669] transition-colors whitespace-nowrap"
              >
                Become a Provider
              </Link>
            </div>

            {/* Clean Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="rounded-2xl bg-white border border-[#CBE7D8] shadow-[0_12px_32px_-12px_rgba(5,150,105,0.12)] p-2 flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-transparent pl-10 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="bg-[#F2FBF6] border border-[#D5EDE0] rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All Cities</option>
                <option value="Karachi">Karachi</option>
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
              </select>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#052E16] hover:bg-[#059669] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {t('searchBtn')}
              </button>
            </form>
          </div>

          {/* Right Unconventional Staggered Floating Cards Canvas (Inspired by image_a4555c71.png) */}
          <div className="lg:col-span-7 relative">
            <div className="grid grid-cols-12 gap-4 items-stretch">
              {/* Top Wide Architectural Media Frame */}
              <div className="col-span-12 sm:col-span-8 bg-white rounded-3xl p-2.5 border border-[#CBE7D8] shadow-[0_20px_50px_-15px_rgba(5,150,105,0.16)]">
                <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden bg-slate-100">
                  <ResilientImage
                    src="/assets/images/hero_sahulat_services_1796541883971.jpg"
                    alt="Sahulat verified specialist inspecting climate control unit"
                    className="w-full h-full object-cover"
                    fallbackLabel="Sahulat Marketplace"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#052E16]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs">
                    <span className="font-medium">Verified Home & Health Marketplace</span>
                    <span className="font-mono-tabular text-emerald-200">SH-2026</span>
                  </div>
                </div>
              </div>

              {/* Top Right Dark Contrast / Royal Cobalt Floating KPI Card */}
              <div className="col-span-12 sm:col-span-4 flex flex-col gap-4">
                <div className="flex-1 rounded-3xl bg-gradient-to-br from-[#10B981] to-[#059669] text-white p-5 shadow-[0_18px_40px_-12px_rgba(5,150,105,0.45)] flex flex-col justify-between">
                  <div className="text-[11px] font-medium text-emerald-100">Smart Polling Sync</div>
                  <div className="font-mono-tabular text-3xl font-extrabold tracking-tight my-2">
                    3–5s
                  </div>
                  <div className="text-[11px] text-emerald-100/90">
                    Live job updates without page refresh
                  </div>
                </div>

                <div className="rounded-3xl bg-[#052E16] text-white p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-emerald-300">
                    <span>CNIC Screened</span>
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="font-mono-tabular text-2xl font-bold mt-2">100%</div>
                </div>
              </div>

              {/* Bottom Offset Split Cards mimicking Seller Portal & Messages preview */}
              <div className="col-span-12 sm:col-span-7 bg-white rounded-3xl border border-[#CBE7D8] shadow-[0_20px_50px_-15px_rgba(5,150,105,0.12)] p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#052E16]">Live Lifecycle Flow</span>
                  <span className="text-emerald-600 font-semibold tabular-nums">Active · Karachi</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-xs bg-[#F1F5F9] px-3.5 py-2 text-slate-700">
                    Booking SH-2026-0001 requested for Inverter AC Master Wash
                  </div>
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-xs bg-[#D1FAE5] px-3.5 py-2 text-[#064E3B] font-medium">
                    Accepted · Technician on the way to Gulshan-e-Iqbal
                  </div>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-5 bg-white rounded-3xl border border-[#CBE7D8] shadow-[0_20px_50px_-15px_rgba(5,150,105,0.12)] p-5 flex flex-col justify-between">
                <div className="text-xs font-semibold text-slate-500">Regional Coverage</div>
                <div className="space-y-2.5 my-2 text-xs">
                  {[
                    { city: 'Karachi', share: '54%' },
                    { city: 'Lahore', share: '29%' },
                    { city: 'Islamabad', share: '17%' },
                  ].map((item) => (
                    <div key={item.city} className="flex items-center justify-between">
                      <span className="font-medium text-slate-800">{item.city}</span>
                      <span className="font-mono-tabular font-bold text-[#059669]">{item.share}</span>
                    </div>
                  ))}
                </div>
                <Link to="/providers" className="text-xs font-semibold text-[#059669] hover:underline inline-flex items-center gap-1">
                  <span>{t('verifiedPros')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Unconventional Staggered Service Pillars */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-semibold text-[#059669]">01. Everyday Pillars</div>
              <h2 className="font-display text-3xl font-bold text-[#052E16] mt-1">
                One hub for home, clinical, and tutor bookings
              </h2>
            </div>
            <Link to="/services" className="text-xs font-semibold text-[#059669] hover:underline">
              Explore all 14 categories →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Tall Anchor Card */}
            <Link
              to="/services?pillar=Home"
              className="lg:col-span-5 group bg-white rounded-3xl border border-[#CBE7D8] p-4 shadow-[0_14px_40px_-16px_rgba(5,150,105,0.12)] flex flex-col justify-between gap-4 hover:border-[#059669] transition-colors"
            >
              <div className="h-64 rounded-2xl overflow-hidden bg-slate-100">
                <ResilientImage
                  src="/assets/images/category_home_repair_1796541884217.jpg"
                  alt="Home Engineering & Repair"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  fallbackLabel="Home Engineering"
                />
              </div>
              <div className="px-2 pb-2 flex items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-tabular text-[#059669]">01 · Home</div>
                  <h3 className="font-display text-xl font-bold text-[#052E16] mt-0.5">
                    Electrical, Plumbing & AC
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Fixed upfront PKR rates with verified tools & workmanship.
                  </p>
                </div>
                <span className="h-10 w-10 rounded-full bg-[#ECFDF5] text-[#059669] group-hover:bg-[#059669] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>

            {/* Stacked Horizontal Editorial Cards */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {[
                {
                  num: '02 · Health',
                  title: 'Clinical Home Healthcare & Diagnostics',
                  desc: 'PMC-verified physicians, dentists, physiotherapists, and sterile blood sample collection at your doorstep.',
                  img: '/assets/images/category_healthcare_1796541885227.jpg',
                  href: '/services?pillar=Health',
                },
                {
                  num: '03 · Education & Tech',
                  title: 'Home Tutors, Online Mentors & IT Care',
                  desc: 'O/A-Level & FSc subject specialists alongside laptop SSD & network repair engineers.',
                  img: '/assets/images/category_education_tech_1796541884991.jpg',
                  href: '/services?pillar=Education',
                },
              ].map((card) => (
                <Link
                  key={card.num}
                  to={card.href}
                  className="group flex-1 bg-white rounded-3xl border border-[#CBE7D8] p-4 shadow-[0_14px_40px_-16px_rgba(5,150,105,0.1)] grid grid-cols-1 sm:grid-cols-12 gap-5 items-center hover:border-[#059669] transition-colors"
                >
                  <div className="sm:col-span-5 h-44 sm:h-full min-h-[160px] rounded-2xl overflow-hidden bg-slate-100">
                    <ResilientImage
                      src={card.img}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      fallbackLabel={card.title}
                    />
                  </div>
                  <div className="sm:col-span-7 px-2 space-y-3">
                    <div className="text-xs font-mono-tabular font-semibold text-[#059669]">{card.num}</div>
                    <h3 className="font-display text-xl font-bold text-[#052E16]">{card.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                      <span>Explore Services</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured MongoDB Services Row */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#059669]">02. Live Catalog</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#052E16] mt-1">
                Featured Fixed-Rate Services
              </h2>
            </div>
            <Link to="/services" className="text-xs font-semibold text-[#059669] hover:underline">
              View complete directory →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredServices.map((svc) => (
              <Link
                key={svc._id}
                to={`/services/${svc.slug}`}
                className="group bg-white rounded-3xl border border-[#CBE7D8] overflow-hidden shadow-[0_12px_32px_-14px_rgba(5,150,105,0.1)] hover:border-[#059669] transition-colors flex flex-col"
              >
                <div className="h-40 overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={svc.imageUrl}
                    alt={svc.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    fallbackLabel={svc.category?.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      {language === 'ur' && svc.category?.nameUr ? svc.category.nameUr : svc.category?.name}
                      {' · '}
                      <span className="tabular-nums">{svc.durationMinutes} min</span>
                    </div>
                    <h3 className="mt-1.5 font-semibold text-sm text-[#052E16] leading-snug">
                      {language === 'ur' && svc.titleUr ? svc.titleUr : svc.title}
                    </h3>
                  </div>
                  <div className="pt-3 border-t border-[#E6F5EC] flex items-center justify-between">
                    <span className="font-mono-tabular text-sm font-bold text-[#059669]">
                      {formatPKR(svc.basePrice)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      <span>Verified</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Floating Ice-Blue Public QR Tracker */}
          <div className="rounded-3xl bg-white border border-[#CBE7D8] shadow-[0_20px_50px_-18px_rgba(5,150,105,0.15)] p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Privacy-Safe Public QR Verification</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#052E16]">
                Track any Sahulat booking with its public receipt token.
              </h3>
              <p className="text-xs text-slate-600">
                Exposes only tracking number, category, general status, and permanent status timestamps — never private addresses, phone numbers, CNIC, or wallet data.
              </p>
            </div>
            <form onSubmit={handleTrackSubmit} className="lg:col-span-5 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={trackingTokenInput}
                onChange={(e) => setTrackingTokenInput(e.target.value)}
                placeholder="Paste public tracking token..."
                className="flex-1 rounded-xl bg-[#F2FBF6] border border-[#CBE7D8] px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] transition-colors whitespace-nowrap"
              >
                Track Status
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
