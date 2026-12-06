export function formatPKR(amount) {
  const num = Number(amount || 0);
  return `PKR ${num.toLocaleString('en-PK')}`;
}

export function formatDateTime(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function getStatusAppearance(status) {
  switch (status) {
    case 'Requested':
      return { dot: 'bg-amber-500', text: 'text-amber-700', surface: 'bg-amber-50' };
    case 'Accepted':
      return { dot: 'bg-teal-500', text: 'text-teal-700', surface: 'bg-teal-50' };
    case 'On the way':
      return { dot: 'bg-sky-500', text: 'text-sky-700', surface: 'bg-sky-50' };
    case 'In Progress':
      return { dot: 'bg-emerald-600', text: 'text-emerald-800', surface: 'bg-emerald-50' };
    case 'Completed':
    case 'Approved':
    case 'Paid':
      return { dot: 'bg-emerald-700', text: 'text-emerald-800', surface: 'bg-emerald-50' };
    case 'Cancelled':
    case 'Rejected':
    case 'Refunded':
      return { dot: 'bg-rose-600', text: 'text-rose-700', surface: 'bg-rose-50' };
    default:
      return { dot: 'bg-slate-400', text: 'text-slate-700', surface: 'bg-slate-100' };
  }
}
