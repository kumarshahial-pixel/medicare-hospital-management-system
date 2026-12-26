import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const AdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    api.get('/appointments').then(({ data }) => setAppointments(data.appointments || []));
  }, []);

  return (
    <DashboardLayout title="All Appointments" subtitle="Hospital-wide appointment registry">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Fee</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-semibold text-slate-900">{apt.patient?.user?.name}</td>
                  <td className="px-5 py-4 text-slate-700">{apt.doctor?.user?.name}</td>
                  <td className="px-5 py-4 text-slate-600">{apt.department?.name}</td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    {apt.appointmentDate} • {apt.timeSlot}
                  </td>
                  <td className="px-5 py-4 font-semibold">₹{apt.consultationFee}</td>
                  <td className="px-5 py-4"><StatusBadge status={apt.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAppointmentsPage;
