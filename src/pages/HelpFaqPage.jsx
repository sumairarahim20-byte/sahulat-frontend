import { Link } from 'react-router-dom';

const FAQS = [
  {
    q: 'How does Sahulat verify service providers?',
    a: 'Every provider submits their 13-digit CNIC details and professional certificates. Private verification documents are stored securely and reviewed by an authorized Sahulat Admin before the provider receives a Verified badge and can accept bookings.',
  },
  {
    q: 'How do live status updates work without WebSockets or Socket.IO?',
    a: 'Sahulat uses a Smart Polling architecture backed by authenticated REST APIs and MongoDB updatedAt indexes. Active bookings poll every 3.5 seconds, provider job alerts every 6 seconds, and notifications every 8 seconds—automatically pausing when your browser tab is hidden and using exponential backoff on network errors.',
  },
  {
    q: 'Are Sahulat Wallet payments real financial transactions?',
    a: 'No. Sahulat Wallet is a clearly labeled simulated payment system for FemHack 2026. Every payment enforces backend price validation, atomic balance updates, and unique MongoDB idempotency keys so retrying the same payment never deducts funds twice.',
  },
  {
    q: 'What does a QR code on a Sahulat receipt expose?',
    a: 'Scanning a receipt QR code opens a public tracking URL with an unguessable token. It displays only the tracking number, service category, general status, and permanent status timestamps—never your home address, phone number, CNIC, or wallet details.',
  },
];

export function HelpFaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <div>
        <div className="text-xs font-semibold text-[#059669]">Support Center</div>
        <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">Help & Frequently Asked Questions</h1>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl border border-[#CBE7D8] p-6 space-y-2">
            <h2 className="font-semibold text-base text-slate-900">{item.q}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#022C22] text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-semibold">Ready to book a verified specialist?</div>
          <div className="text-xs text-emerald-100 mt-0.5">Explore 14 home, medical, and education categories.</div>
        </div>
        <Link
          to="/services"
          className="px-5 py-2.5 rounded-xl bg-white text-[#059669] text-xs font-semibold hover:bg-[#ECFDF5] transition-colors"
        >
          Browse Services
        </Link>
      </div>
    </div>
  );
}
