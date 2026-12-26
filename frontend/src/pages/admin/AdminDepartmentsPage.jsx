import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

const AdminDepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', headDoctor: '' });

  const loadDepartments = () => {
    api.get('/admin/departments').then(({ data }) => setDepartments(data.departments || []));
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/departments', form);
      toast.success('Department created');
      setForm({ name: '', description: '', headDoctor: '' });
      loadDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create department');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/departments/${id}`);
      toast.success('Department deleted');
      loadDepartments();
    } catch {
      toast.error('Failed to delete department');
    }
  };

  return (
    <DashboardLayout title="Manage Departments" subtitle="Add or manage hospital medical departments">
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 h-fit">
          <h2 className="font-display text-lg font-bold text-slate-900">Add Department</h2>
          <input
            required
            placeholder="Department Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />
          <input
            placeholder="Head Doctor (Optional)"
            value={form.headDoctor}
            onChange={(e) => setForm({ ...form, headDoctor: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />
          <textarea
            required
            rows={3}
            placeholder="Department Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" /> Create Department
          </button>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {departments.map((dept) => (
            <div key={dept._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">{dept.name}</h3>
                  <button onClick={() => handleDelete(dept._id)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-600">{dept.description}</p>
              </div>
              {dept.headDoctor && <p className="mt-3 text-xs font-semibold text-teal-600">Head: {dept.headDoctor}</p>}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDepartmentsPage;
