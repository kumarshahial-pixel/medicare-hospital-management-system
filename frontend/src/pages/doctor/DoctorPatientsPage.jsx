import { useEffect, useState } from 'react';
import { Users, FileText } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

const DoctorPatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [selectedPatientName, setSelectedPatientName] = useState('');

  useEffect(() => {
    api.get('/doctors/my-patients').then(({ data }) => setPatients(data.patients || []));
  }, []);

  const viewHistory = async (patient) => {
    setSelectedPatientName(patient.user?.name || 'Patient');
    const { data } = await api.get(`/medical-records?patientId=${patient._id}`);
    setSelectedHistory(data.records || []);
  };

  return (
    <DashboardLayout title="My Patients" subtitle="View assigned patients and their clinical medical history">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Blood Group</th>
                  <th className="px-4 py-3">Last Visit</th>
                  <th className="px-4 py-3 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500">No patients assigned yet.</td>
                  </tr>
                ) : (
                  patients.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{p.user?.name}</p>
                        <p className="text-xs text-slate-400">{p.user?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">{p.bloodGroup}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{p.lastVisit}</td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => viewHistory(p)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View History
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-4.5 w-4.5 text-teal-600" />
            {selectedPatientName ? `${selectedPatientName}'s History` : 'Patient Medical History'}
          </h3>
          {!selectedHistory ? (
            <p className="mt-4 text-xs text-slate-500">Select a patient to view their medical records.</p>
          ) : selectedHistory.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No medical records found for this patient.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {selectedHistory.map((rec) => (
                <div key={rec._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                  <p className="font-bold text-slate-900">{rec.title}</p>
                  <p className="mt-1 text-teal-700 font-medium">Diagnosis: {rec.diagnosis}</p>
                  {rec.testResults && <p className="mt-1 text-slate-600">Tests: {rec.testResults}</p>}
                  {rec.doctorNotes && <p className="mt-1 text-slate-500">Notes: {rec.doctorNotes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorPatientsPage;
