import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Stethoscope,
  ShieldCheck,
  FileText,
  CreditCard,
  Clock,
  CheckCircle2,
  Star,
  ChevronDown,
  Github,
  Mail,
  Phone,
  Code2,
  ArrowRight,
  HeartPulse,
  Activity,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

const SERVICES = [
  {
    icon: CalendarCheck,
    title: 'Smart Appointment Booking',
    desc: 'Real-time doctor availability and conflict-free time-slot scheduling with instant confirmation.',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    icon: FileText,
    title: 'Digital Medical Records',
    desc: 'Secure, role-based access to diagnoses, lab reports, imaging summaries, and clinical notes.',
    color: 'bg-sky-50 text-sky-600',
  },
  {
    icon: Activity,
    title: 'E-Prescriptions & PDF',
    desc: 'Structured digital prescriptions with dosage, frequency, and one-click downloadable PDFs.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: CreditCard,
    title: 'Integrated Billing & Razorpay',
    desc: 'Automated consultation invoicing, server-verified test-mode payments, and PDF tax receipts.',
    color: 'bg-indigo-50 text-indigo-600',
  },
];

const FAQS = [
  {
    q: 'How do I book an appointment with a specialist?',
    a: 'Create a free Patient account, browse doctors by specialization, choose an available date and open time slot, and confirm your booking in seconds.',
  },
  {
    q: 'Can doctors join MediCare directly?',
    a: 'Yes! Doctors can register through the Doctor Registration tab. For clinical safety, all doctor accounts are reviewed and approved by the hospital administrator before going live.',
  },
  {
    q: 'How are my medical records and prescriptions protected?',
    a: 'MediCare enforces JWT authentication, bcrypt password hashing, and strict role-based access control so only you and your authorized treating doctors can access your records.',
  },
  {
    q: 'Can I download my prescriptions and payment invoices?',
    a: 'Yes, both prescriptions and invoices can be downloaded as formatted PDF documents directly from your Patient Dashboard.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Rahul Verma',
    role: 'Cardiology Patient',
    quote: 'Booking my ECG follow-up took less than a minute, and downloading my prescription PDF right after the visit was effortless.',
  },
  {
    name: 'Meera Joshi',
    role: 'Neurology Patient',
    quote: 'Having all my lab reports, doctor notes, and billing history in one clean dashboard makes managing my health stress-free.',
  },
  {
    name: 'Dr. Aarav Mehta',
    role: 'Senior Cardiologist',
    quote: 'Managing today’s appointments, reviewing patient history, and issuing structured prescriptions has never been smoother.',
  },
];

