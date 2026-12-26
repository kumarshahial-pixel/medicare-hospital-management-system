import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Search, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

const BookAppointmentPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/doctors').then(({ data }) => {
      const list = data.doctors || [];
      setDoctors(list);
      const preselectId = searchParams.get('doctorId');
      if (preselectId) {
        const found = list.find((d) => d._id === preselectId);
        if (found) setSelectedDoctor(found);
      } else if (list.length > 0) {
        setSelectedDoctor(list[0]);
      }
    });
  }, [searchParams]);

  useEffect(() => {
    if (!selectedDoctor || !date) return;
    setLoadingSlots(true);
    setSelectedSlot('');
    api
      .get(`/doctors/${selectedDoctor._id}/slots?date=${date}`)
      .then(({ data }) => setSlots(data.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDoctor, date]);

  const filteredDoctors = doctors.filter((d) => {
    const q = search.toLowerCase();
    return (
      !q ||
      d.user?.name?.toLowerCase().includes(q) ||
      d.specialization?.toLowerCase().includes(q)
    );
  });

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedDoctor || !selectedSlot || !reason) {
      toast.error('Please select a doctor, time slot, and reason for visit');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctor._id,
        appointmentDate: date,
        timeSlot: selectedSlot,
        reason,
        symptoms,
      });
      toast.success('Appointment booked & invoice generated!');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Book an Appointment" subtitle="Select a specialist, date, and available time slot">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Doctor Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by name or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-500"
            />
          </div>
          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {filteredDoctors.map((doc) => {
              const active = selectedDoctor?._id === doc._id;
              return (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() => setSelectedDoctor(doc)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    active ? 'border-teal-500 bg-teal-50/70' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">{doc.user?.name}</p>
                    <span className="text-xs font-bold text-teal-700">₹{doc.consultationFee}</span>
                  </div>
                  <p className="text-xs text-teal-600 font-medium">{doc.specialization}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{doc.department?.name}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slot & Details Form */}
        <form onSubmit={handleBook} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 space-y-5">
          {selectedDoctor && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-teal-50/70 p-4 border border-teal-100">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">{selectedDoctor.user?.name}</h2>
                <p className="text-xs font-medium text-teal-700">
                  {selectedDoctor.specialization} • {selectedDoctor.qualifications}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Consultation Fee</p>
                <p className="font-display text-xl font-extrabold text-teal-700">₹{selectedDoctor.consultationFee}</p>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-teal-600" />
              Select Date
            </label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Clock className="h-3.5 w-3.5 text-teal-600" />
              Available Time Slots
            </label>
            {loadingSlots ? (
              <p className="text-sm text-slate-500">Loading available slots...</p>
            ) : slots.length === 0 ? (
              <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">
                No schedule available on this day of the week. Please choose another date.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                {slots.map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={slot.isBooked}
                    onClick={() => setSelectedSlot(slot.time)}
                    className={`rounded-xl border py-2 px-2 text-xs font-semibold transition ${
                      slot.isBooked
                        ? 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through'
                        : selectedSlot === slot.time
                        ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-400'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Reason for Visit *</label>
              <input
                required
                placeholder="e.g. Routine checkup, chest discomfort"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Symptoms (Optional)</label>
              <input
                placeholder="e.g. Mild fever, headache"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !selectedSlot}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? 'Confirming...' : 'Confirm Appointment'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default BookAppointmentPage;
