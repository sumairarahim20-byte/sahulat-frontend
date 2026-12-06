import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

export function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reviews')
      .then((res) => setReviews(res.data.reviews || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">Ratings & Reviews</h2>
        <p className="text-xs text-slate-500">Verified reviews linked to completed bookings.</p>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#CBE7D8] p-10 text-center text-sm text-slate-500">
          No reviews found yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.map((rev) => (
            <div key={rev._id} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-[#059669]">
                  {rev.service?.title} · {rev.booking?.trackingNumber}
                </div>
                <div className="inline-flex items-center gap-1 font-mono-tabular text-sm font-bold text-slate-900">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span>{rev.rating}.0</span>
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Customer: {rev.customer?.name} · Provider: {rev.provider?.name}</span>
                <span className="font-mono-tabular">{formatDateTime(rev.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
