import React, { useEffect, useState } from 'react';
import { Code2, CheckCircle2, Layers, Send } from 'lucide-react';
import api, { getPublicFileUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import SeoMeta from '../components/SeoMeta';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    serviceType: 'Software Development',
    budgetRange: 'To Be Discussed',
    timeline: 'Flexible',
    requirements: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    Promise.all([api.get('/public/services'), api.get('/public/portfolio')])
      .then(([srvRes, portRes]) => {
        setServices(srvRes.data.services || []);
        setPortfolio(portRes.data.projects || []);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/public/enquiries/client', form);
      addToast(data.message || 'Project request submitted!', 'success');
      setForm({
        name: '',
        email: '',
        phone: '',
        companyName: '',
        serviceType: 'Software Development',
        budgetRange: 'To Be Discussed',
        timeline: 'Flexible',
        requirements: '',
      });
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to submit enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50">
      <SeoMeta
        title="Custom MERN, ServiceNow & AI Software Development Startup | HelperImmerse"
        description="Hire HelperImmerse for ServiceNow all-modules engineering (ITSM, ITOM, CMDB, HAM, SAM, HRSD, SecOps), MERN web & mobile apps, REST APIs, AI automation, and graphic design."
        canonicalPath="/services"
      />
      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            Enterprise Engineering Services
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Software, ServiceNow &amp; IT Consulting Solutions
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
            From full-stack MERN applications and REST APIs to ServiceNow ITSM/ITOM architecture and dedicated
            technical support, we deliver secure, maintainable software systems.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => (
            <div key={srv._id} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="h-11 w-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">{srv.category}</div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">{srv.title}</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{srv.fullDescription || srv.shortDescription}</p>
              <ul className="space-y-1.5 pt-2">
                {(srv.deliverables || []).map((d) => (
                  <li key={d} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                {(srv.technologies || []).map((tech) => (
                  <span key={tech} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Portfolio Showcase */}
        {portfolio.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Layers className="h-5 w-5 text-brand-700" />
              <h2 className="font-display text-2xl font-bold text-slate-900">Featured Delivery Portfolio</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {portfolio.map((proj) => (
                <div key={proj._id} className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                  {proj.imageFileId && (
                    <img
                      src={getPublicFileUrl(proj.imageFileId)}
                      alt={proj.title}
                      className="w-full h-44 object-cover bg-slate-100"
                    />
                  )}
                  <div className="p-6 space-y-2.5">
                    <div className="text-xs font-semibold text-brand-700 uppercase">{proj.clientSector}</div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{proj.title}</h3>
                    <p className="text-sm text-slate-600">{proj.summary}</p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {(proj.technologies || []).map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Request a Proposal */}
        <div className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 shadow-sm">
          <h2 className="font-display text-2xl font-bold text-slate-900">Request a Project Proposal</h2>
          <p className="text-sm text-slate-600 mt-1 mb-6">
            Share your software, API, or ServiceNow requirements. Every submission is persisted securely and reviewed by
            our solutions architects.
          </p>

          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your Full Name"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Business Email"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Company Name"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={form.serviceType}
              onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              <option>Software Development</option>
              <option>Web Application Development</option>
              <option>API Development</option>
              <option>ServiceNow Development</option>
              <option>IT Consulting</option>
              <option>Technical Support</option>
            </select>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone Number"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={form.timeline}
              onChange={(e) => setForm({ ...form, timeline: e.target.value })}
              placeholder="Desired Timeline (e.g. 6-8 Weeks)"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={4}
              required
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              placeholder="Describe your project goals, architecture needs, or ServiceNow scope..."
              className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Submit Project Request'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
