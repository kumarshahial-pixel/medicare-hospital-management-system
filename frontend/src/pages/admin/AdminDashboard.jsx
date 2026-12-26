import { useEffect, useState } from 'react';
import { Users, Stethoscope, CalendarDays, IndianRupee, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const PIE_COLORS = ['#0d9488', '#0284c7', '#10b981', '#f59e0b', '#ef4444'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {
    totalPatients: 0,
    totalDoctors: 0,
    pendingDoctors: 0,
    totalAppointments: 0,
    totalRevenue: 0,
  };

  const cards = [
    { label: 'Total Patients', value: stats.totalPatients, icon: Users, color: 'bg-teal-50 text-teal-600' },
    { label: 'Approved Doctors', value: stats.totalDoctors, icon: Stethoscope, color: 'bg-sky-50 text-sky-600' },
    { label: 'Pending Doctors', value: stats.pendingDoctors, icon: Clock, color: 'bg-amber-50 text-amber-600' },
    { label: 'Total Appointments', value: stats.totalAppointments, icon: CalendarDays, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <DashboardLayout title="Admin Analytics" subtitle="Hospital-wide metrics, revenue analytics, and recent activities">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">{loading ? '—' : c.value}</p>
            </div>
          );
        })}
      </div>

      {/* Recharts Analytics */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="font-display text-base font-bold text-slate-900">Monthly Revenue &amp; Appointments</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" name="Revenue (INR)" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-base font-bold text-slate-900">Appointments by Status</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.appointmentsByStatus || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {(data?.appointmentsByStatus || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-base font-bold text-slate-900">Recent Hospital Activities</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {(data?.recentActivities || []).map((act) => (
            <div key={act._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {act.patient?.user?.name} <span className="font-normal text-slate-500">booked with</span>{' '}
                  {act.doctor?.user?.name}
                </p>
                <p className="text-xs text-slate-400">
                  {act.appointmentDate} at {act.timeSlot} • {act.reason}
                </p>
              </div>
              <StatusBadge status={act.status} />
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