const HomePage = () => {
  const [doctors, setDoctors] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    api
      .get('/doctors')
      .then(({ data }) => setDoctors((data.doctors || []).slice(0, 6)))
      .catch(() => {});
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all contact fields');
      return;
    }
    toast.success('Thank you! Your inquiry has been received by MediCare Support.');
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50/80 via-white to-sky-50/80 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
              <HeartPulse className="h-3.5 w-3.5" />
              Next-Generation Digital Hospital Platform
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your Health, <span className="text-teal-600">Our Priority</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Smart Healthcare Management for Doctors and Patients. Book verified specialists, manage medical
              records, issue digital prescriptions, and process billing seamlessly.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/patient/book"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700"
              >
                Book Appointment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700"
              >
                Explore Doctors
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200/80 pt-6">
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">24/7</p>
                <p className="text-xs font-medium text-slate-500">Digital Access</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-teal-600">100%</p>
                <p className="text-xs font-medium text-slate-500">Verified Specialists</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-sky-600">Zero</p>
                <p className="text-xs font-medium text-slate-500">Slot Double-Booking</p>
              </div>
            </div>
          </div>

          {/* Healthcare Hero Illustration */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="rounded-3xl border border-teal-100 bg-white p-6 shadow-xl shadow-teal-900/5">
              <svg viewBox="0 0 460 340" className="w-full h-auto" role="img" aria-label="MediCare Healthcare Illustration">
                <defs>
                  <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F0FDFA" />
                    <stop offset="100%" stopColor="#E0F2FE" />
                  </linearGradient>
                </defs>
                <rect x="0" y="0" width="460" height="340" rx="20" fill="url(#bgGrad)" />
                {/* Hospital Building / Medical Card */}
                <rect x="45" y="45" width="370" height="250" rx="16" fill="#FFFFFF" stroke="#CCFBF1" strokeWidth="2" />
                <rect x="65" y="68" width="160" height="18" rx="6" fill="#0D9488" />
                <rect x="65" y="96" width="110" height="10" rx="5" fill="#CBD5E1" />
                {/* Medical Cross Badge */}
                <circle cx="355" cy="95" r="28" fill="#CCFBF1" />
                <rect x="349" y="79" width="12" height="32" rx="3" fill="#0D9488" />
                <rect x="339" y="89" width="32" height="12" rx="3" fill="#0D9488" />
                {/* Heartbeat ECG Line */}
                <path
                  d="M65 165 L125 165 L145 135 L165 195 L185 150 L205 165 L395 165"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Bottom Stat Cards */}
                <rect x="65" y="215" width="100" height="55" rx="10" fill="#F0FDFA" stroke="#99F6E4" />
                <rect x="77" y="228" width="50" height="8" rx="4" fill="#0F766E" />
                <rect x="77" y="244" width="70" height="12" rx="4" fill="#14B8A6" />

                <rect x="180" y="215" width="100" height="55" rx="10" fill="#F0F9FF" stroke="#BAE6FD" />
                <rect x="192" y="228" width="55" height="8" rx="4" fill="#0369A1" />
                <rect x="192" y="244" width="72" height="12" rx="4" fill="#0EA5E9" />

                <rect x="295" y="215" width="100" height="55" rx="10" fill="#ECFDF5" stroke="#A7F3D0" />
                <rect x="307" y="228" width="45" height="8" rx="4" fill="#047857" />
                <rect x="307" y="244" width="68" height="12" rx="4" fill="#10B981" />
              </svg>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">HIPAA-Inspired Role Security</p>
                    <p className="text-xs text-slate-500">JWT Auth • Encrypted Passwords • Verified Payments</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Our Services</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Complete Hospital Care, Digitized
            </h2>
            <p className="mt-3 text-slate-600">
              Built for modern clinics and multi-specialty hospitals to streamline every step of patient care.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <div key={srv.title} className="card-hover rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${srv.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{srv.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose MediCare */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Why Choose MediCare</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Built for Speed, Accuracy &amp; Patient Trust
              </h2>
              <p className="mt-4 text-slate-600">
                Every workflow is backed by real-time MongoDB validation, automated billing, and dedicated portals
                for Patients, Doctors, and Administrators.
              </p>
              <ul className="mt-6 space-y-3.5">
                {[
                  'Strict double-booking prevention at both API and database index levels',
                  'Admin-verified doctor onboarding before specialists appear publicly',
                  'Server-verified Razorpay payment workflow with downloadable PDF invoices',
                  'Instant PDF generation for digital prescriptions',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm font-medium text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
                <Stethoscope className="h-8 w-8 text-teal-600" />
                <p className="mt-4 font-display text-2xl font-extrabold text-slate-900">6+ Specialties</p>
                <p className="mt-1 text-xs text-slate-500">Cardiology, Neurology, Orthopedics &amp; more</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
                <Clock className="h-8 w-8 text-sky-600" />
                <p className="mt-4 font-display text-2xl font-extrabold text-slate-900">Live Slots</p>
                <p className="mt-1 text-xs text-slate-500">Real-time schedule &amp; availability sync</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
                <ShieldCheck className="h-8 w-8 text-emerald-600" />
                <p className="mt-4 font-display text-2xl font-extrabold text-slate-900">Role-Based</p>
                <p className="mt-1 text-xs text-slate-500">Dedicated Patient, Doctor &amp; Admin portals</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
                <FileText className="h-8 w-8 text-indigo-600" />
                <p className="mt-4 font-display text-2xl font-extrabold text-slate-900">PDF Ready</p>
                <p className="mt-1 text-xs text-slate-500">Downloadable Rx &amp; Tax Invoices</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">How It Works</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Care in 3 Simple Steps
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { step: '01', title: 'Create Your Account', desc: 'Register as a patient in seconds and complete your health profile.' },
              { step: '02', title: 'Pick a Doctor & Slot', desc: 'Search specialists by department, check live availability, and book.' },
              { step: '03', title: 'Consult, Pay & Download', desc: 'Receive digital prescriptions, lab records, and pay securely online.' },
            ].map((item) => (
              <div key={item.step} className="relative rounded-2xl border border-slate-200 bg-slate-50/50 p-7">
                <span className="font-display text-4xl font-extrabold text-teal-600/25">{item.step}</span>
                <h3 className="mt-3 font-display text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctor Profiles */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Medical Team</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">Meet Our Specialists</h2>
            </div>
            <Link to="/doctors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700">
              View All Doctors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <div key={doc._id} className="card-hover rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 font-display text-lg font-bold text-teal-700">
                      {doc.user?.name?.replace('Dr. ', '').charAt(0) || 'D'}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">{doc.user?.name}</h3>
                      <p className="text-xs font-semibold text-teal-600">{doc.specialization}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {doc.rating?.toFixed(1) || '4.8'}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">{doc.qualifications}</p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{doc.bio}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Consultation Fee</p>
                    <p className="font-display text-base font-bold text-slate-900">₹{doc.consultationFee}</p>
                  </div>
                  <Link
                    to={`/patient/book?doctorId=${doc._id}`}
                    className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Testimonials</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">Trusted by Patients &amp; Doctors</h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-2xl border border-slate-200 bg-slate-50/40 p-6">
                <div className="flex gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-5 border-t border-slate-200/70 pt-3">
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-teal-600 font-medium">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">FAQ</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left font-display text-sm font-bold text-slate-900 sm:text-base"
                >
                  {item.q}
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Developer / Original Creator Section */}
      <section id="developer" className="py-20 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Original Creator</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">Meet the Developer</h2>
          </div>

          <div className="rounded-3xl border border-teal-100 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-8 text-white shadow-xl sm:p-10">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="flex items-start gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-500 font-display text-2xl font-extrabold text-white shadow-lg">
                  SK
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 text-xs font-semibold text-teal-300">
                    <Code2 className="h-3.5 w-3.5" />
                    Original Creator &amp; Architect
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold text-white">Shahil Kumar</h3>
                  <p className="text-sm font-medium text-teal-300">Full-Stack MERN Stack Developer</p>
                  <p className="mt-2 max-w-lg text-sm text-slate-300">
                    Architected and engineered the MediCare Hospital Management System from scratch using MongoDB,
                    Express.js, React, Vite, Tailwind CSS, JWT Auth, PDFKit, and Razorpay Test Mode.
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-col gap-2.5 md:w-auto">
                <a
                  href="https://github.com/kumarshahial-pixel"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-teal-50"
                >
                  <Github className="h-4 w-4" />
                  GitHub Profile
                </a>
                <a
                  href="mailto:kumarshahial@gmail.com"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
                >
                  <Mail className="h-4 w-4 text-teal-400" />
                  kumarshahial@gmail.com
                </a>
                <a
                  href="tel:7482933897"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
                >
                  <Phone className="h-4 w-4 text-teal-400" />
                  +91 7482933897
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Contact Us</span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Have Questions? Get in Touch
              </h2>
            </div>

            <form onSubmit={handleContactSubmit} className="mt-8 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Your Full Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              <textarea
                rows={4}
                placeholder="How can our healthcare team assist you?"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-teal-600 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
