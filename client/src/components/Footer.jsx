import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-display font-bold text-lg">
                H
              </div>
              <span className="font-display font-bold text-xl text-white">HelperImmerse</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Corporate software engineering, ServiceNow ITSM/ITOM delivery, and job-ready technical education built on
              production standards.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="h-4 w-4" />
              <span>HelperImmerse &amp; A change into the world</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About HelperImmerse
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition">
                  Software &amp; ServiceNow Services
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-white transition">
                  Client Delivery Portfolio
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition">
                  Engineering &amp; ServiceNow Blog
                </Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-white transition">
                  Careers &amp; Job Openings
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact &amp; Enquiries
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Academy &amp; Portals</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/education" className="hover:text-white transition">
                  ServiceNow ITSM &amp; ITOM Training
                </Link>
              </li>
              <li>
                <Link to="/education" className="hover:text-white transition">
                  Full-Stack MERN Engineering
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition inline-flex items-center gap-1">
                  Unified Account Login <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Student &amp; Client Registration
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Get in Touch</h3>
            <a
              href="mailto:laxmi.helperimmerse@gmail.com"
              className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white transition"
            >
              <Mail className="h-4 w-4 text-brand-400 shrink-0" />
              <span>laxmi.helperimmerse@gmail.com</span>
            </a>
            <div className="flex items-start gap-2.5 text-sm text-slate-400">
              <MapPin className="h-4 w-4 text-brand-400 shrink-0 mt-0.5" />
              <span>India &amp; Remote Global Delivery</span>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center mt-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-500 transition"
            >
              Start a Conversation
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} HelperImmerse. All rights reserved.</p>
          <p>Built on the MERN Stack • MongoDB Atlas • Express • React • Node.js</p>
        </div>
      </div>
    </footer>
  );
}
