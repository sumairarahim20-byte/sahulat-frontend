import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, extractErrorMessage } from '../../services/api.js';

export function ProviderOnboardingPage() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue } = useForm({
    defaultValues: {
      city: 'Karachi',
      experienceYears: 3,
      operatingAreasText: 'Gulshan-e-Iqbal, DHA Phase 6',
    },
  });

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/services?limit=50'),
      api.get('/providers/me/profile'),
    ]).then(([catRes, svcRes, meRes]) => {
      setCategories(catRes.data.categories || []);
      setServices(svcRes.data.services || []);
      const p = meRes.data.profile;
      if (p) {
        setValue('businessName', p.businessName);
        setValue('bio', p.bio);
        setValue('experienceYears', p.experienceYears || 2);
        setValue('city', p.city || 'Karachi');
        setValue('operatingAreasText', (p.operatingAreas || []).join(', '));
        setSelectedCategories((p.categories || []).map((c) => c._id || c));
        setSelectedServices((p.services || []).map((s) => s._id || s));
      }
    });
  }, [setValue]);

  const toggleItem = (list, setList, id) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const onSubmit = async (values) => {
    if (selectedCategories.length === 0 || selectedServices.length === 0) {
      toast.error('Please select at least one category and one service.');
      return;
    }
    setSaving(true);
    try {
      const areas = String(values.operatingAreasText || '')
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      await api.post('/providers/apply', {
        businessName: values.businessName,
        bio: values.bio,
        experienceYears: Number(values.experienceYears),
        cnicNumber: values.cnicNumber,
        city: values.city,
        operatingAreas: areas.length ? areas : [values.city],
        categoryIds: selectedCategories,
        serviceIds: selectedServices,
      });
      toast.success('Provider application saved! Proceed to upload verification documents.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 lg:p-8 space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">Provider Application & Service Profile</h2>
        <p className="text-xs text-slate-500 mt-1">
          Submit your CNIC, operating areas, and services for admin verification.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Business / Studio Name</label>
          <input type="text" {...register('businessName', { required: true })} className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">13-Digit CNIC (e.g. 42201-1234567-1)</label>
          <input type="text" {...register('cnicNumber', { required: true })} placeholder="42201-1234567-1" className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2 text-sm font-mono-tabular" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
          <select {...register('city')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm bg-white">
            <option value="Karachi">Karachi</option>
            <option value="Lahore">Lahore</option>
            <option value="Islamabad">Islamabad</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
          <input type="number" {...register('experienceYears')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Operating Areas (comma-separated)</label>
          <input type="text" {...register('operatingAreasText')} className="w-full rounded-xl border border-[#CBE7D8] px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Bio</label>
        <textarea rows={3} {...register('bio', { required: true })} className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">Categories Offered</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat._id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedCategories.includes(cat._id)
                  ? 'bg-[#059669] text-white border-[#059669]'
                  : 'bg-slate-50 text-slate-700 border-[#CBE7D8]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">Specific Services</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
          {services.map((svc) => (
            <label
              key={svc._id}
              className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#CBE7D8] text-xs cursor-pointer hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={selectedServices.includes(svc._id)}
                onChange={() => toggleItem(selectedServices, setSelectedServices, svc._id)}
                className="accent-[#059669]"
              />
              <span className="font-medium text-slate-800">{svc.title}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Submit Application'}
      </button>
    </form>
  );
}
