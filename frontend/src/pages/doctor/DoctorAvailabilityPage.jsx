import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorAvailabilityPage = () => {
  const { profile, refreshUser } = useAuth();
  const [schedule, setSchedule] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.availability) {
      setSchedule(profile.availability);
    }
  }, [profile]);

  const toggleDay = (day) => {
    const exists = schedule.find((s) => s.day === day);
    if (exists) {
      setSchedule(schedule.filter((s) => s.day !== day));
    } else {
      setSchedule([...schedule, { day, startTime: '09:00', endTime: '17:00', slotDuration: 30 }]);
    }
  };

  const updateDayField = (day, field, val) => {
    setSchedule(schedule.map((s) => (s.day === day ? { ...s, [field]: val } : s)));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/doctors/availability', { availability: schedule });
      await refreshUser();
      toast.success('Availability schedule updated');
    } catch {
      toast.error('Failed to update schedule');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Manage Availability" subtitle="Configure your weekly consultation days and time slots">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        {DAYS.map((day) => {
          const item = schedule.find((s) => s.day === day);
          return (
            <div key={day} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <label className="flex items-center gap-3 font-semibold text-slate-800 w-36">
                <input
                  type="checkbox"
                  checked={Boolean(item)}
                  onChange={() => toggleDay(day)}
                  className="h-4 w-4 accent-teal-600"
                />
                {day}
              </label>

              {item ? (
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <input
                    type="time"
                    value={item.startTime}
                    onChange={(e) => updateDayField(day, 'startTime', e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                  <span className="text-slate-400">to</span>
                  <input
                    type="time"
                    value={item.endTime}
                    onChange={(e) => updateDayField(day, 'endTime', e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                  <select
                    value={item.slotDuration}
                    onChange={(e) => updateDayField(day, 'slotDuration', Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  >
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                  </select>
                </div>
              ) : (
                <span className="text-xs text-slate-400">Unavailable</span>
              )}
            </div>
          );
        })}

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>
    </DashboardLayout>
  );
};

export default DoctorAvailabilityPage;
