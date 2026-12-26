import { useEffect, useState } from 'react';
import { XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const PatientAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('All');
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

  const handleCancel = async (id) => {
    try {
      await api.patch(`/appointments/${id}/status`, {
        status: 'Cancelled',
        cancellationReason: 'Cancelled by patient',
      });
      toast.success('Appointment cancelled');
      loadAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel appointment');
    }
  };

  const filtered = filter === 'All' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <DashboardLayout title="My Appointments" subtitle="Track upcoming visits and appointment history">
      <div className="mb-5 flex flex-wrap gap-2">
        {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === st ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Reason</th>
                <th className="px-5 py-3.5">Fee</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">Loading appointments...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">No appointments found.</td>
                </tr>
              ) : (
                filtered.map((apt) => (
                  <tr key={apt._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{apt.doctor?.user?.name}</p>
                      <p className="text-xs text-teal-600">{apt.doctor?.specialization}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <p className="font-medium">{apt.appointmentDate}</p>
                      <p className="text-xs text-slate-400">{apt.timeSlot}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600 max-w-xs truncate">{apt.reason}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">₹{apt.consultationFee}</td>
                    <td className="px-5 py-4"><StatusBadge status={apt.status} /></td>
                    <td className="px-5 py-4 text-right">
                      {['Pending', 'Confirmed'].includes(apt.status) && (
                        <button
                          onClick={() => handleCancel(apt._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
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

export default PatientAppointmentsPage;
