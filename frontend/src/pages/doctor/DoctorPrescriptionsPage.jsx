import { useEffect, useState } from 'react';
import { Plus, Trash2, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

const DoctorPrescriptionsPage = () => {
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [generalInstructions, setGeneralInstructions] = useState('');
  const [medicines, setMedicines] = useState([
    { name: '', dosage: '', frequency: '', duration: '', instructions: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    Promise.all([api.get('/doctors/my-patients'), api.get('/prescriptions')]).then(([pRes, rxRes]) => {
      const pList = pRes.data.patients || [];
      setPatients(pList);
      if (pList.length > 0 && !patientId) setPatientId(pList[0]._id);
      setPrescriptions(rxRes.data.prescriptions || []);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  };

  const removeMedicineRow = (idx) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const updateMedicine = (idx, field, val) => {
    const updated = [...medicines];
    updated[idx][field] = val;
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/prescriptions', {
        patientId,
        diagnosis,
        medicines,
        generalInstructions,
      });
      toast.success('Prescription created successfully');
      setDiagnosis('');
      setGeneralInstructions('');
      setMedicines([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create prescription');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPDF = async (id) => {
    const response = await api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MediCare-Prescription-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <DashboardLayout title="Prescriptions" subtitle="Create structured digital prescriptions for your patients">
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Issue New Prescription</h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Select Patient</label>
            <select
              required
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
            >
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.user?.name} ({p.user?.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Diagnosis</label>
            <input
              required
              placeholder="e.g. Acute Viral Bronchitis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-slate-600">Medications</label>
              <button
                type="button"
                onClick={addMedicineRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Medicine
              </button>
            </div>

            {medicines.map((med, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <div className="flex gap-2">
                  <input
                    required
                    placeholder="Medicine Name"
                    value={med.name}
                    onChange={(e) => updateMedicine(idx, 'name', e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                  {medicines.length > 1 && (
                    <button type="button" onClick={() => removeMedicineRow(idx)} className="text-rose-500 p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    required
                    placeholder="Dosage (500mg)"
                    value={med.dosage}
                    onChange={(e) => updateMedicine(idx, 'dosage', e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="Frequency (1-0-1)"
                    value={med.frequency}
                    onChange={(e) => updateMedicine(idx, 'frequency', e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="Duration (5 days)"
                    value={med.duration}
                    onChange={(e) => updateMedicine(idx, 'duration', e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
                <input
                  placeholder="Special instructions (e.g. After meals)"
                  value={med.instructions}
                  onChange={(e) => updateMedicine(idx, 'instructions', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                />
              </div>
            ))}
          </div>

          <textarea
            rows={2}
            placeholder="General instructions & follow-up advice"
            value={generalInstructions}
            onChange={(e) => setGeneralInstructions(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
          />

          <button
            type="submit"
            disabled={submitting || patients.length === 0}
            className="w-full rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Create Prescription'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Issued Prescriptions</h2>
          {prescriptions.map((rx) => (
            <div key={rx._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{rx.patient?.user?.name}</p>
                  <p className="text-xs font-medium text-teal-600">{rx.diagnosis}</p>
                </div>
                <button
                  onClick={() => downloadPDF(rx._id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </button>
              </div>
              <ul className="mt-3 space-y-1 text-xs text-slate-600">
                {rx.medicines.map((m, i) => (
                  <li key={i}>
                    • <strong>{m.name}</strong> ({m.dosage}) — {m.frequency} for {m.duration}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorPrescriptionsPage;
