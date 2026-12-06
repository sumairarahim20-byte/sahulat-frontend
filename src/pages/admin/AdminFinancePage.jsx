import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { StatusText } from '../../components/StatusText.jsx';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatDateTime, formatPKR } from '../../utils/formatters.js';

export function AdminFinancePage() {
  const [wallets, setWallets] = useState([]);
  const [payments, setPayments] = useState([]);

  const load = async () => {
    const [wRes, pRes] = await Promise.all([api.get('/admin/wallets'), api.get('/admin/payments')]);
    setWallets(wRes.data.wallets || []);
    setPayments(pRes.data.payments || []);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleFreeze = async (walletId) => {
    try {
      await api.patch(`/admin/wallets/${walletId}/toggle-freeze`);
      toast.success('Wallet freeze status updated.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const creditWallet = async (userId) => {
    try {
      await api.post(`/admin/wallets/${userId}/credit`, {
        amount: 2500,
        description: 'Admin Demo Credit Grant',
      });
      toast.success('Credited PKR 2,500 demo funds.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBE7D8]">
          <h2 className="font-display text-base font-bold text-slate-900">Simulated Sahulat Wallets</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-right">Balance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {wallets.map((w) => (
                <tr key={w._id}>
                  <td className="py-3 px-5">
                    <div className="font-semibold text-slate-900">{w.user?.name}</div>
                    <div className="text-slate-500">{w.user?.email}</div>
                  </td>
                  <td className="py-3 px-4 capitalize">{w.user?.role}</td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#059669]">
                    {formatPKR(w.balance)}
                  </td>
                  <td className="py-3 px-4">
                    <span className={w.isFrozen ? 'text-rose-600 font-semibold' : 'text-[#059669] font-semibold'}>
                      {w.isFrozen ? 'Frozen' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => creditWallet(w.user?._id)}
                      className="px-3 py-1.5 rounded-lg bg-[#059669] text-white font-semibold"
                    >
                      +2,500 PKR
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFreeze(w._id)}
                      className="px-3 py-1.5 rounded-lg border border-[#CBE7D8] font-semibold"
                    >
                      {w.isFrozen ? 'Unfreeze' : 'Freeze'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBE7D8]">
          <h2 className="font-display text-base font-bold text-slate-900">Simulated Payments Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                <th className="py-3 px-5">Receipt #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-5 text-right">Paid At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 px-5 font-mono-tabular font-semibold">{p.receiptNumber}</td>
                  <td className="py-3 px-4">{p.customer?.name}</td>
                  <td className="py-3 px-4">{p.provider?.name}</td>
                  <td className="py-3 px-4"><StatusText status={p.status} /></td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold">{formatPKR(p.amount)}</td>
                  <td className="py-3 px-5 text-right font-mono-tabular text-slate-500">{formatDateTime(p.paidAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
