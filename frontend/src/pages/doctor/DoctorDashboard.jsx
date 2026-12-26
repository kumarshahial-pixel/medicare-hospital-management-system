import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, XCircle, Clock, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = () => {
    setLoading(true);
    api
      .get('/appointments')
      .then(({ data }) => setAppointments(data.appointments || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success(`Appointment ${status.toLowerCase()}`);
      loadAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = appointments.filter((a) => a.appointmentDate === todayStr).length;
  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Doctor'}`}
      subtitle="Manage today's consultations, approve requests, and track patient visits"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Today&apos;s Appointments</span>
            <CalendarDays className="h-5 w-5 text-teal-600" />
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">{loading ? '—' : todayCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Approvals</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">{loading ? '—' : pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Completed Visits</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">{loading ? '—' : completedCount}</p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Appointment Schedule</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Date &amp; Slot</th>
                <th className="px-5 py-3.5">Reason</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">No appointments scheduled.</td>
                </tr>
              ) : (
                appointments.map((apt) => (
                  <tr key={apt._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{apt.patient?.user?.name}</p>
                      <p className="text-xs text-slate-400">{apt.patient?.user?.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <p className="font-medium">{apt.appointmentDate}</p>
                      <p className="text-xs text-slate-400">{apt.timeSlot}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600 max-w-xs truncate">{apt.reason}</td>
                    <td className="px-5 py-4"><StatusBadge status={apt.status} /></td>
                    <td className="px-5 py-4 text-right space-x-2">
                      {apt.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => updateStatus(apt._id, 'Confirmed')}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(apt._id, 'Rejected')}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                      {apt.status === 'Confirmed' && (
                        <button
                          onClick={() => updateStatus(apt._id, 'Completed')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Completed
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
