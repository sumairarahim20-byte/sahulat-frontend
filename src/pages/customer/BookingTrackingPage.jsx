import { useRef, useState } from 'react';
import { CheckCircle2, CreditCard, MessageSquareText, QrCode, RefreshCw, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { StatusText } from '../../components/StatusText.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useBookingPolling } from '../../hooks/useSmartPolling.js';
import { api, extractErrorMessage } from '../../services/api.js';
import { formatDateTime, formatPKR } from '../../utils/formatters.js';

const STEPS = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

export function BookingTrackingPage() {
  const { id } = useParams();
  const { setWalletBalance } = useAuth();
  const { data, loading, error, lastSyncedAt, refreshNow } = useBookingPolling(id, true);

  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Stable idempotency key per booking payment attempt so retries never double-charge
  const idempotencyKeyRef = useRef(`pay-${id}-${Date.now()}`);

  const booking = data?.booking;
  const history = data?.history || [];
  const payment = data?.payment;
  const review = data?.review;

  const handleWalletPay = async () => {
    setPaying(true);
    try {
      const res = await api.post('/payments/pay', {
        bookingId: booking._id,
        idempotencyKey: idempotencyKeyRef.current,
      });
      setWalletBalance(res.data.walletBalance);
      toast.success(
        res.data.idempotentReplay
          ? `Payment already recorded (${res.data.payment.receiptNumber})`
          : `Simulated wallet payment succeeded! Receipt ${res.data.payment.receiptNumber}`
      );
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await api.patch(`/bookings/${booking._id}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by customer',
      });
      toast.success('Booking cancelled.');
      setConfirmCancelOpen(false);
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) {
      toast.error('Please write a brief review comment.');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        bookingId: booking._id,
        rating: Number(rating),
        comment: comment.trim(),
      });
      toast.success('Thank you! Your review updated the provider rating.');
      await refreshNow();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading && !booking) {
    return <div className="h-80 rounded-3xl bg-[#CBE7D8]/60 animate-pulse" />;
  }

  if (error && !booking) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!booking) return null;

  const currentStepIdx = STEPS.indexOf(booking.bookingStatus);
  const canCancel = ['Requested', 'Accepted'].includes(booking.bookingStatus);
  const canPay = booking.bookingStatus !== 'Cancelled' && booking.paymentStatus === 'Unpaid';
  const canReview = booking.bookingStatus === 'Completed' && !review;

  return (
    <div className="space-y-6">
      {/* Floating Royal Cobalt Header Strip */}
      <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-6 lg:p-8 shadow-[0_20px_48px_-16px_rgba(5,150,105,0.45)] flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="text-xs text-emerald-100 font-medium">
            Smart Polling Active (3.5s auto-sync)
            {lastSyncedAt ? ` · Last check ${new Date(lastSyncedAt).toLocaleTimeString()}` : ''}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-mono-tabular text-2xl font-extrabold">{booking.trackingNumber}</h2>
            <span className="text-xs px-3 py-1 rounded-full bg-white/15 font-semibold">
              {booking.bookingStatus}
            </span>
          </div>
          <div className="text-sm text-emerald-100">
            {booking.service?.title} · {booking.provider?.name}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={refreshNow}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Check Update</span>
          </button>

          {canPay && (
            <button
              type="button"
              onClick={handleWalletPay}
              disabled={paying}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#059669] hover:bg-[#ECFDF5] text-xs font-bold shadow-xs transition-colors disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              <span>{paying ? 'Paying...' : `Pay ${formatPKR(booking.price)} (Wallet)`}</span>
            </button>
          )}

          {payment && (
            <Link
              to={`/receipts/${payment._id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#052E16] hover:bg-slate-900 text-white text-xs font-semibold transition-colors"
            >
              <QrCode className="h-4 w-4" />
              <span>View QR Receipt</span>
            </Link>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              className="px-4 py-2 rounded-xl border border-white/30 text-white hover:bg-rose-500/30 text-xs font-semibold transition-colors"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>

      {/* Live Progress Stepper */}
      {booking.bookingStatus !== 'Cancelled' && (
        <div className="bg-white rounded-3xl border border-[#CBE7D8] p-6">
          <div className="text-xs font-semibold text-slate-500 mb-4">Live Lifecycle Progress</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {STEPS.map((step, idx) => {
              const reached = currentStepIdx >= idx;
              return (
                <div
                  key={step}
                  className={`p-3.5 rounded-2xl border transition-colors ${
                    reached
                      ? 'bg-[#ECFDF5] border-[#059669] text-[#052E16]'
                      : 'bg-[#F4FCF8] border-[#D5EDE0] text-slate-400'
                  }`}
                >
                  <div className={`text-[11px] font-mono-tabular ${reached ? 'text-[#059669] font-bold' : ''}`}>
                    0{idx + 1}
                  </div>
                  <div className="text-xs font-semibold mt-0.5">{step}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unconventional Split-Pane: Left Booking Specs + Right Bubble Timeline (Messages aesthetic) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#CBE7D8] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#052E16]">Booking Details</h3>
          <dl className="space-y-3 text-xs">
            <div className="flex justify-between gap-4 py-2 border-b border-[#EDF9F2]">
              <dt className="text-slate-500">Schedule</dt>
              <dd className="font-mono-tabular font-semibold text-[#052E16]">
                {booking.bookingDate} · {booking.bookingTime}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-[#EDF9F2]">
              <dt className="text-slate-500">Price</dt>
              <dd className="font-mono-tabular font-bold text-[#059669]">{formatPKR(booking.price)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-[#EDF9F2]">
              <dt className="text-slate-500">Payment Status</dt>
              <dd><StatusText status={booking.paymentStatus} /></dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-[#EDF9F2]">
              <dt className="text-slate-500">Location</dt>
              <dd className="text-right text-[#052E16]">{booking.address} ({booking.area}, {booking.city})</dd>
            </div>
            <div className="pt-1">
              <dt className="text-slate-500 mb-1">Work Description</dt>
              <dd className="text-slate-800 leading-relaxed">{booking.description}</dd>
            </div>
          </dl>
        </div>

        {/* Bubble Feed inspired by Messages pane in image_a4555c71.png */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#CBE7D8] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#EDF9F2] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
                <MessageSquareText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-[#052E16]">
                  Permanent Status Timeline
                </h3>
                <p className="text-[11px] text-slate-400">Append-only immutable audit stream</p>
              </div>
            </div>
            <span className="text-[11px] font-mono-tabular text-[#059669] font-semibold">
              {history.length} events
            </span>
          </div>

          <div className="space-y-4">
            {history.map((entry) => {
              const isCustomerOrSystem = entry.updatedByRole === 'customer' || entry.updatedByRole === 'system';
              return (
                <div
                  key={entry._id}
                  className={`flex flex-col ${isCustomerOrSystem ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs space-y-1 ${
                      isCustomerOrSystem
                        ? 'bg-[#F1F5F9] text-slate-800 rounded-tl-xs'
                        : 'bg-[#D1FAE5] text-[#064E3B] rounded-tr-xs'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                      <span>
                        {entry.previousStatus
                          ? `${entry.previousStatus} → ${entry.newStatus}`
                          : entry.newStatus}
                      </span>
                    </div>
                    <p className="leading-relaxed opacity-90">{entry.note}</p>
                  </div>
                  <div className="mt-1 px-1 text-[10px] font-mono-tabular text-slate-400">
                    {entry.updatedBy?.name || entry.updatedByRole} · {formatDateTime(entry.timestamp)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Review Section */}
      {canReview && (
        <form onSubmit={handleReviewSubmit} className="bg-white rounded-3xl border border-[#CBE7D8] p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#052E16]">Rate & Review Provider</h3>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setRating(num)}
                className={`p-2 rounded-xl border transition-colors ${
                  rating >= num
                    ? 'bg-amber-50 border-amber-400 text-amber-600'
                    : 'bg-white border-[#CBE7D8] text-slate-300'
                }`}
              >
                <Star className={`h-4 w-4 ${rating >= num ? 'fill-amber-500' : ''}`} />
              </button>
            ))}
            <span className="text-xs font-semibold text-slate-700 ml-2">{rating} / 5</span>
          </div>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your feedback on punctuality, workmanship, and professionalism..."
            className="w-full rounded-2xl border border-[#CBE7D8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669]"
          />
          <button
            type="submit"
            disabled={submittingReview}
            className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            {submittingReview ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

      {review && (
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-3xl p-6 space-y-1.5">
          <div className="text-xs font-semibold text-[#059669]">Your Submitted Review ({review.rating}/5)</div>
          <p className="text-sm text-[#052E16]">{review.comment}</p>
        </div>
      )}

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Cancel this booking?"
        description={
          booking.paymentStatus === 'Paid'
            ? 'Since this booking was paid via Sahulat Wallet, cancelling will automatically issue a simulated refund to your wallet.'
            : 'Are you sure you want to cancel this booking? This action will be recorded permanently.'
        }
        confirmLabel="Yes, Cancel Booking"
        destructive
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
}
