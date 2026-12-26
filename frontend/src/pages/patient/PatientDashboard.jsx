import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, FileText, Pill, CreditCard, CalendarPlus, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [records, setRecords] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/appointments'),
      api.get('/prescriptions'),
      api.get('/medical-records'),
      api.get('/billing/invoices'),
    ])
      .then(([aptRes, rxRes, recRes, invRes]) => {
        setAppointments(aptRes.data.appointments || []);
        setPrescriptions(rxRes.data.prescriptions || []);
        setRecords(recRes.data.records || []);
        setInvoices(invRes.data.invoices || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter((a) => ['Pending', 'Confirmed'].includes(a.status));
  const unpaidCount = invoices.filter((i) => i.status === 'Unpaid').length;

  const stats = [
    { label: 'Upcoming Appointments', value: upcoming.length, icon: CalendarDays, color: 'bg-teal-50 text-teal-600' },
    { label: 'Prescriptions', value: prescriptions.length, icon: Pill, color: 'bg-sky-50 text-sky-600' },
    { label: 'Medical Records', value: records.length, icon: FileText, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Pending Invoices', value: unpaidCount, icon: CreditCard, color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Patient'}`}
      subtitle="Manage your appointments, medical history, prescriptions, and billing"
    >
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{s.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">{loading ? '—' : s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Action + Upcoming Appointments */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-600 to-sky-700 p-6 text-white shadow-md">
          <CalendarPlus className="h-8 w-8 text-teal-200" />
          <h2 className="mt-4 font-display text-xl font-bold">Need a Consultation?</h2>
          <p className="mt-2 text-sm text-teal-50/90">
            Browse verified specialists, check real-time open slots, and book your appointment instantly.
          </p>
          <Link
            to="/patient/book"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-700 transition hover:bg-teal-50"
          >
            Book Appointment <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">Upcoming Appointments</h2>
            <Link to="/patient/appointments" className="text-xs font-semibold text-teal-600 hover:underline">
              View All
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No upcoming appointments scheduled.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {upcoming.slice(0, 4).map((apt) => (
                <div key={apt._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="font-semibold text-slate-900">{apt.doctor?.user?.name}</p>
                    <p className="text-xs text-slate-500">
                      {apt.doctor?.specialization} • {apt.appointmentDate} at {apt.timeSlot}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;
