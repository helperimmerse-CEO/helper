import React, { useEffect, useState } from 'react';
import { Briefcase, MapPin, Clock, Upload, CheckCircle2, HelpCircle, FileUp } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { PAID_CAREER_SUPPORT_OFFERINGS } from '../utils/catalogHelpers';
import SeoMeta from '../components/SeoMeta';

export default function CareersPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [activeSection, setActiveSection] = useState('jobs');
  const [applyForm, setApplyForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    experienceYears: '1-3 Years',
    portfolioUrl: '',
    coverLetter: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeForm, setResumeForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    targetRole: '',
    experienceSummary: '',
  });
  const [talentResumeFile, setTalentResumeFile] = useState(null);
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    phone: '',
    supportTopic: PAID_CAREER_SUPPORT_OFFERINGS[0],
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const { addToast } = useToast();

  useEffect(() => {
    api
      .get('/public/jobs')
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => {});
  }, []);

  const handleJobApply = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(applyForm).forEach(([k, v]) => fd.append(k, v));
      if (resumeFile) fd.append('resume', resumeFile);
      const { data } = await api.post(`/public/jobs/${selectedJob._id}/apply`, fd);
      addToast(data.message || 'Application submitted!', 'success');
      setSelectedJob(null);
      setApplyForm({ fullName: '', email: '', phone: '', experienceYears: '1-3 Years', portfolioUrl: '', coverLetter: '' });
      setResumeFile(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Application failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResumePoolSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(resumeForm).forEach(([k, v]) => fd.append(k, v));
      if (talentResumeFile) fd.append('resume', talentResumeFile);
      const { data } = await api.post('/public/enquiries/resume-request', fd);
      addToast(data.message || 'Resume submitted!', 'success');
      setResumeForm({ fullName: '', email: '', phone: '', targetRole: '', experienceSummary: '' });
      setTalentResumeFile(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Resume submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCareerSupportSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/public/enquiries/career-support', supportForm);
      addToast(data.message || 'Paid Career & Job Support request logged!', 'success');
      setSupportForm({ name: '', email: '', phone: '', supportTopic: PAID_CAREER_SUPPORT_OFFERINGS[0], details: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Request failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50">
      <SeoMeta
        title="Tech Careers, Free Resume Review & Paid Career Support | HelperImmerse"
        description="Apply to HelperImmerse job openings and request an initial resume check for free, or book Paid Career & Job Support for mock interviews, roadmaps, and external applications."
        canonicalPath="/careers"
      />
      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            Careers &amp; Career Support at HelperImmerse
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Open Positions, Free Resume Check &amp; Paid Career &amp; Job Support
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
            Applying to HelperImmerse open jobs and submitting your resume for an initial check are completely{' '}
            <strong className="text-emerald-300">FREE</strong>. Need dedicated end-to-end preparation and external job
            application help? Explore our <strong className="text-amber-300">Paid Career &amp; Job Support</strong>{' '}
            program (customized fee discussed directly).
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Switcher */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'jobs', label: 'Open Positions (Free Apply)', icon: Briefcase },
            { id: 'resume', label: 'Submit Resume for Review (Free)', icon: FileUp },
            { id: 'support', label: 'Career & Job Support (Paid)', icon: HelpCircle },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeSection === tab.id
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeSection === 'jobs' && (
          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-slate-600">
                No open positions right now. Submit your resume via the &ldquo;Submit Resume&rdquo; tab!
              </div>
            ) : (
              jobs.map((job) => (
                <div
                  key={job._id}
                  className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold">
                        {job.department}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {job.employmentType} &bull; {job.experienceLevel}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900">{job.title}</h2>
                    <p className="text-sm text-slate-600">{job.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(job.skills || []).map((s) => (
                        <span key={s} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <button
                      onClick={() => setSelectedJob(job)}
                      className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
                    >
                      View &amp; Apply
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeSection === 'resume' && (
          <div className="max-w-3xl rounded-2xl bg-white border border-slate-200 p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h2 className="font-display text-2xl font-bold text-slate-900">Submit Your Resume (Free Check)</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                FREE RESUME REVIEW
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-1 mb-6">
              Applying to open jobs at HelperImmerse and requesting a resume review is <strong>free</strong>. For
              full paid resume rebuilding, mock interviews &amp; external job application support, use the{' '}
              <button
                type="button"
                onClick={() => setActiveSection('support')}
                className="text-brand-700 font-semibold underline"
              >
                Career &amp; Job Support (Paid)
              </button>{' '}
              tab.
            </p>
            <form onSubmit={handleResumePoolSubmit} className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={resumeForm.fullName}
                onChange={(e) => setResumeForm({ ...resumeForm, fullName: e.target.value })}
                placeholder="Full Name"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="email"
                required
                value={resumeForm.email}
                onChange={(e) => setResumeForm({ ...resumeForm, email: e.target.value })}
                placeholder="Email Address"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={resumeForm.phone}
                onChange={(e) => setResumeForm({ ...resumeForm, phone: e.target.value })}
                placeholder="Phone Number"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                value={resumeForm.targetRole}
                onChange={(e) => setResumeForm({ ...resumeForm, targetRole: e.target.value })}
                placeholder="Target Role (e.g. ServiceNow Developer)"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                value={resumeForm.experienceSummary}
                onChange={(e) => setResumeForm({ ...resumeForm, experienceSummary: e.target.value })}
                placeholder="Brief summary of skills & experience..."
                className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="sm:col-span-2">
                <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer hover:border-brand-400">
                  <Upload className="h-5 w-5 text-brand-700" />
                  <span className="text-sm text-slate-700">
                    {talentResumeFile ? talentResumeFile.name : 'Attach Resume (PDF, DOC, DOCX — max 10MB)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setTalentResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm"
                >
                  {submitting ? 'Submitting...' : 'Submit Resume'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeSection === 'support' && (
          <div className="max-w-4xl rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Paid Career &amp; Job Support Program
                </h2>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  PAID SERVICE &bull; CUSTOM FEE
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Applying for jobs at HelperImmerse and sharing your resume for review is <strong>free</strong>. However,
                dedicated Career &amp; Job Support for external companies is a <strong>paid customized service</strong>{' '}
                (pricing is discussed after reviewing your background and goals).
              </p>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {PAID_CAREER_SUPPORT_OFFERINGS.map((item) => (
                  <div
                    key={item}
                    className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 flex items-center gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4 text-brand-700 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 leading-relaxed">
                <strong>Important Transparency Policy:</strong> We do <strong>not</strong> make fake promises or
                offer guaranteed job placement. If you already possess core technical skills, we work closely with you
                across resume building, mock interviews, and job application support until you land a role. If you need
                stronger technical depth first, you can enroll in our ServiceNow or technical training courses.
              </div>
            </div>

            <form onSubmit={handleCareerSupportSubmit} className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={supportForm.name}
                onChange={(e) => setSupportForm({ ...supportForm, name: e.target.value })}
                placeholder="Full Name"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="email"
                required
                value={supportForm.email}
                onChange={(e) => setSupportForm({ ...supportForm, email: e.target.value })}
                placeholder="Email Address"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={supportForm.phone}
                onChange={(e) => setSupportForm({ ...supportForm, phone: e.target.value })}
                placeholder="Phone Number"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <select
                value={supportForm.supportTopic}
                onChange={(e) => setSupportForm({ ...supportForm, supportTopic: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                {PAID_CAREER_SUPPORT_OFFERINGS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
              <textarea
                rows={4}
                required
                value={supportForm.details}
                onChange={(e) => setSupportForm({ ...supportForm, details: e.target.value })}
                placeholder="Share your target roles, current skills, and which paid Career & Job Support services you want..."
                className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm"
                >
                  {submitting ? 'Sending...' : 'Request Paid Career & Job Support'}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Job Details + Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-brand-700 uppercase">{selectedJob.department}</div>
                <h3 className="font-display text-2xl font-bold text-slate-900">{selectedJob.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedJob.location} &bull; {selectedJob.employmentType} &bull; {selectedJob.experienceLevel}
                </p>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="px-3 py-1 rounded-lg bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
            </div>

            <p className="text-sm text-slate-600">{selectedJob.description}</p>

            {selectedJob.requirements?.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm text-slate-900 mb-1.5">Requirements</h4>
                <ul className="space-y-1">
                  {selectedJob.requirements.map((r) => (
                    <li key={r} className="text-sm text-slate-700 flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleJobApply} className="pt-4 border-t border-slate-200 grid sm:grid-cols-2 gap-3.5">
              <h4 className="sm:col-span-2 font-display font-bold text-lg text-slate-900">Apply for this Position</h4>
              <input
                type="text"
                required
                value={applyForm.fullName}
                onChange={(e) => setApplyForm({ ...applyForm, fullName: e.target.value })}
                placeholder="Full Name"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="email"
                required
                value={applyForm.email}
                onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                placeholder="Email Address"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                value={applyForm.phone}
                onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                placeholder="Phone Number"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={applyForm.experienceYears}
                onChange={(e) => setApplyForm({ ...applyForm, experienceYears: e.target.value })}
                placeholder="Years of Experience"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="url"
                value={applyForm.portfolioUrl}
                onChange={(e) => setApplyForm({ ...applyForm, portfolioUrl: e.target.value })}
                placeholder="LinkedIn / GitHub / Portfolio URL"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                value={applyForm.coverLetter}
                onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })}
                placeholder="Brief cover note..."
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer text-sm text-slate-700">
                  <Upload className="h-4 w-4 text-brand-700" />
                  <span>{resumeFile ? resumeFile.name : 'Upload Resume (PDF / DOCX)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
