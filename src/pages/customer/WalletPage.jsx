import { useEffect, useState } from 'react';
import { PlusCircle, Wallet as WalletIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext.jsx';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatDateTime, formatPKR } from '../../utils/formatters.js';

export function WalletPage() {
  const { setWalletBalance } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [creditAmount, setCreditAmount] = useState('5000');
  const [loading, setLoading] = useState(true);
  const [crediting, setCrediting] = useState(false);

  const loadWallet = async () => {
    try {
      const { data } = await api.get('/wallet');
      setWallet(data.wallet);
      setTransactions(data.transactions || []);
      setWalletBalance(data.wallet?.balance ?? 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDemoCredit = async (e) => {
    e.preventDefault();
    const num = Number(creditAmount);
    if (!Number.isFinite(num) || num <= 0) {
      toast.error('Enter a valid positive PKR amount.');
      return;
    }
    setCrediting(true);
    try {
      const { data } = await api.post('/wallet/credit', {
        amount: num,
        description: 'Demo Sahulat Wallet Top-up',
      });
      toast.success(`Added ${formatPKR(num)} demo credit.`);
      setWallet(data.wallet);
      setWalletBalance(data.wallet.balance);
      await loadWallet();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCrediting(false);
    }
  };

  if (loading) {
    return <div className="h-72 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Featured Royal Cobalt Wallet Card */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-7 shadow-[0_20px_44px_-16px_rgba(5,150,105,0.5)] flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-100">Sahulat Wallet (Simulated)</span>
            <WalletIcon className="h-5 w-5 text-emerald-100" />
          </div>
          <div>
            <div className="font-mono-tabular text-4xl font-extrabold tracking-tight">
              {formatPKR(wallet?.balance || 0)}
            </div>
            <div className="text-xs text-emerald-100/90 mt-2">
              All balances and transactions are simulated for hackathon demonstration. Negative balances are prevented atomically.
            </div>
          </div>
        </div>

        {/* Demo Credit Form */}
        <form
          onSubmit={handleDemoCredit}
          className="lg:col-span-7 bg-white rounded-3xl border border-[#CBE7D8] p-7 flex flex-col justify-between gap-4"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-[#052E16]">Add Demo Wallet Credit</h2>
            <p className="text-xs text-slate-500 mt-1">
              Top up your simulated Sahulat Wallet to test idempotent booking payments and refunds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[1000, 3000, 5000, 10000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCreditAmount(String(preset))}
                className="px-3 py-1.5 rounded-xl bg-[#F2FBF6] border border-[#CBE7D8] text-xs font-mono-tabular font-semibold text-[#052E16] hover:border-[#059669] hover:text-[#059669]"
              >
                +{formatPKR(preset)}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <input
              type="number"
              min="100"
              max="200000"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              className="flex-1 rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm font-mono-tabular focus:outline-none focus:border-[#059669] focus:bg-white"
            />
            <button
              type="submit"
              disabled={crediting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{crediting ? 'Crediting...' : 'Add Demo Credit'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-3xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6F5EC] flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#052E16]">Simulated Wallet Ledger</h3>
          <span className="text-xs text-slate-500 tabular-nums">{transactions.length} transactions</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6F5EC] text-[11px] font-semibold text-slate-400 bg-[#FAFBFD]">
                <th className="py-3 px-5">Reference</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Balance After</th>
                <th className="py-3 px-5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF9F2] text-xs">
              {transactions.map((tx) => (
                <tr key={tx._id} className="hover:bg-[#F4FCF8]">
                  <td className="py-3 px-5 font-mono-tabular text-slate-700">{tx.reference}</td>
                  <td className="py-3 px-4 font-semibold">
                    <span className={tx.type === 'Debit' ? 'text-rose-700' : 'text-[#059669]'}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{tx.description}</td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                    {tx.type === 'Debit' ? '-' : '+'}{formatPKR(tx.amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                    {formatPKR(tx.balanceAfter)}
                  </td>
                  <td className="py-3 px-5 text-right font-mono-tabular text-slate-500">
                    {formatDateTime(tx.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
