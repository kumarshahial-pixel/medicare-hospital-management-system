import { useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { BACKEND_ORIGIN } from '../../services/api';

const PatientRecordsPage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/medical-records')
      .then(({ data }) => setRecords(data.records || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Medical Records" subtitle="Your diagnoses, lab reports, and clinical history">
      {loading ? (
        <p className="text-sm text-slate-500">Loading medical records...</p>
      ) : records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-700">No medical records available yet</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {records.map((rec) => (
            <div key={rec._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                    {rec.recordType}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">{rec.title}</h3>
                  <p className="text-xs text-slate-500">
                    By {rec.doctor?.user?.name} • {new Date(rec.recordDate).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <p><strong className="text-slate-700">Diagnosis:</strong> {rec.diagnosis}</p>
                {rec.testResults && <p><strong className="text-slate-700">Test Results:</strong> {rec.testResults}</p>}
                {rec.doctorNotes && <p className="text-slate-600"><strong className="text-slate-700">Doctor Notes:</strong> {rec.doctorNotes}</p>}
              </div>

              {rec.fileUrl && (
                <a
                  href={rec.fileUrl.startsWith('http') ? rec.fileUrl : `${BACKEND_ORIGIN}${rec.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                >
                  <Download className="h-4 w-4" />
                  Download Attached Report
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientRecordsPage;
