import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const AdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);

  const loadDoctors = () => {
    api.get('/admin/doctors').then(({ data }) => setDoctors(data.doctors || []));
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/doctors/${id}/status`, { status });
      toast.success(`Doctor ${status}`);
      loadDoctors();
    } catch {
      toast.error('Failed to update doctor status');
    }
  };

  return (
    <DashboardLayout title="Manage Doctors" subtitle="Approve pending doctor registrations and manage specialist accounts">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5">Specialization</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">License</th>
                <th className="px-5 py-3.5">Fee</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doctors.map((doc) => (
                <tr key={doc._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{doc.user?.name}</p>
                    <p className="text-xs text-slate-400">{doc.user?.email}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{doc.specialization}</td>
                  <td className="px-5 py-4 text-slate-600">{doc.department?.name}</td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-500">{doc.licenseNumber}</td>
                  <td className="px-5 py-4 font-semibold">₹{doc.consultationFee}</td>
                  <td className="px-5 py-4"><StatusBadge status={doc.status} /></td>
                  <td className="px-5 py-4 text-right space-x-2">
                    {doc.status !== 'approved' && (
                      <button
                        onClick={() => updateStatus(doc._id, 'approved')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                    )}
                    {doc.status !== 'rejected' && (
                      <button
                        onClick={() => updateStatus(doc._id, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDoctorsPage;
