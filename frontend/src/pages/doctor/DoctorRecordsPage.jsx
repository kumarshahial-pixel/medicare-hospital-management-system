import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { BACKEND_ORIGIN } from '../../services/api';

const DoctorRecordsPage = () => {
  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    patientId: '',
    title: '',
    recordType: 'Diagnosis',
    diagnosis: '',
    symptoms: '',
    testResults: '',
    doctorNotes: '',
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    Promise.all([api.get('/doctors/my-patients'), api.get('/medical-records')]).then(([pRes, rRes]) => {
      const pList = pRes.data.patients || [];
      setPatients(pList);
      if (pList.length > 0 && !form.patientId) setForm((prev) => ({ ...prev, patientId: pList[0]._id }));
      setRecords(rRes.data.records || []);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('reportFile', file);

      await api.post('/medical-records', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Medical record uploaded');
      setForm({ ...form, title: '', diagnosis: '', symptoms: '', testResults: '', doctorNotes: '' });
      setFile(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Medical Records" subtitle="Add diagnoses, clinical notes, and upload lab reports">
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Add Medical Record</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <select
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none"
            >
              {patients.map((p) => (
                <option key={p._id} value={p._id}>{p.user?.name}</option>
              ))}
            </select>
            <select
              value={form.recordType}
              onChange={(e) => setForm({ ...form, recordType: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none"
            >
              {['Diagnosis', 'Lab Report', 'Imaging', 'Discharge Summary', 'Other'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <input
            required
            placeholder="Record Title (e.g. Complete Blood Count & Lipid Profile)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />
          <input
            required
            placeholder="Diagnosis"
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />
          <input
            placeholder="Test Results / Vitals"
            value={form.testResults}
            onChange={(e) => setForm({ ...form, testResults: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />
          <textarea
            rows={2}
            placeholder="Doctor Notes & Treatment Plan"
            value={form.doctorNotes}
            onChange={(e) => setForm({ ...form, doctorNotes: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
          />

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-100">
            <Upload className="h-4 w-4 text-teal-600" />
            {file ? file.name : 'Upload Lab Report / Imaging (PDF, PNG, JPG)'}
            <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={(e) => setFile(e.target.files[0])} />
          </label>

          <button
            type="submit"
            disabled={submitting || patients.length === 0}
            className="w-full rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save Medical Record'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Recent Records</h2>
          {records.map((rec) => (
            <div key={rec._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">{rec.recordType}</span>
                  <h3 className="mt-1.5 font-bold text-slate-900">{rec.title}</h3>
                  <p className="text-xs text-slate-500">Patient: {rec.patient?.user?.name}</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-700"><strong>Diagnosis:</strong> {rec.diagnosis}</p>
              {rec.fileUrl && (
                <a
                  href={rec.fileUrl.startsWith('http') ? rec.fileUrl : `${BACKEND_ORIGIN}${rec.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-teal-600 hover:underline"
                >
                  View Attached File
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorRecordsPage;
