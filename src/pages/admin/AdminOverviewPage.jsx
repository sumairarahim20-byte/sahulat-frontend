import { useState } from 'react';
import { MoreHorizontal, RefreshCw, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusText } from '../../components/StatusText.jsx';
import { useAdminStatsPolling } from '../../hooks/useSmartPolling.js';
import { formatPKR } from '../../utils/formatters.js';

export function AdminOverviewPage() {
  const { data, loading, lastSyncedAt, refreshNow } = useAdminStatsPolling(true);
  const [chartMode, setChartMode] = useState('revenue');

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 h-80 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />
          <div className="lg:col-span-5 h-80 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />
        </div>
        <div className="h-72 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />
      </div>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentBookings = data?.recentBookings || [];
  const areaRows = charts.bookingsByArea || [];
  const totalAreaCount = Math.max(1, areaRows.reduce((sum, r) => sum + (r.count || 0), 0));

  return (
    <div className="space-y-6">
      {/* Subtle Sync Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-500">
          Smart polling every 30s
          {lastSyncedAt ? ` · Last synced ${new Date(lastSyncedAt).toLocaleTimeString()}` : ''}
        </div>
        <button
          type="button"
          onClick={refreshNow}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBE7D8] bg-white text-xs font-semibold text-slate-700 hover:border-[#059669] hover:text-[#059669] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* Row 1: Unconventional Asymmetric Split matching Dashboard in reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left (7 cols): Overall Sales & Operations Spline Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#CBE7D8] shadow-[0_16px_40px_-18px_rgba(5,150,105,0.12)] p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Overall Simulated Revenue</div>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="font-mono-tabular text-3xl font-extrabold text-[#052E16]">
                  {formatPKR(stats.simulatedRevenue || 0)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 tabular-nums">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>{stats.paidTransactions || 0} settled</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-[#F2FBF6] border border-[#D5EDE0] p-1 rounded-xl">
              {[
                { key: 'revenue', label: 'Spline Trend' },
                { key: 'category', label: 'Category' },
                { key: 'status', label: 'Status' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setChartMode(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    chartMode === tab.key
                      ? 'bg-[#059669] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#052E16]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'revenue' ? (
                <AreaChart data={charts.revenueOverTime || []}>
                  <defs>
                    <linearGradient id="sahulatCobaltArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#059669" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFF2E8" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #CBE7D8',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fill="url(#sahulatCobaltArea)"
                    activeDot={{ r: 5, fill: '#059669', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              ) : chartMode === 'status' ? (
                <BarChart data={charts.bookingsByStatus || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFF2E8" />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#059669" radius={[8, 8, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart data={charts.bookingsByCategory || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFF2E8" />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#34D399" radius={[8, 8, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right (5 cols): Stacked Cobalt Hero Card + White KPI + Regional Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {/* Royal Cobalt Featured Card matching Total Sales in image */}
            <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-6 shadow-[0_18px_38px_-14px_rgba(5,150,105,0.5)] flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-emerald-100">Total Bookings</div>
                <div className="font-mono-tabular text-3xl font-extrabold mt-1.5">
                  {stats.totalBookings || 0}
                </div>
                <div className="text-xs text-emerald-100/90 mt-2 tabular-nums">
                  {stats.completedBookings || 0} completed · {stats.cancelledBookings || 0} cancelled
                </div>
              </div>
              <Link
                to="/admin/bookings"
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
                aria-label="Open bookings"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Link>
            </div>

            {/* Clean White Card matching Online Sessions in image */}
            <div className="rounded-3xl bg-white border border-[#CBE7D8] p-6 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500">Verified Providers</div>
                <div className="font-mono-tabular text-3xl font-extrabold text-[#052E16] mt-1.5">
                  {stats.verifiedProviders || 0}
                  <span className="text-base font-medium text-slate-400"> / {stats.totalProviders || 0}</span>
                </div>
                <div className="text-xs font-semibold text-amber-600 mt-2 tabular-nums">
                  {stats.pendingApplications || 0} pending CNIC review
                </div>
              </div>
              <Link
                to="/admin/providers"
                className="p-2 rounded-xl bg-[#F2FBF6] text-slate-500 hover:text-[#059669] transition-colors"
                aria-label="Review providers"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Regional Share Card matching Countries card in image */}
          <div className="flex-1 rounded-3xl bg-white border border-[#CBE7D8] p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#052E16]">Cities & Zones</div>
              <span className="text-[11px] font-medium text-slate-400">Share</span>
            </div>
            <div className="space-y-2.5">
              {areaRows.slice(0, 4).map((areaRow) => {
                const pct = Math.round(((areaRow.count || 0) / totalAreaCount) * 100);
                return (
                  <div key={areaRow.area} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{areaRow.area}</span>
                      <span className="font-mono-tabular font-bold text-[#059669]">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E6F6EE] overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#059669]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Selling Services Table + Soft Ice-Blue Account Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#CBE7D8] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6F5EC] flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#052E16]">Recent Bookings</h3>
            <Link to="/admin/bookings" className="text-xs font-semibold text-[#059669] hover:underline">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6F5EC] text-[11px] font-semibold text-slate-400 bg-[#FAFBFD]">
                  <th className="py-3 px-5">Tracking #</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF9F2] text-xs">
                {recentBookings.slice(0, 6).map((b) => (
                  <tr key={b._id} className="hover:bg-[#F4FCF8] transition-colors">
                    <td className="py-3.5 px-5 font-mono-tabular font-semibold text-[#052E16]">
                      {b.trackingNumber}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">{b.service?.title}</td>
                    <td className="py-3.5 px-4 text-slate-500">{b.city}</td>
                    <td className="py-3.5 px-4">
                      <StatusText status={b.bookingStatus} />
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono-tabular font-bold text-[#059669]">
                      {formatPKR(b.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Soft Ice-Blue Quick Actions Card */}
        <div className="lg:col-span-4 rounded-3xl bg-[#ECFDF5] border border-[#A7F3D0] p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="text-xs font-semibold text-[#059669]">Registered Accounts</div>
            <div className="font-mono-tabular text-4xl font-extrabold text-[#052E16] mt-2">
              {(stats.totalCustomers || 0) + (stats.totalProviders || 0)}
            </div>
            <div className="text-xs text-slate-600 mt-1">
              Active customers & providers across Pakistan
            </div>
          </div>

          <div className="space-y-3">
            <Link
              to="/admin/users"
              className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:border-[#059669] border border-[#CBE7D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-[#059669]" />
                <div>
                  <div className="text-xs font-semibold text-[#052E16]">Customers</div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {stats.totalCustomers || 0} accounts
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#059669]">Manage →</span>
            </Link>

            <Link
              to="/admin/providers"
              className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:border-[#059669] border border-[#CBE7D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                <div>
                  <div className="text-xs font-semibold text-[#052E16]">Pending Approvals</div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {stats.pendingApplications || 0} awaiting review
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#059669]">Review →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
