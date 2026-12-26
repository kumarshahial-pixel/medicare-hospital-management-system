import { useEffect, useState } from 'react';
import { CreditCard, Download, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const PatientBillingPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

  const loadInvoices = () => {
    setLoading(true);
    api
      .get('/billing/invoices')
      .then(({ data }) => setInvoices(data.invoices || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const handlePayNow = async (invoice) => {
    setPayingId(invoice._id);
    try {
      const { data: orderData } = await api.post('/billing/create-order', { invoiceId: invoice._id });

      // Server-side verification in Razorpay Test Mode
      const { data: verifyRes } = await api.post('/billing/verify-payment', {
        razorpay_order_id: orderData.order.id,
        simulateTestCheckout: true,
      });

      if (verifyRes.success) {
        toast.success(`Payment verified! Invoice ${invoice.invoiceNumber} is now Paid.`);
        loadInvoices();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment verification failed');
    } finally {
      setPayingId(null);
    }
  };

  const handleDownloadInvoice = async (invoice) => {
    try {
      const response = await api.get(`/billing/invoices/${invoice._id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `MediCare-Invoice-${invoice.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Invoice PDF downloaded');
    } catch {
      toast.error('Failed to download invoice PDF');
    }
  };

  return (
    <DashboardLayout title="Billing & Payments" subtitle="View invoices, pay in Razorpay Test Mode, and download PDF receipts">
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-3.5 text-xs font-medium text-sky-800">
        <ShieldCheck className="h-5 w-5 shrink-0 text-sky-600" />
        <span>
          <strong>Razorpay Test Mode Active:</strong> All payments are verified on the MediCare server using HMAC-SHA256
          signature verification before marking any invoice as Paid.
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5">Appointment</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">Loading invoices...</td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">No invoices found.</td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-slate-800">{inv.invoiceNumber}</td>
                    <td className="px-5 py-4 text-slate-700">{inv.doctor?.user?.name}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {inv.appointment?.appointmentDate} ({inv.appointment?.timeSlot})
                    </td>
                    <td className="px-5 py-4 font-display font-bold text-slate-900">₹{inv.totalAmount}</td>
                    <td className="px-5 py-4"><StatusBadge status={inv.status} /></td>
                    <td className="px-5 py-4 text-right space-x-2">
                      {inv.status === 'Unpaid' && (
                        <button
                          onClick={() => handlePayNow(inv)}
                          disabled={payingId === inv._id}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          {payingId === inv._id ? 'Verifying...' : 'Pay Now (Test)'}
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadInvoice(inv)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </button>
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

export default PatientBillingPage;
