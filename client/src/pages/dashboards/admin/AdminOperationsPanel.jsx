import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, Download, Layers, Megaphone, Settings, Upload, Trash2, Code2 } from 'lucide-react';
import api, { downloadProtectedFile } from '../../../services/api';
import { useToast } from '../../../context/ToastContext';

export default function AdminOperationsPanel({ subSection, onRefreshOverview }) {
  const { addToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [newJob, setNewJob] = useState({
    title: '',
    department: 'Engineering',
    location: 'Remote / India',
    employmentType: 'Full-Time',
    experienceLevel: '1-4 Years',
    salaryRange: 'Competitive',
    description: '',
    skills: 'React, Node.js, ServiceNow',
  });

  const [enquiries, setEnquiries] = useState({
    clientEnquiries: [],
    studentEnquiries: [],
    careerSupport: [],
    resumeRequests: [],
    technicalSupport: [],
  });
  const [resumeNotesMap, setResumeNotesMap] = useState({});

  const [portfolio, setPortfolio] = useState([]);
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({
    title: '',
    category: 'Engineering',
    shortDescription: '',
    fullDescription: '',
    deliverables: '',
    technologies: '',
    orderIndex: 1,
  });
  const [newProj, setNewProj] = useState({
    title: '',
    category: 'Enterprise Software',
    clientSector: 'Enterprise IT',
    duration: '8 Weeks',
    outcomeMetrics: '',
    summary: '',
    technologies: '',
  });
  const [projImage, setProjImage] = useState(null);
  const [projPdf, setProjPdf] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [notifForm, setNotifForm] = useState({ title: '', message: '', targetAudience: 'all', type: 'announcement' });

  const [settings, setSettings] = useState({
    companyName: '',
    tagline: '',
    contactEmail: '',
    supportPhone: '',
    headquarters: '',
    globalAnnouncement: '',
    globalAnnouncementActive: true,
    globalAnnouncementLink: '/education',
    heroBannerTitle: '',
    heroBannerSubtitle: '',
    upiId: '',
    paymentInstructions: '',
  });

  const loadData = useCallback(async () => {
    try {
      if (subSection === 'jobs') {
        const [jRes, aRes] = await Promise.all([api.get('/admin/jobs'), api.get('/admin/job-applications')]);
        setJobs(jRes.data.jobs || []);
        setApplications(aRes.data.applications || []);
      } else if (subSection === 'enquiries') {
        const res = await api.get('/admin/enquiries');
        setEnquiries(res.data);
      } else if (subSection === 'portfolio') {
        const res = await api.get('/admin/portfolio');
        setPortfolio(res.data.projects || []);
      } else if (subSection === 'services') {
        const res = await api.get('/admin/services');
        setServices(res.data.services || []);
      } else if (subSection === 'notifications') {
        const res = await api.get('/admin/notifications');
        setNotifications(res.data.notifications || []);
      } else if (subSection === 'settings') {
        const res = await api.get('/admin/settings');
        if (res.data.settings) setSettings(res.data.settings);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load data.', 'error');
    }
  }, [subSection, addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/jobs', newJob);
      addToast('Job published!', 'success');
      setNewJob({ title: '', department: 'Engineering', location: 'Remote / India', employmentType: 'Full-Time', experienceLevel: '1-4 Years', salaryRange: 'Competitive', description: '', skills: '' });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed.', 'error');
    }
  };

  const handleUpdateJobStatus = async (id, status) => {
    await api.patch(`/admin/jobs/${id}`, { status });
    addToast(`Job marked ${status}.`, 'success');
    loadData();
  };

  const handleDeleteJob = async (id) => {
    await api.delete(`/admin/jobs/${id}`);
    addToast('Job removed.', 'success');
    loadData();
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/services', newService);
      addToast('Service added!', 'success');
      setNewService({ title: '', category: 'Engineering', shortDescription: '', fullDescription: '', deliverables: '', technologies: '', orderIndex: 1 });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add service.', 'error');
    }
  };

  const handleToggleService = async (srv) => {
    await api.patch(`/admin/services/${srv._id}`, { isActive: !srv.isActive });
    addToast('Service visibility updated.', 'success');
    loadData();
  };

  const handleDeleteService = async (id) => {
    await api.delete(`/admin/services/${id}`);
    addToast('Service deleted.', 'success');
    loadData();
  };

  const handleUpdateAppStatus = async (id, status) => {
    await api.patch(`/admin/job-applications/${id}`, { status });
    addToast('Application status updated.', 'success');
    loadData();
  };

  const handleUpdateEnquiry = async (kind, id, status, adminNotes) => {
    await api.patch(`/admin/enquiries/${kind}/${id}`, {
      ...(status ? { status } : {}),
      ...(adminNotes !== undefined ? { adminNotes } : {}),
    });
    addToast('Record updated.', 'success');
    loadData();
    onRefreshOverview?.();
  };

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(newProj).forEach(([k, v]) => fd.append(k, v));
      if (projImage) fd.append('image', projImage);
      if (projPdf) fd.append('pdf', projPdf);
      await api.post('/admin/portfolio', fd);
      addToast('Portfolio project published!', 'success');
      setNewProj({ title: '', category: 'Enterprise Software', clientSector: 'Enterprise IT', duration: '8 Weeks', outcomeMetrics: '', summary: '', technologies: '' });
      setProjImage(null);
      setProjPdf(null);
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed.', 'error');
    }
  };

  const handleTogglePortfolio = async (proj) => {
    await api.patch(`/admin/portfolio/${proj._id}`, { isPublished: !proj.isPublished });
    addToast('Portfolio visibility updated.', 'success');
    loadData();
  };

  const handleDeletePortfolio = async (id) => {
    await api.delete(`/admin/portfolio/${id}`);
    addToast('Portfolio project removed.', 'success');
    loadData();
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/notifications', notifForm);
      addToast('Announcement sent!', 'success');
      setNotifForm({ title: '', message: '', targetAudience: 'all', type: 'announcement' });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed.', 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', settings);
      addToast('Website settings & global announcement updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed.', 'error');
    }
  };

  if (subSection === 'jobs') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-brand-700" /> Publish Job Opening
          </h2>
          <form onSubmit={handleCreateJob} className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newJob.title}
              onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
              placeholder="Job Title"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              value={newJob.department}
              onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
              placeholder="Department"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newJob.location}
              onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
              placeholder="Location"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={newJob.experienceLevel}
              onChange={(e) => setNewJob({ ...newJob, experienceLevel: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="Fresher / 0-1 Years">Experience: Fresher / 0-1 Years</option>
              <option value="1-2 Years">Experience: 1-2 Years</option>
              <option value="1-4 Years">Experience: 1-4 Years</option>
              <option value="3-6 Years">Experience: 3-6 Years</option>
              <option value="5+ Years">Experience: 5+ Years</option>
              <option value="Any Experience">Experience: Any / Commission-Based</option>
            </select>
            <select
              value={newJob.employmentType}
              onChange={(e) => setNewJob({ ...newJob, employmentType: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
              <option value="Commission-Based">Commission-Based</option>
            </select>
            <input
              type="text"
              value={newJob.salaryRange}
              onChange={(e) => setNewJob({ ...newJob, salaryRange: e.target.value })}
              placeholder="Compensation / Salary (e.g. 100% Commission-Based)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newJob.skills}
              onChange={(e) => setNewJob({ ...newJob, skills: e.target.value })}
              placeholder="Skills (comma-separated)"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              required
              value={newJob.description}
              onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
              placeholder="Role summary & description..."
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="sm:col-span-2">
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Publish Vacancy
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Vacancies ({jobs.length})</h2>
          {jobs.map((j) => (
            <div key={j._id} className="rounded-xl border border-slate-200 p-3.5 flex justify-between items-center text-sm">
              <div>
                <div className="font-semibold text-slate-900">{j.title}</div>
                <div className="text-xs text-slate-500">
                  {j.department} &bull; {j.location} &bull; Exp: {j.experienceLevel || '1-4 Years'} &bull;{' '}
                  {j.employmentType} ({j.salaryRange})
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={j.status}
                  onChange={(e) => handleUpdateJobStatus(j._id, e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                >
                  <option>Open</option>
                  <option>Paused</option>
                  <option>Closed</option>
                </select>
                <button
                  onClick={() => handleDeleteJob(j._id)}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                  title="Delete Vacancy"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Job Applications ({applications.length})</h2>
          {applications.map((app) => (
            <div key={app._id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap justify-between items-center gap-3 text-sm">
              <div>
                <div className="font-semibold text-slate-900">
                  {app.fullName} &mdash; <span className="text-brand-700">{app.job?.title}</span>
                </div>
                <div className="text-xs text-slate-500">
                  {app.email} &bull; {app.phone} &bull; Exp: {app.experienceYears}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {app.resumeFileId && (
                  <button
                    onClick={() => downloadProtectedFile(app.resumeFileId._id, app.resumeFileId.originalName)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" /> Resume
                  </button>
                )}
                <select
                  value={app.status}
                  onChange={(e) => handleUpdateAppStatus(app._id, e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                >
                  <option>Submitted</option>
                  <option>Screening</option>
                  <option>Interview</option>
                  <option>Offered</option>
                  <option>Hired</option>
                  <option>Rejected</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subSection === 'enquiries') {
    return (
      <div className="space-y-6">
        {/* Resume Check Requests with inline Reviewer Feedback */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Resume Check &amp; Review Requests ({enquiries.resumeRequests?.length || 0})
          </h3>
          {(enquiries.resumeRequests || []).map((item) => (
            <div key={item._id} className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-semibold text-slate-900">{item.fullName}</span>{' '}
                  <span className="text-xs text-slate-500">({item.email}) &bull; Target: {item.targetRole}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.resumeFileId && (
                    <button
                      onClick={() => downloadProtectedFile(item.resumeFileId._id, item.resumeFileId.originalName)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold"
                    >
                      <Download className="h-3.5 w-3.5" /> CV
                    </button>
                  )}
                  <select
                    value={item.status}
                    onChange={(e) => handleUpdateEnquiry('resume', item._id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                  >
                    <option>New</option>
                    <option>In Review</option>
                    <option>Completed</option>
                    <option>Archived</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  defaultValue={item.adminNotes || ''}
                  onChange={(e) => setResumeNotesMap({ ...resumeNotesMap, [item._id]: e.target.value })}
                  placeholder="Write resume check feedback visible to user after login..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <button
                  onClick={() =>
                    handleUpdateEnquiry('resume', item._id, 'Completed', resumeNotesMap[item._id] ?? item.adminNotes)
                  }
                  className="px-3.5 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-semibold"
                >
                  Save Feedback
                </button>
              </div>
            </div>
          ))}
        </div>

        {[
          {
            title: 'Client Enquiries',
            kind: 'client',
            items: enquiries.clientEnquiries,
            statuses: ['New', 'Contacted', 'In Progress', 'Proposal Sent', 'Converted', 'Closed'],
            renderMeta: (e) => `${e.companyName || 'Individual'} • ${e.serviceType} • ${e.requirements}`,
          },
          {
            title: 'Student Enquiries',
            kind: 'student',
            items: enquiries.studentEnquiries,
            statuses: ['New', 'Counselled', 'Enrolled', 'Closed'],
            renderMeta: (e) => `${e.interestedProgram} • ${e.message}`,
          },
          {
            title: 'Career Support Requests',
            kind: 'career',
            items: enquiries.careerSupport,
            statuses: ['New', 'Scheduled', 'In Progress', 'Resolved'],
            renderMeta: (e) => `${e.supportTopic} • ${e.details}`,
          },
          {
            title: 'Technical Support Tickets',
            kind: 'technical',
            items: enquiries.technicalSupport,
            statuses: ['Open', 'In Progress', 'Resolved', 'Closed'],
            renderMeta: (e) => `[${e.priority}] ${e.subject} — ${e.description}`,
          },
        ].map((group) => (
          <div key={group.kind} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {group.title} ({group.items?.length || 0})
            </h3>
            {!group.items?.length ? (
              <p className="text-xs text-slate-500">No records yet.</p>
            ) : (
              group.items.map((item) => (
                <div key={item._id} className="rounded-xl border border-slate-200 p-3.5 flex flex-wrap justify-between items-center gap-3 text-sm">
                  <div className="max-w-2xl">
                    <div className="font-semibold text-slate-900">
                      {item.name || item.fullName}{' '}
                      <span className="text-xs text-slate-500">({item.email})</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{group.renderMeta(item)}</div>
                  </div>
                  <select
                    value={item.status}
                    onChange={(e) => handleUpdateEnquiry(group.kind, item._id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                  >
                    {group.statuses.map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    );
  }

  if (subSection === 'services') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Code2 className="h-5 w-5 text-brand-700" /> Add Website Service
          </h2>
          <form onSubmit={handleCreateService} className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newService.title}
              onChange={(e) => setNewService({ ...newService, title: e.target.value })}
              placeholder="Service Title (e.g. Custom Software Development)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newService.category}
              onChange={(e) => setNewService({ ...newService, category: e.target.value })}
              placeholder="Category (e.g. Engineering, ServiceNow)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              value={newService.shortDescription}
              onChange={(e) => setNewService({ ...newService, shortDescription: e.target.value })}
              placeholder="Short summary..."
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newService.deliverables}
              onChange={(e) => setNewService({ ...newService, deliverables: e.target.value })}
              placeholder="Deliverables (comma-separated)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newService.technologies}
              onChange={(e) => setNewService({ ...newService, technologies: e.target.value })}
              placeholder="Technologies (comma-separated)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="sm:col-span-2">
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Publish Service
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Published Services ({services.length})</h2>
          {services.length === 0 ? (
            <p className="text-xs text-slate-500">No services created yet. Add one above.</p>
          ) : (
            services.map((srv) => (
              <div key={srv._id} className="rounded-xl border border-slate-200 p-3.5 flex justify-between items-center text-sm">
                <div>
                  <div className="font-semibold text-slate-900">{srv.title}</div>
                  <div className="text-xs text-slate-500">{srv.category} &bull; {srv.shortDescription}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleService(srv)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      srv.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {srv.isActive ? 'Active' : 'Hidden'}
                  </button>
                  <button
                    onClick={() => handleDeleteService(srv._id)}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                    title="Delete Service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (subSection === 'portfolio') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Layers className="h-5 w-5 text-brand-700" /> Add Client Portfolio Project
          </h2>
          <form onSubmit={handleCreatePortfolio} className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newProj.title}
              onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
              placeholder="Project Title"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newProj.category}
              onChange={(e) => setNewProj({ ...newProj, category: e.target.value })}
              placeholder="Category (e.g. ServiceNow ITOM, MERN Web)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newProj.clientSector}
              onChange={(e) => setNewProj({ ...newProj, clientSector: e.target.value })}
              placeholder="Client Sector (e.g. FinTech)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newProj.duration}
              onChange={(e) => setNewProj({ ...newProj, duration: e.target.value })}
              placeholder="Duration (e.g. 8 Weeks)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newProj.outcomeMetrics}
              onChange={(e) => setNewProj({ ...newProj, outcomeMetrics: e.target.value })}
              placeholder="Measured Outcome (e.g. 64% faster triage)"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newProj.technologies}
              onChange={(e) => setNewProj({ ...newProj, technologies: e.target.value })}
              placeholder="Technologies (comma-separated)"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              required
              value={newProj.summary}
              onChange={(e) => setNewProj({ ...newProj, summary: e.target.value })}
              placeholder="Case study summary..."
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 text-xs cursor-pointer">
              <Upload className="h-4 w-4 text-brand-700" />
              <span>{projImage ? projImage.name : 'Upload Project Image (optional)'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setProjImage(e.target.files?.[0] || null)} />
            </label>
            <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-brand-300 bg-brand-50/40 text-xs cursor-pointer">
              <Upload className="h-4 w-4 text-brand-700" />
              <span>{projPdf ? projPdf.name : 'Upload Portfolio Case Study PDF (public download on Home/Portfolio)'}</span>
              <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => setProjPdf(e.target.files?.[0] || null)} />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Add Portfolio Project
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Portfolio Items ({portfolio.length})</h2>
          {portfolio.map((p) => (
            <div key={p._id} className="rounded-xl border border-slate-200 p-3.5 flex justify-between items-center text-sm">
              <div>
                <div className="font-semibold text-slate-900">{p.title}</div>
                <div className="text-xs text-slate-500">
                  {p.category} &bull; {p.clientSector}
                  {p.caseStudyPdfName ? ` • PDF: ${p.caseStudyPdfName}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTogglePortfolio(p)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    p.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {p.isPublished ? 'Published' : 'Unpublished'}
                </button>
                <button
                  onClick={() => handleDeletePortfolio(p._id)}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                  title="Delete Portfolio Project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subSection === 'notifications') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-brand-700" /> Broadcast Dashboard Announcement
          </h2>
          <form onSubmit={handleSendNotification} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={notifForm.title}
                onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                placeholder="Announcement Title"
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <select
                value={notifForm.targetAudience}
                onChange={(e) => setNotifForm({ ...notifForm, targetAudience: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option value="all">All Users (Students, Clients, Employees, Visitors)</option>
                <option value="student">Students Only</option>
                <option value="client">Clients Only</option>
                <option value="employee">Employees Only</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={notifForm.message}
              onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
              placeholder="Announcement message..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Send Announcement
            </button>
          </form>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-2.5">
          <h3 className="font-display font-bold text-slate-900">Recent Announcements</h3>
          {notifications.map((n) => (
            <div key={n._id} className="rounded-xl border border-slate-200 p-3 text-xs">
              <div className="font-bold text-slate-900">
                {n.title} <span className="text-brand-700">({n.targetAudience})</span>
              </div>
              <div className="text-slate-600 mt-0.5">{n.message}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
      <h2 className="font-display text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
        <Settings className="h-5 w-5 text-brand-700" /> Website, Global Announcement &amp; Payment Settings
      </h2>
      <form onSubmit={handleSaveSettings} className="space-y-4">
        <div className="rounded-xl bg-brand-50/70 border border-brand-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-brand-900">Global Public Website Announcement Bar</span>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(settings.globalAnnouncementActive)}
                onChange={(e) => setSettings({ ...settings, globalAnnouncementActive: e.target.checked })}
              />
              Show Banner
            </label>
          </div>
          <input
            type="text"
            value={settings.globalAnnouncement || ''}
            onChange={(e) => setSettings({ ...settings, globalAnnouncement: e.target.value })}
            placeholder="Global announcement text shown at the top of the website..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <input
            type="text"
            value={settings.globalAnnouncementLink || ''}
            onChange={(e) => setSettings({ ...settings, globalAnnouncementLink: e.target.value })}
            placeholder="CTA Route (e.g. /education or /careers)"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={settings.companyName || ''}
            onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
            placeholder="Company Name"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="email"
            value={settings.contactEmail || ''}
            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
            placeholder="Contact Email"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <input
          type="text"
          value={settings.heroBannerTitle || ''}
          onChange={(e) => setSettings({ ...settings, heroBannerTitle: e.target.value })}
          placeholder="Hero Banner Title"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <textarea
          rows={2}
          value={settings.heroBannerSubtitle || ''}
          onChange={(e) => setSettings({ ...settings, heroBannerSubtitle: e.target.value })}
          placeholder="Hero Banner Subtitle"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <input
          type="text"
          value={settings.upiId || ''}
          onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
          placeholder="Official UPI ID for Student Payments"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <textarea
          rows={2}
          value={settings.paymentInstructions || ''}
          onChange={(e) => setSettings({ ...settings, paymentInstructions: e.target.value })}
          placeholder="Manual Payment Verification Instructions"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
          Save Website Settings
        </button>
      </form>
    </div>
  );
}
