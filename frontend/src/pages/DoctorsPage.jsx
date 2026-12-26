import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Stethoscope, Clock, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/doctors'), api.get('/doctors/departments')])
      .then(([docRes, deptRes]) => {
        setDoctors(docRes.data.doctors || []);
        setDepartments(deptRes.data.departments || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter((doc) => {
    const matchesDept = selectedDept === 'All' || doc.department?._id === selectedDept;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      doc.user?.name?.toLowerCase().includes(q) ||
      doc.specialization?.toLowerCase().includes(q) ||
      doc.department?.name?.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Medical Directory</span>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Find &amp; Book a Specialist</h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse verified, admin-approved doctors across all hospital departments.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by doctor name, specialization, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-500"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Doctor Grid */}
        {loading ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Stethoscope className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-3 font-display text-lg font-bold text-slate-700">No doctors match your search</p>
            <p className="mt-1 text-sm text-slate-500">Try clearing the filter or searching another specialization.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => (
              <div key={doc._id} className="card-hover flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 font-display text-lg font-bold text-teal-700">
                        {doc.user?.name?.replace('Dr. ', '').charAt(0) || 'D'}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">{doc.user?.name}</h3>
                        <p className="text-xs font-semibold text-teal-600">{doc.specialization}</p>
                        <p className="text-[11px] text-slate-400">{doc.department?.name}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {doc.rating?.toFixed(1) || '4.8'}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-medium text-slate-500">{doc.qualifications}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{doc.bio || 'Experienced hospital specialist.'}</p>

                  <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {doc.experienceYears} yrs exp.
                    </span>
                    <span>License: {doc.licenseNumber}</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] text-slate-400">Consultation Fee</p>
                    <p className="font-display text-lg font-extrabold text-slate-900">₹{doc.consultationFee}</p>
                  </div>
                  <Link
                    to={`/patient/book?doctorId=${doc._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700"
                  >
                    Book Appointment
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default DoctorsPage;
