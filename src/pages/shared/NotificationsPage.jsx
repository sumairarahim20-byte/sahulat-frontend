import { useMemo, useState } from 'react';
import { Bell, CheckCheck, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotificationPolling } from '../../hooks/useSmartPolling.js';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

export function NotificationsPage() {
  const { user } = useAuth();
  const { data, loading, refreshNow } = useNotificationPolling(true);
  const [filterTab, setFilterTab] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount ?? 0;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filterTab === 'unread' && n.isRead) return false;
      if (searchText.trim()) {
        const needle = searchText.trim().toLowerCase();
        return (
          n.title?.toLowerCase().includes(needle) ||
          n.message?.toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [notifications, filterTab, searchText]);

  const activeItem =
    filtered.find((n) => n._id === selectedId) || filtered[0] || null;

  const markOneRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      toast.success('All notifications marked as read.');
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const bookingLink = (bookingId) => {
    if (!bookingId) return null;
    if (user?.role === 'provider') return `/provider/jobs/${bookingId}`;
    if (user?.role === 'admin') return '/admin/bookings';
    return `/bookings/${bookingId}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#052E16]">Messages & Alerts</h2>
          <p className="text-xs text-slate-500">
            Persisted in MongoDB and synced automatically every 8 seconds · {unreadCount} unread
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshNow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBE7D8] bg-white text-xs font-semibold text-slate-700 hover:border-[#059669]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {loading && notifications.length === 0 ? (
        <div className="h-80 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#CBE7D8] p-12 text-center text-sm text-slate-500">
          No notifications yet.
        </div>
      ) : (
        /* Unconventional Split-Pane Messages Layout matching center panel in image_a4555c71.png */
        <div className="bg-white rounded-3xl border border-[#CBE7D8] shadow-[0_16px_40px_-18px_rgba(5,150,105,0.12)] grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-[460px]">
          {/* Left Thread List */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#DFF2E8] flex flex-col">
            <div className="p-4 space-y-3 border-b border-[#E6F5EC]">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search alerts..."
                  className="w-full rounded-xl bg-[#F2FBF6] border border-[#D5EDE0] pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {[
                  { key: 'all', label: `All (${notifications.length})` },
                  { key: 'unread', label: `Unread (${unreadCount})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterTab(tab.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      filterTab === tab.key
                        ? 'bg-[#ECFDF5] text-[#059669]'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 divide-y divide-[#EDF9F2] overflow-y-auto max-h-[420px]">
              {filtered.map((n) => {
                const isSelected = activeItem?._id === n._id;
                return (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => setSelectedId(n._id)}
                    className={`w-full text-left p-4 flex items-start justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#ECFDF5]'
                        : n.isRead
                          ? 'bg-white hover:bg-[#F4FCF8]'
                          : 'bg-[#F2FBF6] hover:bg-[#ECFDF5]'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#059669] shrink-0" />}
                        <span className="text-xs font-bold text-[#052E16] truncate">{n.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{n.message}</p>
                    </div>
                    <span className="text-[10px] font-mono-tabular text-slate-400 shrink-0">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Message Bubble Preview Pane */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-[#FAFBFD]">
            {activeItem ? (
              <>
                <div className="px-6 py-4 bg-white border-b border-[#DFF2E8] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0">
                      <Bell className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-[#052E16]">{activeItem.title}</div>
                      <div className="text-[11px] font-mono-tabular text-slate-400">
                        {formatDateTime(activeItem.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!activeItem.isRead && (
                      <button
                        type="button"
                        onClick={() => markOneRead(activeItem._id)}
                        className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold"
                      >
                        Mark Read
                      </button>
                    )}
                    {bookingLink(activeItem.relatedBooking?._id || activeItem.relatedBooking) && (
                      <Link
                        to={bookingLink(activeItem.relatedBooking?._id || activeItem.relatedBooking)}
                        className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] text-xs font-semibold"
                      >
                        Open Booking →
                      </Link>
                    )}
                  </div>
                </div>

                <div className="flex-1 p-6 space-y-4">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-xs bg-white border border-[#CBE7D8] px-4 py-3 text-xs text-slate-700 leading-relaxed shadow-2xs">
                    {activeItem.message}
                  </div>
                  <div className="ml-auto max-w-[78%] rounded-2xl rounded-tr-xs bg-[#D1FAE5] px-4 py-3 text-xs text-[#064E3B] font-medium">
                    Delivered to {user?.name} via Sahulat REST Smart Polling ({activeItem.isRead ? 'Read' : 'Unread'})
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-10 text-xs text-slate-400">
                Select an alert thread from the left to inspect its details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
