import { useEffect, useState } from 'react';
import { Calendar, Clock, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext.jsx';
import { api, extractErrorMessage } from '../services/api.js';
import { formatPKR } from '../utils/formatters.js';

export function BookingFormPage() {
  const { serviceId } = useParams();
  const [searchParams] = useSearchParams();
  const initialProviderId = searchParams.get('providerId') || '';
  const { user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [providers, setProviders] = useState([]);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      providerId: initialProviderId,
      city: user?.city || 'Karachi',
      area: user?.area || 'Gulshan-e-Iqbal',
      address: user?.address || '',
      bookingDate: tomorrow,
      bookingTime: '',
      description: '',
    },
  });

  const selectedProviderId = watch('providerId');
  const selectedDate = watch('bookingDate');
  const selectedTime = watch('bookingTime');

  useEffect(() => {
    api.get(`/services/${serviceId}`).then((res) => {
      setService(res.data.service);
      const list = res.data.verifiedProviders || [];
      setProviders(list);
      if (!initialProviderId && list[0]?.user?._id) {
        setValue('providerId', list[0].user._id);
      }
    });
  }, [serviceId, initialProviderId, setValue]);

  useEffect(() => {
    if (!selectedProviderId || !selectedDate) return;
    setSlotsLoading(true);
    api
      .get(`/bookings/slots/${selectedProviderId}?date=${selectedDate}`)
      .then((res) => {
        const fetched = res.data.slots || [];
        setSlots(fetched);
        const firstBookable = fetched.find((s) => s.isBookable);
        setValue('bookingTime', firstBookable ? firstBookable.startTime : '');
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [selectedProviderId, selectedDate, setValue]);

  const onSubmit = async (values) => {
    if (!values.bookingTime) {
      toast.error('Please select an available time slot.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        serviceId: service._id,
        providerId: values.providerId,
        description: values.description,
        address: values.address,
        area: values.area,
        city: values.city,
        bookingDate: values.bookingDate,
        bookingTime: values.bookingTime,
      });
      toast.success(`Booking confirmed: ${data.booking.trackingNumber}`);
      navigate(`/bookings/${data.booking._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (!service) {
    return <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-[#CBE7D8] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#059669]">{service.category?.name}</div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">{service.title}</h2>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Authoritative Service Price</div>
          <div className="font-mono-tabular text-2xl font-bold text-[#059669]">
            {formatPKR(service.basePrice)}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 lg:p-8 space-y-6">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            1. Select Verified Provider
          </label>
          <select
            {...register('providerId', { required: 'Please select a verified provider' })}
            className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#059669]"
          >
            {providers.map((p) => (
              <option key={p.user?._id} value={p.user?._id}>
                {p.businessName} ({p.user?.name}) — Rating {(p.averageRating || 0).toFixed(1)} · {p.city}
              </option>
            ))}
          </select>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#059669]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>CNIC verified & slot availability checked against MongoDB</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> 2. Booking Date</span>
            </label>
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              {...register('bookingDate', { required: 'Booking date is required' })}
              className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> 3. Available Time Slot</span>
            </label>
            {slotsLoading ? (
              <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
            ) : slots.length === 0 ? (
              <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                Provider is off on this day. Please choose another date.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={!slot.isBookable}
                    onClick={() => setValue('bookingTime', slot.startTime)}
                    className={`px-3 py-2 rounded-xl text-xs font-mono-tabular font-semibold border transition-colors ${
                      selectedTime === slot.startTime
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : slot.isBookable
                          ? 'bg-white text-slate-800 border-[#CBE7D8] hover:border-[#059669]'
                          : 'bg-slate-100 text-slate-400 border-[#CBE7D8] line-through cursor-not-allowed'
                    }`}
                  >
                    {slot.startTime}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
            <select
              {...register('city', { required: true })}
              className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="Karachi">Karachi</option>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Area / Sector</label>
            <input
              type="text"
              {...register('area', { required: 'Area is required' })}
              className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm"
              placeholder="Gulshan-e-Iqbal / DHA Phase 6"
            />
            {errors.area && <p className="text-xs text-rose-600 mt-1">{errors.area.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Street Address</label>
          <input
            type="text"
            {...register('address', { required: 'Address is required', minLength: { value: 5, message: 'Enter complete address' } })}
            className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm"
            placeholder="House B-42, Block 13-D, Gulshan-e-Iqbal"
          />
          {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work Description / Symptoms</label>
          <textarea
            rows={3}
            {...register('description', { required: 'Please describe your service issue', minLength: { value: 5, message: 'Minimum 5 characters' } })}
            className="w-full rounded-xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm"
            placeholder="Describe the issue, floor/access notes, or specific requirements..."
          />
          {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>}
        </div>

        <div className="pt-4 border-t border-[#CBE7D8] flex items-center justify-end gap-3">
          <button
            type="submit"
            disabled={submitting || !selectedTime}
            className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  );
}
