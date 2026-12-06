import { useState } from 'react';
import {
  Activity,
  Bell,
  Box,
  Briefcase,
  Calendar,
  CreditCard,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Star,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useNotificationPolling } from '../hooks/useSmartPolling.js';

function getNavSections(role) {
  if (role === 'admin') {
    return [
      {
        heading: 'Operations',
        items: [
          { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
          { to: '/admin/providers', label: 'Verification', icon: ShieldCheck },
          { to: '/admin/bookings', label: 'Bookings', icon: Calendar },
          { to: '/admin/catalog', label: 'Listings', icon: FolderKanban },
          { to: '/admin/finance', label: 'Billing & Wallets', icon: Wallet },
          { to: '/admin/reports', label: 'Reports & Exports', icon: FileText },
        ],
      },
      {
        heading: 'Community',
        items: [
          { to: '/admin/users', label: 'Users', icon: Users },
          { to: '/admin/reviews', label: 'Reviews', icon: Star },
          { to: '/admin/notifications', label: 'Messages & Alerts', icon: Bell },
        ],
      },
      {
        heading: 'System',
        items: [{ to: '/admin/settings', label: 'Settings', icon: Settings }],
      },
    ];
  }
  if (role === 'provider') {
    return [
      {
        heading: 'Provider Manager',
        items: [
          { to: '/provider', label: 'Dashboard', icon: LayoutDashboard, end: true },
          { to: '/provider/jobs', label: 'Orders & Jobs', icon: Briefcase },
          { to: '/provider/availability', label: 'Availability', icon: Calendar },
          { to: '/provider/documents', label: 'Verification Docs', icon: ShieldCheck },
          { to: '/provider/onboarding', label: 'Service Listings', icon: FolderKanban },
          { to: '/provider/earnings', label: 'Earnings', icon: Wallet },
          { to: '/provider/notifications', label: 'Messages & Alerts', icon: Bell },
        ],
      },
      {
        heading: 'Account',
        items: [
          { to: '/provider/reviews', label: 'Reviews', icon: Star },
          { to: '/provider/profile', label: 'Profile', icon: User },
        ],
      },
    ];
  }
  return [
    {
      heading: 'Customer Portal',
      items: [
        { to: '/bookings', label: 'My Bookings', icon: Calendar },
        { to: '/services', label: 'Browse Services', icon: Activity },
        { to: '/wallet', label: 'Sahulat Wallet', icon: Wallet },
        { to: '/payments', label: 'Invoices & Receipts', icon: CreditCard },
        { to: '/notifications', label: 'Messages & Alerts', icon: Bell },
      ],
    },
    {
      heading: 'Account & Support',
      items: [
        { to: '/reviews', label: 'My Reviews', icon: Star },
        { to: '/profile', label: 'Profile', icon: User },
        { to: '/help', label: 'Help Center', icon: HelpCircle },
      ],
    },
  ];
}

export function DashboardLayout({ title, primaryAction }) {
  const { user, logout } = useAuth();
  const { toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: notifData } = useNotificationPolling(Boolean(user));
  const unreadCount = notifData?.unreadCount ?? 0;

  const sections = getNavSections(user?.role || 'customer');
  const notificationsRoute =
    user?.role === 'admin'
      ? '/admin/notifications'
      : user?.role === 'provider'
        ? '/provider/notifications'
        : '/notifications';

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (user?.role === 'customer') {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else if (user?.role === 'admin') {
      navigate(`/admin/users?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/provider/jobs');
    }
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full text-slate-700 px-4 py-6 select-none">
      {/* Cobalt 3D Portal Brand Lockup matching Seller Portal in screenshot */}
      <div className="flex items-center justify-between px-2 mb-6">
        <Link to="/" className="flex items-center gap-2.5 text-[#052E16]">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#064E3B] to-[#059669] text-white flex items-center justify-center shadow-sm">
            <Box className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-extrabold tracking-tight">{t('brand')}</div>
            <div className="text-[11px] font-medium text-slate-500 capitalize">
              {user?.role || 'Customer'} Portal
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-slate-800"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Crisp Light Search Input */}
      <form onSubmit={handleSearch} className="mb-5">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-xl bg-[#F2FBF6] border border-[#D5EDE0] pl-8 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
          />
        </div>
      </form>

      {/* Grouped Navigation Sections matching Screenshot */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1">
        {sections.map((section) => (
          <div key={section.heading} className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400">
              {section.heading}
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isNotif = item.to === notificationsRoute;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#ECFDF5] text-[#064E3B] font-semibold'
                        : 'text-slate-600 hover:bg-[#F2FBF6] hover:text-[#052E16]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#059669]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {isNotif && unreadCount > 0 && (
                        <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-[#059669] text-white tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Language & Account Card */}
      <div className="pt-4 mt-4 border-t border-[#DFF2E8] space-y-3">
        <button
          type="button"
          onClick={toggleLanguage}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-600 bg-[#F2FBF6] hover:bg-[#ECFDF5] transition-colors"
        >
          <span>Language / زبان</span>
          <span className="font-semibold text-[#059669]">{t('langSwitchLabel')}</span>
        </button>

        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 truncate">{user?.name}</div>
            <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title={t('signOut')}
            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E3F5EB] via-[#EFFAF4] to-[#DAF2E5] p-0 lg:p-5 flex justify-center">
      {/* Floating Crisp White Portal Frame matching reference image */}
      <div className="w-full max-w-[1440px] bg-white/95 lg:rounded-[28px] border border-[#CBE7D8] shadow-[0_24px_60px_-20px_rgba(5,150,105,0.14)] flex overflow-hidden min-h-[calc(100vh-2.5rem)]">
        {/* Clean White Left Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#DFF2E8]">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-72 bg-white h-full shadow-2xl">{sidebarContent}</div>
            <div className="flex-1 bg-slate-900/30 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          </div>
        )}

        {/* Main Workspace Canvas */}
        <div className="flex-1 min-w-0 bg-[#FAFBFD] flex flex-col">
          <header className="bg-white/90 backdrop-blur border-b border-[#DFF2E8] px-5 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="font-display text-lg lg:text-xl font-bold text-[#052E16] truncate">
                {title || 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={notificationsRoute}
                className="relative p-2.5 rounded-xl border border-[#D5EDE0] bg-white text-slate-600 hover:text-[#059669] hover:border-[#059669] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#059669] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
              {primaryAction || (
                <Link
                  to="/services"
                  className="px-4 py-2 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-full transition-colors whitespace-nowrap"
                >
                  Browse Services
                </Link>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-5 lg:p-8">
            <div className="max-w-6xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
