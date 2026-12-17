import React, { useState } from 'react';
import { Mail, MapPin, Briefcase, GraduationCap, Wrench, Send } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import SeoMeta from '../components/SeoMeta';

export default function ContactPage() {
  const [tab, setTab] = useState('client');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const [clientForm, setClientForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    serviceType: 'Software Development',
    requirements: '',
  });
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    phone: '',
    interestedProgram: 'ServiceNow ITSM & Developer Mastery',
    message: '',
  });
  const [techForm, setTechForm] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'General Support',
    priority: 'Medium',
    subject: '',
    description: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (tab === 'client') {
        const { data } = await api.post('/public/enquiries/client', clientForm);
        addToast(data.message, 'success');
        setClientForm({ name: '', email: '', phone: '', companyName: '', serviceType: 'Software Development', requirements: '' });
      } else if (tab === 'student') {
        const { data } = await api.post('/public/enquiries/student', studentForm);
        addToast(data.message, 'success');
        setStudentForm({ name: '', email: '', phone: '', interestedProgram: 'ServiceNow ITSM & Developer Mastery', message: '' });
      } else {
        const { data } = await api.post('/public/support/technical', techForm);
        addToast(data.message, 'success');
        setTechForm({ name: '', email: '', phone: '', category: 'General Support', priority: 'Medium', subject: '', description: '' });
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50">
      <SeoMeta
        title="Contact HelperImmerse | Start Your Software Project or Course Enquiry"
        description="Submit a client project requirement, student course enquiry, or technical support ticket directly to HelperImmerse. Email laxmi.helperimmerse@gmail.com."
        canonicalPath="/contact"
      />
      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">Contact HelperImmerse</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Start a Project, Enroll in Training, or Request Technical Support
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg">
            Reach us directly at{' '}
            <a href="mailto:laxmi.helperimmerse@gmail.com" className="text-sky-400 underline">
              laxmi.helperimmerse@gmail.com
            </a>{' '}
            or submit a structured enquiry below.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">Direct Channels</h2>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-brand-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">Official Email</div>
                <a href="mailto:laxmi.helperimmerse@gmail.com" className="text-sm font-semibold text-slate-900 hover:text-brand-700">
                  laxmi.helperimmerse@gmail.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-brand-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">Headquarters</div>
                <div className="text-sm text-slate-700">India &amp; Remote Global Delivery</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-brand-950 text-white p-6 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">Guaranteed Persistence</div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every enquiry submitted here is stored directly in MongoDB Atlas and routed to the HelperImmerse Admin
              Console alongside email notifications.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'client', label: 'Client Enquiry', icon: Briefcase },
              { id: 'student', label: 'Student Enquiry', icon: GraduationCap },
              { id: 'technical', label: 'Technical Support', icon: Wrench },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  tab === item.id ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            {tab === 'client' && (
              <>
                <input
                  type="text"
                  required
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  placeholder="Full Name"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="email"
                  required
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  placeholder="Business Email"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={clientForm.companyName}
                  onChange={(e) => setClientForm({ ...clientForm, companyName: e.target.value })}
                  placeholder="Company Name"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={clientForm.serviceType}
                  onChange={(e) => setClientForm({ ...clientForm, serviceType: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option>Software Development</option>
                  <option>Web Application Development</option>
                  <option>API Development</option>
                  <option>ServiceNow Development</option>
                  <option>IT Consulting</option>
                  <option>Technical Support</option>
                </select>
                <textarea
                  rows={4}
                  required
                  value={clientForm.requirements}
                  onChange={(e) => setClientForm({ ...clientForm, requirements: e.target.value })}
                  placeholder="Project scope & requirements..."
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </>
            )}

            {tab === 'student' && (
              <>
                <input
                  type="text"
                  required
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  placeholder="Full Name"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="email"
                  required
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  placeholder="Email Address"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={studentForm.phone}
                  onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                  placeholder="Phone / WhatsApp"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={studentForm.interestedProgram}
                  onChange={(e) => setStudentForm({ ...studentForm, interestedProgram: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option>ServiceNow ITSM &amp; Developer Mastery</option>
                  <option>ServiceNow ITOM, Discovery &amp; CMDB Specialist</option>
                  <option>Production MERN Stack Architect Bootcamp</option>
                </select>
                <textarea
                  rows={4}
                  required
                  value={studentForm.message}
                  onChange={(e) => setStudentForm({ ...studentForm, message: e.target.value })}
                  placeholder="Tell us what program or batch information you need..."
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </>
            )}

            {tab === 'technical' && (
              <>
                <input
                  type="text"
                  required
                  value={techForm.name}
                  onChange={(e) => setTechForm({ ...techForm, name: e.target.value })}
                  placeholder="Full Name"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="email"
                  required
                  value={techForm.email}
                  onChange={(e) => setTechForm({ ...techForm, email: e.target.value })}
                  placeholder="Email Address"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={techForm.category}
                  onChange={(e) => setTechForm({ ...techForm, category: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option>General Support</option>
                  <option>Platform Access</option>
                  <option>Course Content</option>
                  <option>Client System</option>
                  <option>ServiceNow Incident</option>
                  <option>API / Integration</option>
                </select>
                <select
                  value={techForm.priority}
                  onChange={(e) => setTechForm({ ...techForm, priority: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
                <input
                  type="text"
                  required
                  value={techForm.subject}
                  onChange={(e) => setTechForm({ ...techForm, subject: e.target.value })}
                  placeholder="Issue Subject"
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={techForm.description}
                  onChange={(e) => setTechForm({ ...techForm, description: e.target.value })}
                  placeholder="Describe the technical issue in detail..."
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Send Enquiry'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
