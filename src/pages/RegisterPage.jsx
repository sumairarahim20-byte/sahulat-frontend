import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext.jsx';
import { extractErrorMessage } from '../services/api.js';

export function RegisterPage() {
  const { register: registerUser, authLoading } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: 'customer',
      city: 'Karachi',
      preferredLanguage: 'en',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    try {
      const user = await registerUser(values);
      toast.success('Account created successfully.');
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'provider') navigate('/provider/onboarding');
      else navigate('/services');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white rounded-[28px] border border-[#CBE7D8] shadow-[0_24px_60px_-20px_rgba(5,150,105,0.16)] p-8">
        <div className="text-xs font-semibold text-[#059669]">Join Sahulat</div>
        <h1 className="font-display text-2xl font-bold text-[#052E16] mt-1">Create Your Account</h1>
        <p className="text-xs text-slate-500 mt-1">
          Register as a Customer, Service Provider, or Admin (requires backend invite code).
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                {...register('name', { required: 'Full name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                placeholder="Fatima Noor"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                placeholder="fatima@example.com"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password (min 8 chars)</label>
              <input
                type="password"
                {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
              <input
                type="text"
                {...register('phone')}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                placeholder="+92-300-1234567"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Account Role</label>
              <select
                {...register('role')}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3 py-2.5 text-sm focus:outline-none focus:border-[#059669]"
              >
                <option value="customer">Customer</option>
                <option value="provider">Service Provider</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
              <select
                {...register('city')}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3 py-2.5 text-sm focus:outline-none focus:border-[#059669]"
              >
                <option value="Karachi">Karachi</option>
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Area</label>
              <input
                type="text"
                {...register('area')}
                className="w-full rounded-xl bg-[#F4FCF8] border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:bg-white"
                placeholder="Gulshan-e-Iqbal"
              />
            </div>
          </div>

          {selectedRole === 'admin' && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
              <label className="block text-xs font-semibold text-amber-900 mb-1.5">
                Admin Invite Code (Verified by Backend Environment)
              </label>
              <input
                type="password"
                {...register('adminInviteCode', { required: 'Admin invite code is required' })}
                className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:outline-none"
                placeholder="Enter server-configured invite code"
              />
              {errors.adminInviteCode && (
                <p className="text-xs text-rose-600 mt-1">{errors.adminInviteCode.message}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
          >
            {authLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E6F5EC] text-xs text-slate-600 flex items-center justify-between">
          <span>Already registered?</span>
          <Link to="/login" className="font-semibold text-[#059669] hover:underline">
            Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
}
