import { useEffect, useState } from 'react';
import { Pill, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

const PatientPrescriptionsPage = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/prescriptions')
      .then(({ data }) => setPrescriptions(data.prescriptions || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPDF = async (id) => {
    try {
      const response = await api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `MediCare-Prescription-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Prescription PDF downloaded');
    } catch {
      toast.error('Failed to download prescription PDF');
    }
  };

  return (
    <DashboardLayout title="My Prescriptions" subtitle="View active medications and download PDF prescriptions">
      {loading ? (
        <p className="text-sm text-slate-500">Loading prescriptions...</p>
      ) : prescriptions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Pill className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-700">No prescriptions issued yet</p>
        </div>
      ) : (
        <div className="space-y-5">
          {prescriptions.map((rx) => (
            <div key={rx._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">Diagnosis: {rx.diagnosis}</h3>
                  <p className="text-xs text-slate-500">
                    Prescribed by {rx.doctor?.user?.name} •{' '}
                    {new Date(rx.prescriptionDate || rx.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <button
                  onClick={() => handleDownloadPDF(rx._id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Medicine</th>
                      <th className="px-3 py-2">Dosage</th>
                      <th className="px-3 py-2">Frequency</th>
                      <th className="px-3 py-2">Duration</th>
                      <th className="px-3 py-2">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rx.medicines.map((m, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">{m.name}</td>
                        <td className="px-3 py-2.5 text-slate-600">{m.dosage}</td>
                        <td className="px-3 py-2.5 text-slate-600">{m.frequency}</td>
                        <td className="px-3 py-2.5 text-slate-600">{m.duration}</td>
                        <td className="px-3 py-2.5 text-slate-500">{m.instructions || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {rx.generalInstructions && (
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  <strong>Instructions:</strong> {rx.generalInstructions}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientPrescriptionsPage;
