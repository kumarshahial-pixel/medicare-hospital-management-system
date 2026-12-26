import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, User, Stethoscope } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RegisterPage = () => {
  const { registerPatient, registerDoctor } = useAuth();
  const navigate = useNavigate();
  const [roleTab, setRoleTab] = useState('patient');
  const [departments, setDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    gender: 'Prefer not to say',
    bloodGroup: 'Unknown',
    address: '',
    specialization: '',
    departmentId: '',
    qualifications: '',
    experienceYears: 2,
    consultationFee: 600,
    licenseNumber: '',
    bio: '',
  });

  useEffect(() => {
    api.get('/doctors/departments').then(({ data }) => {
      const depts = data.departments || [];
      setDepartments(depts);
      if (depts.length > 0) {
        setForm((prev) => ({ ...prev, departmentId: depts[0]._id }));
      }
    });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (roleTab === 'patient') {
        await registerPatient({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          gender: form.gender,
          bloodGroup: form.bloodGroup,
          address: form.address,
        });
        toast.success('Patient account created! Welcome to MediCare.');
        navigate('/patient/dashboard');
      } else {
        await registerDoctor({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          specialization: form.specialization,
          departmentId: form.departmentId,
          qualifications: form.qualifications,
          experienceYears: form.experienceYears,
          consultationFee: form.consultationFee,
          licenseNumber: form.licenseNumber,
          bio: form.bio,
        });
        toast.success('Doctor registration submitted! Pending admin approval.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-teal-50 via-white to-sky-50 px-4 py-12">
      <div className="mx-auto w-full max-w-xl">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-sky-600 text-white shadow-md">
            <HeartPulse className="h-6 w-6" />
          </div>
          <span className="font-display text-2xl font-extrabold text-slate-900">
            Medi<span className="text-teal-600">Care</span>
          </span>
        </Link>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5">
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Create Your Account</h1>
          <p className="mt-1 text-sm text-slate-500">Join MediCare as a Patient or register as a Medical Specialist</p>

          {/* Role Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => setRoleTab('patient')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                roleTab === 'patient' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <User className="h-4 w-4" />
              Patient
            </button>
            <button
              type="button"
              onClick={() => setRoleTab('doctor')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                roleTab === 'doctor' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              Doctor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                name="name"
                required
                placeholder={roleTab === 'doctor' ? 'Dr. Full Name' : 'Full Name'}
                value={form.name}
                onChange={handleChange}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              />
              <input
                name="phone"
                placeholder="Phone Number"
                value={form.phone}
                onChange={handleChange}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                name="email"
                type="email"
                required
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              />
              <input
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={form.password}
                onChange={handleChange}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              />
            </div>

            {roleTab === 'patient' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  >
                    <option value="Prefer not to say">Gender (Optional)</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <select
                    name="bloodGroup"
                    value={form.bloodGroup}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  >
                    <option value="Unknown">Blood Group (Optional)</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  name="address"
                  placeholder="Residential Address"
                  value={form.address}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                />
              </>
            ) : (
              <>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
                  Doctor registrations require administrator approval before you can sign in.
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    name="specialization"
                    required
                    placeholder="Specialization (e.g. Cardiologist)"
                    value={form.specialization}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  />
                  <select
                    name="departmentId"
                    required
                    value={form.departmentId}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  >
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    name="qualifications"
                    required
                    placeholder="Qualifications (e.g. MBBS, MD)"
                    value={form.qualifications}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  />
                  <input
                    name="licenseNumber"
                    required
                    placeholder="Medical License Number"
                    value={form.licenseNumber}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    name="experienceYears"
                    type="number"
                    min="0"
                    placeholder="Years of Experience"
                    value={form.experienceYears}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  />
                  <input
                    name="consultationFee"
                    type="number"
                    min="0"
                    placeholder="Consultation Fee (INR)"
                    value={form.consultationFee}
                    onChange={handleChange}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <textarea
                  name="bio"
                  rows={2}
                  placeholder="Short professional bio"
                  value={form.bio}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                />
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : roleTab === 'patient' ? 'Create Patient Account' : 'Submit Doctor Application'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
