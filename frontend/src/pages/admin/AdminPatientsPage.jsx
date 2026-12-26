import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

const AdminPatientsPage = () => {
  const [patients, setPatients] = useState([]);

  const loadPatients = () => {
    api.get('/admin/patients').then(({ data }) => setPatients(data.patients || []));
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const toggleActive = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle-active`);
      toast.success(data.message);
      loadPatients();
    } catch {
      toast.error('Failed to update user status');
    }
  };

  return (
    <DashboardLayout title="Manage Patients" subtitle="View registered patients and manage account access">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Patient Name</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Gender</th>
                <th className="px-5 py-3.5">Blood Group</th>
                <th className="px-5 py-3.5">Account</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-semibold text-slate-900">{p.user?.name}</td>
                  <td className="px-5 py-4">
                    <p className="text-slate-700">{p.user?.email}</p>
                    <p className="text-xs text-slate-400">{p.user?.phone}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{p.gender}</td>
                  <td className="px-5 py-4 font-semibold text-teal-700">{p.bloodGroup}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.user?.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {p.user?.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => toggleActive(p.user?._id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {p.user?.isActive ? 'Deactivate' : 'Activate'}
                    </button>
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

export default AdminPatientsPage;
