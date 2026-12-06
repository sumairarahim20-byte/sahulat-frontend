import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api, extractErrorMessage } from '../../services/api.js';

export function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const { setLanguage } = useLanguage();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || 'Karachi',
      area: user?.area || '',
      address: user?.address || '',
      preferredLanguage: user?.preferredLanguage || 'en',
    },
  });

  const passwordForm = useForm();

  const onSaveProfile = async (values) => {
    setSavingProfile(true);
    try {
      await api.patch('/auth/profile', values);
      setLanguage(values.preferredLanguage);
      await refreshProfile();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (values) => {
    setSavingPassword(true);
    try {
      await api.patch('/auth/change-password', values);
      toast.success('Password updated successfully.');
      passwordForm.reset();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={profileForm.handleSubmit(onSaveProfile)}
        className="lg:col-span-7 bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">Account Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              {...profileForm.register('name', { required: true })}
              className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              {...profileForm.register('phone')}
              className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
            <select {...profileForm.register('city')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm bg-white">
              <option value="Karachi">Karachi</option>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Area</label>
            <input type="text" {...profileForm.register('area')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
            <select {...profileForm.register('preferredLanguage')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm bg-white">
              <option value="en">English</option>
              <option value="ur">Urdu (اردو)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
          <input type="text" {...profileForm.register('address')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm" />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="px-5 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] disabled:opacity-60"
        >
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <form
        onSubmit={passwordForm.handleSubmit(onChangePassword)}
        className="lg:col-span-5 bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">Change Password</h2>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
          <input
            type="password"
            {...passwordForm.register('currentPassword', { required: true })}
            className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (min 8 chars)</label>
          <input
            type="password"
            {...passwordForm.register('newPassword', { required: true, minLength: 8 })}
            className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={savingPassword}
          className="px-5 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#059669] disabled:opacity-60"
        >
          {savingPassword ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
