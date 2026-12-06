import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatPKR } from '../../utils/formatters.js';

export function AdminCatalogPage() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [catName, setCatName] = useState('');
  const [svcTitle, setSvcTitle] = useState('');
  const [svcPrice, setSvcPrice] = useState('2000');
  const [svcCategory, setSvcCategory] = useState('');

  const load = async () => {
    const [cRes, sRes] = await Promise.all([
      api.get('/categories?includeInactive=true'),
      api.get('/services?limit=50'),
    ]);
    setCategories(cRes.data.categories || []);
    setServices(sRes.data.services || []);
    if (!svcCategory && cRes.data.categories?.[0]) {
      setSvcCategory(cRes.data.categories[0]._id);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/categories', {
        name: catName.trim(),
        slug: catName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        pillar: 'Home',
      });
      toast.success('Category created.');
      setCatName('');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const createService = async (e) => {
    e.preventDefault();
    if (!svcTitle.trim() || !svcCategory) return;
    try {
      await api.post('/services', {
        category: svcCategory,
        title: svcTitle.trim(),
        slug: `${svcTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
        description: `${svcTitle.trim()} delivered by CNIC-verified Sahulat specialists.`,
        basePrice: Number(svcPrice) || 2000,
      });
      toast.success('Service added to catalog.');
      setSvcTitle('');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={createCategory} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900">Add Service Category</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g., Solar Inverter Maintenance"
              className="flex-1 rounded-xl border border-[#CBE7D8] px-3.5 py-2 text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold">
              Add Category
            </button>
          </div>
        </form>

        <form onSubmit={createService} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900">Add Service Offering</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={svcCategory}
              onChange={(e) => setSvcCategory(e.target.value)}
              className="rounded-xl border border-[#CBE7D8] px-3 py-2 text-xs bg-white"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={svcTitle}
              onChange={(e) => setSvcTitle(e.target.value)}
              placeholder="Service title"
              className="rounded-xl border border-[#CBE7D8] px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={svcPrice}
                onChange={(e) => setSvcPrice(e.target.value)}
                className="w-24 rounded-xl border border-[#CBE7D8] px-2.5 py-2 text-xs font-mono-tabular"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold">
                Add
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBE7D8] font-display text-base font-bold text-slate-900">
          Catalog Services ({services.length}) · Categories ({categories.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                <th className="py-3 px-5">Service Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-5 text-right">Fixed Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {services.map((s) => (
                <tr key={s._id}>
                  <td className="py-3 px-5 font-semibold text-slate-900">{s.title}</td>
                  <td className="py-3 px-4 text-slate-600">{s.category?.name}</td>
                  <td className="py-3 px-4 font-mono-tabular">{s.durationMinutes} min</td>
                  <td className="py-3 px-5 text-right font-mono-tabular font-bold text-[#059669]">
                    {formatPKR(s.basePrice)}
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
