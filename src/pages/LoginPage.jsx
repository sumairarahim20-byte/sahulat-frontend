import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Box, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext.jsx';
import { extractErrorMessage } from '../services/api.js';

const DEMO_ACCOUNTS = [
  { label: 'Customer Demo', email: 'customer@sahulat.test', pass: 'Customer123!', role: 'Customer' },
  { label: 'Verified Provider', email: 'provider@sahulat.test', pass: 'Provider123!', role: 'Provider' },
  { label: 'Pending Provider', email: 'pending.provider@sahulat.test', pass: 'Provider123!', role: 'Pending' },
  { label: 'Admin Console', email: 'admin@sahulat.test', pass: 'Admin123!', role: 'Admin' },
];

export function LoginPage() {
  const { login, authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name}`);
      const destination =
        location.state?.from ||
        (user.role === 'admin' ? '/admin' : user.role === 'provider' ? '/provider' : '/bookings');
      navigate(destination, { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Invalid credentials'));
    }
  };

  const fillDemo = (demo) => {
    setValue('email', demo.email);
    setValue('password', demo.pass);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-10 px-6 flex items-center justify-center">
      <div className="w-full max-w-5xl bg-white rounded-[28px] border border-[#CBE7D8] shadow-[0_24px_60px_-20px_rgba(5,150,105,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Box className="h-4 w-4" />
              <span>Sahulat Platform Access</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold leading-tight">
              Sign in to manage bookings, jobs, and Sahulat Wallet.
            </h1>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Authenticated via JWT Bearer tokens held strictly in React memory with backend role verification across Customer, Provider, and Admin portals.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
              <ShieldCheck className="h-4 w-4" />
              <span>Quick Demo Credentials (One-Click Fill)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => fillDemo(demo)}
                  className="text-left p-3 rounded-2xl bg-white/12 border border-white/20 hover:bg-white/22 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-white">
                    <span>{demo.label}</span>
                    <span className="text-[10px] text-emerald-100">{demo.role}</span>
                  </div>
                  <div className="text-[11px] font-mono-tabular text-emerald-100 truncate mt-0.5">{demo.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white flex items-center justify-center p-8 lg:p-12">
          <div className="w-full max-w-md">
            <h2 className="font-display text-2xl font-bold text-[#052E16]">Sign In</h2>
            <p className="text-xs text-slate-500 mt-1">Enter your Sahulat account email and password.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                  placeholder="you@example.com"
                />
                {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  {...register('password', { required: 'Password is required' })}
                  className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                  placeholder="••••••••"
                />
                {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
              >
                {authLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E6F5EC] text-xs text-slate-600 flex items-center justify-between">
              <span>New to Sahulat?</span>
              <Link to="/register" className="font-semibold text-[#059669] hover:underline">
                Create an account →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
