import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, extractErrorMessage } from '../../services/api.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_PRESETS = [
  { startTime: '09:00', endTime: '10:00' },
  { startTime: '11:00', endTime: '12:00' },
  { startTime: '14:00', endTime: '15:00' },
  { startTime: '16:00', endTime: '17:00' },
  { startTime: '18:00', endTime: '19:00' },
];

export function ProviderAvailabilityPage() {
  const [schedule, setSchedule] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/providers/me/profile').then((res) => {
      const existing = res.data.availability || [];
      const fullWeek = DAYS.map((_, dayOfWeek) => {
        const match = existing.find((d) => d.dayOfWeek === dayOfWeek);
        return (
          match || {
            dayOfWeek,
            isAvailableDay: dayOfWeek !== 0,
            slots: TIME_PRESETS.map((p) => ({ ...p, isAvailable: dayOfWeek !== 0 })),
          }
        );
      });
      setSchedule(fullWeek);
    });
  }, []);

  const toggleDay = (dayOfWeek) => {
    setSchedule((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dayOfWeek ? { ...d, isAvailableDay: !d.isAvailableDay } : d
      )
    );
  };

  const toggleSlot = (dayOfWeek, startTime) => {
    setSchedule((prev) =>
      prev.map((d) => {
        if (d.dayOfWeek !== dayOfWeek) return d;
        const exists = d.slots.find((s) => s.startTime === startTime);
        let nextSlots;
        if (exists) {
          nextSlots = d.slots.map((s) =>
            s.startTime === startTime ? { ...s, isAvailable: !s.isAvailable } : s
          );
        } else {
          const preset = TIME_PRESETS.find((p) => p.startTime === startTime);
          nextSlots = [...d.slots, { ...preset, isAvailable: true }];
        }
        return { ...d, slots: nextSlots };
      })
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/providers/availability', {
        schedule: schedule.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          isAvailableDay: d.isAvailableDay,
          slots: d.slots.map((s) => ({
            startTime: s.startTime,
            endTime: s.endTime,
            isAvailable: Boolean(s.isAvailable),
          })),
        })),
      });
      toast.success('Availability schedule saved to MongoDB.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Availability Calendar</h2>
          <p className="text-xs text-slate-500">
            Configure your weekly working days and time slots. Double-booked slots are prevented atomically.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Schedule'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE7D8] divide-y divide-slate-100">
        {schedule.map((day) => (
          <div key={day.dayOfWeek} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <label className="flex items-center gap-3 min-w-40 cursor-pointer">
              <input
                type="checkbox"
                checked={day.isAvailableDay}
                onChange={() => toggleDay(day.dayOfWeek)}
                className="accent-[#059669] h-4 w-4"
              />
              <span className="text-sm font-semibold text-slate-900">{DAYS[day.dayOfWeek]}</span>
            </label>

            <div className="flex flex-wrap gap-2">
              {TIME_PRESETS.map((preset) => {
                const slot = day.slots.find((s) => s.startTime === preset.startTime);
                const active = day.isAvailableDay && slot?.isAvailable;
                return (
                  <button
                    key={preset.startTime}
                    type="button"
                    disabled={!day.isAvailableDay}
                    onClick={() => toggleSlot(day.dayOfWeek, preset.startTime)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors ${
                      active
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-slate-50 text-slate-500 border-[#CBE7D8]'
                    } disabled:opacity-40`}
                  >
                    {preset.startTime}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
