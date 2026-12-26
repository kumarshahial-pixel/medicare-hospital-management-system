import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const AdminBillingPage = () => {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    api.get('/billing/invoices').then(({ data }) => setInvoices(data.invoices || []));
  }, []);

  return (
    <DashboardLayout title="Billing & Revenue" subtitle="Monitor hospital invoices and verified payment statuses">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-slate-800">{inv.invoiceNumber}</td>
                  <td className="px-5 py-4 font-semibold text-slate-900">{inv.patient?.user?.name}</td>
                  <td className="px-5 py-4 text-slate-600">{inv.doctor?.user?.name}</td>
                  <td className="px-5 py-4 font-bold text-slate-900">₹{inv.totalAmount}</td>
                  <td className="px-5 py-4"><StatusBadge status={inv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminBillingPage;
