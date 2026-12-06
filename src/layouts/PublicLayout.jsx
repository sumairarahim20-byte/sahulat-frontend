import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      let res = await fetch('/api/download-zip');
      if (!res.ok) {
        res = await fetch('/Sahulat-FemHack-2026.zip');
      }
      if (!res.ok) throw new Error('Archive unavailable in this deployment.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Sahulat-FemHack-2026.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Sahulat-FemHack-2026.zip downloaded.');
    } catch (err) {
      toast.error(err?.message || 'Unable to download ZIP archive.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const dashboardHref =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'provider'
        ? '/provider'
        : '/bookings';

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3FBF7] via-[#E1F5EA] to-[#F6FCF9] text-[#052E16]">
      {/* Strict 3-zone Top Bar Contract — Ice Glassmorphic Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#CBE7D8]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-display text-xl font-extrabold tracking-tight text-[#052E16] whitespace-nowrap shrink-0"
          >
            {t('brand')}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <Link to="/services" className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0">
              {t('navServices')}
            </Link>
            <Link to="/providers" className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0">
              {t('navProviders')}
            </Link>
            <Link to="/help" className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0">
              {t('navHowItWorks')}
            </Link>
            <Link to="/track/lookup" className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0">
              {t('navTrack')}
            </Link>
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <Link
              to={isAuthenticated ? dashboardHref : '/login'}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-full shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? t('dashboard') : t('signIn')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-slate-700 hover:text-[#059669]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#CBE7D8] bg-white px-6 py-4 space-y-3">
            <Link to="/services" onClick={() => setMobileMenuOpen(false)} className="block text-sm text-slate-700">
              {t('navServices')}
            </Link>
            <Link to="/providers" onClick={() => setMobileMenuOpen(false)} className="block text-sm text-slate-700">
              {t('navProviders')}
            </Link>
            <Link to="/help" onClick={() => setMobileMenuOpen(false)} className="block text-sm text-slate-700">
              {t('navHowItWorks')}
            </Link>
            <Link to="/track/lookup" onClick={() => setMobileMenuOpen(false)} className="block text-sm text-slate-700">
              {t('navTrack')}
            </Link>
            <Link
              to={isAuthenticated ? dashboardHref : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-block px-4 py-2 text-xs font-semibold text-white bg-[#059669] rounded-full"
            >
              {isAuthenticated ? t('dashboard') : t('signIn')}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white/90 border-t border-[#CBE7D8] text-slate-600">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="font-display text-lg font-bold text-[#052E16]">{t('brand')}</div>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              {t('tagline')} — Connecting households in Karachi, Lahore, and Islamabad with CNIC-verified home repair, medical, and education professionals.
            </p>
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#059669] bg-[#ECFDF5] rounded-lg hover:bg-[#D1FAE5] transition-colors"
            >
              Switch Language: {t('langSwitchLabel')}
            </button>
          </div>
          <div className="space-y-2 text-sm">
            <div className="text-[#052E16] font-semibold">Marketplace</div>
            <Link to="/services" className="block hover:text-[#059669]">Services Catalog</Link>
            <Link to="/providers" className="block hover:text-[#059669]">Verified Providers</Link>
            <Link to="/track/lookup" className="block hover:text-[#059669]">Public Booking Tracker</Link>
            <Link to="/help" className="block hover:text-[#059669]">Help & FAQ</Link>
          </div>
          <div className="space-y-2 text-sm">
            <div className="text-[#052E16] font-semibold">Portals</div>
            <Link to="/login" className="block hover:text-[#059669]">Sign In</Link>
            <Link to="/register" className="block hover:text-[#059669]">Customer & Provider Signup</Link>
            <Link to="/wallet" className="block hover:text-[#059669]">Sahulat Wallet (Demo)</Link>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="inline-flex items-center gap-1.5 font-medium text-[#059669] hover:underline disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloadingZip ? 'Preparing ZIP...' : 'Download Project ZIP'}</span>
            </button>
          </div>
        </div>
        <div className="border-t border-[#DFF2E8] py-4 px-6 text-xs text-slate-500 max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>© 2026 Sahulat · Saylani IT FemHack 2026</span>
          <span>Karachi · Lahore · Islamabad</span>
        </div>
      </footer>
    </div>
  );
}
