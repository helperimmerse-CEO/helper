import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, FileCheck2, Upload, Download, CheckCircle2, Sparkles } from 'lucide-react';
import api, { downloadProtectedFile } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PAID_CAREER_SUPPORT_OFFERINGS } from '../utils/catalogHelpers';

export default function CareerHubTab() {
  const { user } = useAuth();
  const [workspace, setWorkspace] = useState({ resumeChecks: [], jobApplications: [], openJobs: [] });
  const [loading, setLoading] = useState(true);
  const [resumeForm, setResumeForm] = useState({ targetRole: '', experienceSummary: '' });
  const [resumeFile, setResumeFile] = useState(null);
  const [applyJobId, setApplyJobId] = useState('');
  const [applyForm, setApplyForm] = useState({ experienceYears: '1-3 Years', portfolioUrl: '', coverLetter: '' });
  const [applyResume, setApplyResume] = useState(null);
  const [paidSupportForm, setPaidSupportForm] = useState({
    supportTopic: PAID_CAREER_SUPPORT_OFFERINGS[0],
    details: '',
  });
  const [sendingSupport, setSendingSupport] = useState(false);
  const { addToast } = useToast();

  const loadWorkspace = useCallback(async () => {
    try {
      const res = await api.get('/user/workspace');
      setWorkspace(res.data);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not load career hub.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleResumeCheckSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('targetRole', resumeForm.targetRole);
      fd.append('experienceSummary', resumeForm.experienceSummary);
      if (resumeFile) fd.append('resume', resumeFile);
      const res = await api.post('/user/resume-checks', fd);
      addToast(res.data.message, 'success');
      setResumeForm({ targetRole: '', experienceSummary: '' });
      setResumeFile(null);
      loadWorkspace();
    } catch (err) {
      addToast(err.response?.data?.message || 'Resume submission failed.', 'error');
    }
  };

  const handleApplyJob = async (e) => {
    e.preventDefault();
    if (!applyJobId) return;
    try {
      const fd = new FormData();
      fd.append('experienceYears', applyForm.experienceYears);
      fd.append('portfolioUrl', applyForm.portfolioUrl);
      fd.append('coverLetter', applyForm.coverLetter);
      if (applyResume) fd.append('resume', applyResume);
      const res = await api.post(`/user/jobs/${applyJobId}/apply`, fd);
      addToast(res.data.message, 'success');
      setApplyJobId('');
      setApplyForm({ experienceYears: '1-3 Years', portfolioUrl: '', coverLetter: '' });
      setApplyResume(null);
      loadWorkspace();
    } catch (err) {
      addToast(err.response?.data?.message || 'Application failed.', 'error');
    }
  };

  const handlePaidCareerSupportSubmit = async (e) => {
    e.preventDefault();
    setSendingSupport(true);
    try {
      const res = await api.post('/public/enquiries/career-support', {
        name: user?.name || 'Portal User',
        email: user?.email || '',
        phone: user?.phone || '',
        supportTopic: paidSupportForm.supportTopic,
        details: paidSupportForm.details,
      });
      addToast(res.data.message || 'Paid Career & Job Support request submitted!', 'success');
      setPaidSupportForm({ supportTopic: PAID_CAREER_SUPPORT_OFFERINGS[0], details: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not submit Career & Job Support request.', 'error');
    } finally {
      setSendingSupport(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading Career &amp; Resume Hub...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Free vs Paid Clarity Banner */}
      <div className="rounded-2xl bg-slate-900 text-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
            Career Services Transparency
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Applying to HelperImmerse open jobs and submitting your resume for review is{' '}
            <strong className="text-emerald-300">FREE</strong>. Dedicated{' '}
            <strong className="text-amber-300">Career &amp; Job Support</strong> for external companies is a{' '}
            <strong className="text-amber-300">PAID</strong> customized service (honest support until you land a job if
            you have technical skills — no fake placement guarantees).
          </p>
        </div>
      </div>

      {/* Resume Check Request (FREE) */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-brand-700" /> Submit Resume for Check
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
              FREE
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Upload your CV/Resume (PDF or DOCX) for a free initial review and mentor feedback right here.
          </p>
          <form onSubmit={handleResumeCheckSubmit} className="space-y-3">
            <input
              type="text"
              required
              value={resumeForm.targetRole}
              onChange={(e) => setResumeForm({ ...resumeForm, targetRole: e.target.value })}
              placeholder="Target Role (e.g. ServiceNow Developer)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={3}
              value={resumeForm.experienceSummary}
              onChange={(e) => setResumeForm({ ...resumeForm, experienceSummary: e.target.value })}
              placeholder="Key skills, projects, or specific questions..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer text-xs font-medium text-slate-700">
              <Upload className="h-4 w-4 text-brand-700" />
              <span>{resumeFile ? resumeFile.name : 'Upload Resume (PDF, DOC, DOCX)'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold">
              Submit Resume for Check
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            My Resume Check Submissions ({workspace.resumeChecks?.length || 0})
          </h2>
          {!workspace.resumeChecks?.length ? (
            <p className="text-sm text-slate-500">No resume check requests submitted yet.</p>
          ) : (
            workspace.resumeChecks.map((rc) => (
              <div key={rc._id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-sm text-slate-900">{rc.targetRole}</div>
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-800 text-xs font-semibold">
                    {rc.status}
                  </span>
                </div>
                {rc.experienceSummary && <p className="text-xs text-slate-600">{rc.experienceSummary}</p>}
                {rc.adminNotes && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-900">
                    <strong>Reviewer Feedback:</strong> {rc.adminNotes}
                  </div>
                )}
                {rc.resumeFileId && (
                  <button
                    onClick={() => downloadProtectedFile(rc.resumeFileId._id, rc.resumeFileId.originalName)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Submitted Resume ({rc.resumeFileId.originalName})
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Open Jobs + My Applications */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-brand-700" /> Open Job Positions ({workspace.openJobs?.length || 0})
          </h2>
          {(workspace.openJobs || []).map((job) => (
            <div key={job._id} className="rounded-xl border border-slate-200 p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-brand-700">
                    {job.department} &bull; {job.location}
                  </div>
                  <div className="font-semibold text-slate-900">{job.title}</div>
                </div>
                <button
                  onClick={() => setApplyJobId(job._id)}
                  className="px-3.5 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800"
                >
                  Apply Now
                </button>
              </div>
              <p className="text-xs text-slate-600">{job.description}</p>
            </div>
          ))}

          {applyJobId && (
            <form onSubmit={handleApplyJob} className="rounded-xl bg-slate-50 border border-brand-200 p-4 space-y-3 mt-4">
              <div className="font-semibold text-sm text-slate-900">Complete Job Application</div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={applyForm.experienceYears}
                  onChange={(e) => setApplyForm({ ...applyForm, experienceYears: e.target.value })}
                  placeholder="Experience (e.g. 2 Years)"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <input
                  type="url"
                  value={applyForm.portfolioUrl}
                  onChange={(e) => setApplyForm({ ...applyForm, portfolioUrl: e.target.value })}
                  placeholder="Portfolio / LinkedIn URL"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={applyForm.coverLetter}
                onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })}
                placeholder="Brief cover note..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 bg-white cursor-pointer text-xs">
                <Upload className="h-3.5 w-3.5 text-brand-700" />
                <span>{applyResume ? applyResume.name : 'Attach Resume (PDF / DOCX)'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => setApplyResume(e.target.files?.[0] || null)}
                />
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setApplyJobId('')} className="px-3 py-1.5 text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-semibold">
                  Submit Application
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            My Job Applications ({workspace.jobApplications?.length || 0})
          </h2>
          {!workspace.jobApplications?.length ? (
            <p className="text-sm text-slate-500">You have not applied to any positions yet.</p>
          ) : (
            workspace.jobApplications.map((app) => (
              <div key={app._id} className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm text-slate-900">{app.job?.title}</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                    <CheckCircle2 className="h-3 w-3" /> {app.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  {app.job?.department} &bull; Applied {new Date(app.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Paid Career & Job Support Section */}
      <div className="rounded-2xl bg-white border border-amber-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-600" /> Career &amp; Job Support (External Companies)
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
            PAID SERVICE &bull; CUSTOM PRICING
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Need structured help landing roles in external companies? Request our paid support covering{' '}
          <strong>
            Resume Building &amp; Reviews, Interview Preparation, Mock Interviews, Job Application Guidance, Career
            Roadmaps, and Job Opportunities &amp; Application Support
          </strong>
          . We work honestly with skilled learners until they land a job (without fake guarantees); if you want to build
          skills first, enroll in a HelperImmerse course.
        </p>
        <form onSubmit={handlePaidCareerSupportSubmit} className="grid sm:grid-cols-3 gap-3">
          <select
            value={paidSupportForm.supportTopic}
            onChange={(e) => setPaidSupportForm({ ...paidSupportForm, supportTopic: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm"
          >
            {PAID_CAREER_SUPPORT_OFFERINGS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={paidSupportForm.details}
            onChange={(e) => setPaidSupportForm({ ...paidSupportForm, details: e.target.value })}
            placeholder="Describe your target role, skills & support needed..."
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm"
          />
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={sendingSupport}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-60"
            >
              {sendingSupport ? 'Submitting...' : 'Request Paid Career & Job Support'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
