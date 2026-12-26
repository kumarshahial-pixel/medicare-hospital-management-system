import { Link } from 'react-router-dom';
import { HeartPulse, Github, Mail, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                <HeartPulse className="h-6 w-6" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Medi<span className="text-teal-400">Care</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Smart Hospital Management System connecting patients, doctors, and administrators on one unified,
              secure digital healthcare platform.
            </p>
            <div className="mt-4 flex items-center gap-4">
              <a
                href="https://github.com/kumarshahial-pixel"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href="mailto:kumarshahial@gmail.com"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Mail className="h-4 w-4" />
                Email
              </a>
              <a
                href="tel:7482933897"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Phone className="h-4 w-4" />
                7482933897
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/doctors" className="hover:text-teal-400">Explore Doctors</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Patient Portal</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Doctor Portal</Link></li>
              <li><Link to="/register" className="hover:text-teal-400">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Departments</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>Cardiology</li>
              <li>Neurology</li>
              <li>Orthopedics</li>
              <li>Pediatrics &amp; General Care</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} MediCare Hospital Management System. All rights reserved.</p>
          <p className="font-medium text-teal-400">
            Designed &amp; Developed by Shahil Kumar | Full-Stack MERN Stack Developer
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
