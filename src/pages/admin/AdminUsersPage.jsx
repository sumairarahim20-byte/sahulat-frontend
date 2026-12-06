import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, extractErrorMessage } from '../../services/api.js';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (role !== 'all') params.set('role', role);
      if (q.trim()) params.set('q', q.trim());
      const { data } = await api.get(`/admin/users?${params.toString()}`);
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const toggleActive = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/toggle-active`);
      toast.success('User account status updated.');
      await loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-1 bg-white border border-[#CBE7D8] p-1 rounded-xl">
          {['all', 'customer', 'provider', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                role === r ? 'bg-[#059669] text-white' : 'text-slate-600'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, city..."
            className="rounded-xl border border-[#CBE7D8] bg-white px-3.5 py-2 text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold">
            Search
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] overflow-hidden">
        {loading ? (
          <div className="h-48 animate-pulse bg-slate-100" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBE7D8] text-[11px] font-semibold text-slate-500 bg-slate-50/60">
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">City / Area</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 px-5 font-semibold text-slate-900">{u.name}</td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4 capitalize font-medium text-[#059669]">{u.role}</td>
                    <td className="py-3 px-4 text-slate-600">{u.area}, {u.city}</td>
                    <td className="py-3 px-4 font-semibold">
                      <span className={u.isActive ? 'text-[#059669]' : 'text-rose-600'}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(u._id)}
                        className="px-3 py-1.5 rounded-lg border border-[#CBE7D8] hover:bg-slate-50 font-semibold"
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
