import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CreditCard,
  Video,
  FileText,
  Bell,
  LifeBuoy,
  User as UserIcon,
  ShoppingCart,
  Lock,
  CheckCircle2,
  Download,
  ExternalLink,
  Upload,
  FileCheck2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CareerHubTab from '../../components/CareerHubTab';
import api, { downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGES = {
  active: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-brand-100 text-brand-800',
  pending_payment: 'bg-amber-100 text-amber-800',
  revoked: 'bg-rose-100 text-rose-800',
  Pending: 'bg-amber-100 text-amber-800',
  'Under Review': 'bg-sky-100 text-sky-800',
  Approved: 'bg-emerald-100 text-emerald-800',
  Rejected: 'bg-rose-100 text-rose-800',
  Refunded: 'bg-slate-200 text-slate-700',
};

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('courses');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [classroom, setClassroom] = useState(null);
  const [classroomLoading, setClassroomLoading] = useState(false);

  const [purchaseForm, setPurchaseForm] = useState({
    courseId: '',
    paymentMethod: 'UPI',
    transactionReference: '',
    studentNote: '',
  });
  const [demoForm, setDemoForm] = useState({
    courseId: '',
    preferredLanguage: 'English',
    preferredSlot: '',
    note: '',
  });
  const [assignmentInputs, setAssignmentInputs] = useState({});
  const [supportForm, setSupportForm] = useState({
    category: 'Course Content',
    priority: 'Medium',
    subject: '',
    description: '',
  });
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    educationLevel: '',
    collegeOrCompany: '',
    city: '',
    state: '',
    careerGoal: '',
    skills: '',
    bio: '',
  });
  const [resumeFile, setResumeFile] = useState(null);

  const { addToast } = useToast();

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/student/dashboard');
      setData(res.data);
      const u = res.data.user;
      const s = res.data.student;
      setProfileForm({
        name: u?.name || '',
        phone: u?.phone || '',
        educationLevel: s?.educationLevel || '',
        collegeOrCompany: s?.collegeOrCompany || '',
        city: s?.city || '',
        state: s?.state || '',
        careerGoal: s?.careerGoal || '',
        skills: (s?.skills || []).join(', '),
        bio: s?.bio || '',
      });
      if (!purchaseForm.courseId && res.data.catalogCourses?.length) {
        setPurchaseForm((p) => ({ ...p, courseId: res.data.catalogCourses[0]._id }));
      }
      if (!demoForm.courseId && res.data.catalogCourses?.length) {
        setDemoForm((d) => ({ ...d, courseId: res.data.catalogCourses[0]._id }));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load student dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, purchaseForm.courseId, demoForm.courseId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openClassroom = async (courseId) => {
    setClassroomLoading(true);
    try {
      const res = await api.get(`/student/courses/${courseId}/content`);
      setClassroom(res.data);
    } catch (err) {
      addToast(err.response?.data?.message || 'Course access locked.', 'error');
    } finally {
      setClassroomLoading(false);
    }
  };

  const handleMarkLectureComplete = async (courseId, lectureId) => {
    try {
      await api.post(`/student/courses/${courseId}/lectures/${lectureId}/complete`);
      addToast('Lecture marked as completed!', 'success');
      await openClassroom(courseId);
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleAssignmentSubmit = async (courseId, assignmentId) => {
    const note = assignmentInputs[assignmentId] || '';
    if (!note.trim()) return addToast('Please enter your assignment submission notes or repository link.', 'error');
    try {
      await api.post(`/student/courses/${courseId}/assignments/${assignmentId}/submit`, { submissionNote: note });
      addToast('Assignment submitted!', 'success');
      await openClassroom(courseId);
    } catch (err) {
      addToast(err.response?.data?.message || 'Submission failed.', 'error');
    }
  };

  const handlePurchaseRequest = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/student/purchase-request', purchaseForm);
      addToast(res.data.message, 'success');
      setPurchaseForm((p) => ({ ...p, transactionReference: '', studentNote: '' }));
      await loadDashboard();
      setActiveTab('payments');
    } catch (err) {
      addToast(err.response?.data?.message || 'Purchase request failed.', 'error');
    }
  };

  const handleRegisterLiveClass = async (classId) => {
    try {
      const res = await api.post(`/student/live-classes/${classId}/register`);
      addToast(res.data.message, 'success');
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed.', 'error');
    }
  };

  const handleDemoRequestSubmit = async (e) => {
    e.preventDefault();
    if (!demoForm.courseId) return addToast('Please select a course for your demo request.', 'error');
    try {
      const res = await api.post('/student/demo-requests', demoForm);
      addToast(res.data.message, 'success');
      setDemoForm((d) => ({ ...d, preferredSlot: '', note: '' }));
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not submit demo request.', 'error');
    }
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/student/support', supportForm);
      addToast(res.data.message, 'success');
      setSupportForm({ category: 'Course Content', priority: 'Medium', subject: '', description: '' });
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not submit ticket.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(profileForm).forEach(([k, v]) => fd.append(k, v));
      if (resumeFile) fd.append('resume', resumeFile);
      const res = await api.put('/student/profile', fd);
      addToast(res.data.message, 'success');
      setResumeFile(null);
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Profile update failed.', 'error');
    }
  };

  const markNotificationRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    loadDashboard();
  };

  const unreadCount = (data?.notifications || []).filter(
    (n) => !n.readBy?.includes(data?.user?._id)
  ).length;

  const navItems = [
    { id: 'courses', label: 'My Courses & PDFs', icon: BookOpen },
    { id: 'purchase', label: 'Enroll / Purchase', icon: ShoppingCart },
    { id: 'live', label: 'Live Zoom & Demos', icon: Video },
    { id: 'payments', label: 'Payment History', icon: CreditCard },
    { id: 'careers', label: 'Jobs & Resume Check', icon: FileCheck2 },
    { id: 'support', label: 'Support Requests', icon: LifeBuoy },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'Profile & Resume', icon: UserIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="h-9 w-9 rounded-full border-4 border-brand-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <DashboardLayout
      title="Student Learning Portal"
      roleLabel={`Student • ${data?.student?.studentCode || ''}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(t) => {
        setActiveTab(t);
        setClassroom(null);
      }}
      unreadCount={unreadCount}
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Enrolled Courses</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1">{data?.enrollments?.length || 0}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Active Unlocked</div>
          <div className="font-display text-2xl font-bold text-emerald-600 mt-1">
            {(data?.enrollments || []).filter((e) => ['active', 'completed'].includes(e.accessStatus)).length}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Pending Payments</div>
          <div className="font-display text-2xl font-bold text-amber-600 mt-1">
            {(data?.payments || []).filter((p) => ['Pending', 'Under Review'].includes(p.status)).length}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Upcoming Live Classes</div>
          <div className="font-display text-2xl font-bold text-brand-700 mt-1">{data?.liveClasses?.length || 0}</div>
        </div>
      </div>

      {/* Classroom View or My Courses */}
      {activeTab === 'courses' && !classroom && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">Enrolled Courses &amp; Progress</h2>
            <button
              onClick={() => setActiveTab('purchase')}
              className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800"
            >
              + Request New Course
            </button>
          </div>

          {!data?.enrollments?.length ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">You have not enrolled in any courses yet.</p>
              <button
                onClick={() => setActiveTab('purchase')}
                className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold"
              >
                Browse Courses &amp; Submit Purchase Request
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {data.enrollments.map((enr) => {
                const isUnlocked = ['active', 'completed'].includes(enr.accessStatus);
                return (
                  <div key={enr._id} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-brand-700">
                          {enr.course?.category?.name || 'Course'}
                        </span>
                        <h3 className="font-display text-lg font-bold text-slate-900">{enr.course?.title}</h3>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          STATUS_BADGES[enr.accessStatus] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {enr.accessStatus.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Course Completion</span>
                        <span className="font-semibold text-slate-800">{enr.progressPercent || 0}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-brand-600 rounded-full transition-all"
                          style={{ width: `${enr.progressPercent || 0}%` }}
                        />
                      </div>
                    </div>

                    {isUnlocked ? (
                      <button
                        onClick={() => openClassroom(enr.course._id)}
                        disabled={classroomLoading}
                        className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
                      >
                        {classroomLoading ? 'Loading Content...' : 'Open Classroom (Lectures, PDFs & Assignments)'}
                      </button>
                    ) : (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center gap-2 text-xs text-amber-900">
                        <Lock className="h-4 w-4 shrink-0 text-amber-600" />
                        <span>Access restricted until your payment is verified and approved by Administration.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'courses' && classroom && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => setClassroom(null)}
                className="text-xs font-semibold text-brand-700 hover:underline mb-1"
              >
                &larr; Back to My Courses
              </button>
              <h2 className="font-display text-2xl font-bold text-slate-900">{classroom.enrollment.course.title}</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              Progress: {classroom.enrollment.progressPercent}%
            </span>
          </div>

          {/* Course Live Zoom Classes */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
              <Video className="h-5 w-5 text-emerald-600" /> Live Classes &amp; Zoom Details
            </h3>
            {!(classroom.liveClasses || []).length ? (
              <p className="text-xs text-slate-500">No live classes scheduled for this course yet.</p>
            ) : (
              <div className="space-y-3">
                {classroom.liveClasses.map((lc) => (
                  <div
                    key={lc._id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          {lc.platform || 'Zoom'} &bull; {lc.status}
                        </span>
                        {lc.isFreeDemo && (
                          <span className="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 text-[11px] font-bold">
                            Demo Session
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-sm text-slate-900">{lc.title}</div>
                      <div className="text-xs text-slate-600">
                        {new Date(lc.scheduledAt).toLocaleString()} &bull; {lc.durationMinutes} mins &bull; Mentor:{' '}
                        {lc.instructorName}
                      </div>
                      {lc.description && <p className="text-xs text-slate-500">{lc.description}</p>}
                      {(lc.meetingId || lc.passcode) && (
                        <div className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 inline-block px-2.5 py-1 rounded mt-1">
                          {lc.meetingId && <span>Meeting ID: <strong>{lc.meetingId}</strong></span>}
                          {lc.meetingId && lc.passcode && <span> &bull; </span>}
                          {lc.passcode && <span>Passcode: <strong>{lc.passcode}</strong></span>}
                        </div>
                      )}
                    </div>
                    {lc.meetingLink && (
                      <a
                        href={lc.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shrink-0"
                      >
                        Join Live Class <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recorded Lectures */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
              <Video className="h-5 w-5 text-brand-700" /> Recorded Lectures
            </h3>
            <div className="space-y-3">
              {(classroom.lectures || []).map((lec) => {
                const completed = classroom.enrollment.completedLectureIds?.includes(lec._id);
                return (
                  <div
                    key={lec._id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-brand-600">
                        {lec.moduleName} &bull; {lec.durationMinutes} mins
                      </div>
                      <div className="font-semibold text-sm text-slate-900">{lec.title}</div>
                      {lec.description && <p className="text-xs text-slate-500 mt-0.5">{lec.description}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {lec.videoUrl && (
                        <a
                          href={lec.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                        >
                          Watch <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {lec.fileAsset && (
                        <button
                          onClick={() => downloadProtectedFile(lec.fileAsset._id, lec.fileAsset.originalName)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                        >
                          <Download className="h-3.5 w-3.5" /> Video File
                        </button>
                      )}
                      <button
                        onClick={() => handleMarkLectureComplete(classroom.enrollment.course._id, lec._id)}
                        disabled={completed}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          completed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-brand-700 text-white hover:bg-brand-800'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {completed ? 'Completed' : 'Mark Complete'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Course Notes & Private PDFs */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand-700" /> Course Notes &amp; Protected PDFs
            </h3>
            <div className="space-y-3">
              {(classroom.notes || []).map((note) => (
                <div key={note._id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-brand-600">{note.moduleName}</div>
                      <div className="font-semibold text-sm text-slate-900">{note.title}</div>
                    </div>
                    {note.fileAsset && (
                      <button
                        onClick={() => downloadProtectedFile(note.fileAsset._id, note.fileAsset.originalName)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold hover:bg-brand-100"
                      >
                        <Download className="h-3.5 w-3.5" /> Download PDF ({note.fileAsset.originalName})
                      </button>
                    )}
                  </div>
                  {note.description && <p className="text-xs text-slate-600">{note.description}</p>}
                  {note.contentMarkdown && (
                    <pre className="whitespace-pre-wrap text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-700 font-sans">
                      {note.contentMarkdown}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Assignments */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900">Assignments</h3>
            <div className="space-y-3">
              {(classroom.enrollment.assignments || []).map((asg) => (
                <div key={asg._id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">{asg.title}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                      {asg.status}
                    </span>
                  </div>
                  {asg.submissionNote && (
                    <div className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-lg">
                      Submitted: {asg.submissionNote}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={assignmentInputs[asg._id] || ''}
                      onChange={(e) => setAssignmentInputs({ ...assignmentInputs, [asg._id]: e.target.value })}
                      placeholder="Paste GitHub link or solution summary..."
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <button
                      onClick={() => handleAssignmentSubmit(classroom.enrollment.course._id, asg._id)}
                      className="px-4 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Purchase Request Tab */}
      {activeTab === 'purchase' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">Submit Course Purchase Request</h2>
            <p className="text-sm text-slate-600">
              HelperImmerse uses manual payment verification. After submitting your transaction reference, an
              administrator verifies your payment and unlocks your course access.
            </p>
            <form onSubmit={handlePurchaseRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Select Course</label>
                <select
                  required
                  value={purchaseForm.courseId}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, courseId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  {(data?.catalogCourses || []).map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title} —{' '}
                      {c.priceLabel || (Number(c.price) > 0 ? `${c.currency || 'INR'} ${c.price}` : 'To Be Discussed')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method</label>
                  <select
                    value={purchaseForm.paymentMethod}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, paymentMethod: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option>UPI</option>
                    <option>Bank Transfer</option>
                    <option>Manual Verification</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Transaction Reference / UTR</label>
                  <input
                    type="text"
                    required
                    value={purchaseForm.transactionReference}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, transactionReference: e.target.value })}
                    placeholder="e.g. UTR4098212345"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Additional Notes</label>
                <textarea
                  rows={3}
                  value={purchaseForm.studentNote}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, studentNote: e.target.value })}
                  placeholder="Optional payment date or sender name..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
              >
                Submit Purchase Request (Status: Pending)
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-slate-900 text-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">Manual Payment Instructions</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{data?.paymentInstructions?.instructions}</p>
            <div className="rounded-xl bg-slate-800 p-4 space-y-2 text-xs">
              <div>
                <span className="text-slate-400">Official UPI ID:</span>{' '}
                <strong className="text-sky-300">{data?.paymentInstructions?.upiId}</strong>
              </div>
              <div>
                <span className="text-slate-400">Bank Details:</span>{' '}
                <span>{data?.paymentInstructions?.bankDetails}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Classes & Demo Requests Tab */}
      {activeTab === 'live' && (
        <div className="space-y-6">
          {/* Request Free Demo Form */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Request a Demo Class</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose the course you want a live demo for. After Admin approves your request, matching demo Zoom
                  links unlock right below.
                </p>
              </div>
              {!(data?.catalogCourses || []).length ? (
                <p className="text-xs text-slate-500">No published courses available yet.</p>
              ) : (
                <form onSubmit={handleDemoRequestSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Select Course for Demo</label>
                    <select
                      required
                      value={demoForm.courseId}
                      onChange={(e) => setDemoForm({ ...demoForm, courseId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    >
                      {(data?.catalogCourses || []).map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Language Preference</label>
                      <select
                        value={demoForm.preferredLanguage}
                        onChange={(e) => setDemoForm({ ...demoForm, preferredLanguage: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                      >
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Any">Hindi or English</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Time Slot</label>
                      <input
                        type="text"
                        value={demoForm.preferredSlot}
                        onChange={(e) => setDemoForm({ ...demoForm, preferredSlot: e.target.value })}
                        placeholder="e.g. Evening 7 PM / Friday"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={demoForm.note}
                    onChange={(e) => setDemoForm({ ...demoForm, note: e.target.value })}
                    placeholder="Questions or topics you want covered in the demo..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold"
                  >
                    Submit Demo Request
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                My Demo Requests ({data?.demoRequests?.length || 0})
              </h2>
              {!(data?.demoRequests || []).length ? (
                <p className="text-xs text-slate-500">
                  No demo requests submitted yet. Select a course on the left to request a demo.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {data.demoRequests.map((dr) => (
                    <div key={dr._id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{dr.course?.title || 'Course'}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            STATUS_BADGES[dr.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {dr.status}
                        </span>
                      </div>
                      <div className="text-slate-500">
                        Language: {dr.preferredLanguage} {dr.preferredSlot ? `• Slot: ${dr.preferredSlot}` : ''}
                      </div>
                      {dr.adminRemarks && (
                        <div className="text-slate-600 bg-slate-50 p-2 rounded">Admin Note: {dr.adminRemarks}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                My Course Live Classes &amp; Approved Demos ({data?.liveClasses?.length || 0})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing only live Zoom classes for your enrolled courses and demo sessions approved by Administration.
              </p>
            </div>
            {!data?.liveClasses?.length ? (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                No live classes assigned to your account yet. Request a course demo above or enroll in a course to unlock
                its live Zoom sessions.
              </div>
            ) : (
              <div className="space-y-3">
                {data.liveClasses.map((lc) => (
                  <div
                    key={lc._id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            lc.isFreeDemo ? 'bg-emerald-100 text-emerald-800' : 'bg-brand-50 text-brand-700'
                          }`}
                        >
                          {lc.isFreeDemo
                            ? `APPROVED DEMO • ${lc.course?.title || 'COURSE'}`
                            : `${lc.course?.title || 'COURSE'} • ZOOM`}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">{lc.status}</span>
                      </div>
                      <div className="font-semibold text-slate-900">{lc.title}</div>
                      <div className="text-xs text-slate-500">
                        {new Date(lc.scheduledAt).toLocaleString()} &bull; {lc.durationMinutes} mins &bull; Mentor:{' '}
                        {lc.instructorName}
                      </div>
                      {!lc.zoomLocked && (lc.meetingId || lc.passcode) && (
                        <div className="text-xs font-medium text-emerald-800 bg-emerald-50 inline-block px-2.5 py-1 rounded">
                          {lc.meetingId ? `Zoom ID: ${lc.meetingId}` : ''}{' '}
                          {lc.passcode ? `• Passcode: ${lc.passcode}` : ''}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!lc.zoomLocked && lc.meetingLink ? (
                        <a
                          href={lc.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                        >
                          Join Zoom <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                          <Lock className="h-3.5 w-3.5" />
                          {lc.isFreeDemo ? 'Register to Unlock Zoom' : 'Locked (Payment Approval Needed)'}
                        </span>
                      )}

                      {(lc.isApprovedDemo || lc.hasCourseAccess) && (
                        <button
                          onClick={() => handleRegisterLiveClass(lc._id)}
                          disabled={lc.isRegistered}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                            lc.isRegistered
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-brand-700 text-white hover:bg-brand-800'
                          }`}
                        >
                          {lc.isRegistered ? 'Registered' : lc.isFreeDemo ? 'Confirm Demo Seat' : 'Register Seat'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'careers' && <CareerHubTab />}

      {/* Payment History Tab */}
      {activeTab === 'payments' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm overflow-x-auto">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-4">Payment Verification History</h2>
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 pr-4">Course</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Method &amp; Reference</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Admin Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.payments || []).map((p) => (
                <tr key={p._id}>
                  <td className="py-3 pr-4 font-medium text-slate-900">{p.course?.title}</td>
                  <td className="py-3 pr-4">
                    {p.currency} {p.amount}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    {p.paymentMethod} &bull; {p.transactionReference}
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_BADGES[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-600">{p.adminRemarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Support Requests Tab */}
      {activeTab === 'support' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Raise Support Request</h2>
            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <select
                value={supportForm.category}
                onChange={(e) => setSupportForm({ ...supportForm, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option>Course Content</option>
                <option>Platform Access</option>
                <option>General Support</option>
              </select>
              <input
                type="text"
                required
                value={supportForm.subject}
                onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                placeholder="Subject"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={4}
                required
                value={supportForm.description}
                onChange={(e) => setSupportForm({ ...supportForm, description: e.target.value })}
                placeholder="Describe your question or issue..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Submit Ticket
              </button>
            </form>
          </div>
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">My Support Tickets</h2>
            {(data?.supportRequests || []).map((t) => (
              <div key={t._id} className="rounded-xl border border-slate-200 p-4 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm text-slate-900">{t.subject}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs font-semibold">{t.status}</span>
                </div>
                <p className="text-xs text-slate-600">{t.description}</p>
                {t.resolutionNotes && (
                  <div className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded mt-1">
                    Resolution: {t.resolutionNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Announcements &amp; Notifications</h2>
          {(data?.notifications || []).map((n) => {
            const isRead = n.readBy?.includes(data?.user?._id);
            return (
              <div
                key={n._id}
                className={`rounded-xl border p-4 flex items-start justify-between gap-4 ${
                  isRead ? 'border-slate-200 bg-white' : 'border-brand-200 bg-brand-50/50'
                }`}
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900">{n.title}</div>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  <div className="text-[11px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
                {!isRead && (
                  <button
                    onClick={() => markNotificationRead(n._id)}
                    className="text-xs font-semibold text-brand-700 hover:underline shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-3xl rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900">Student Profile &amp; Resume</h2>
          <form onSubmit={handleProfileSave} className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              placeholder="Full Name"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              placeholder="Phone Number"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.educationLevel}
              onChange={(e) => setProfileForm({ ...profileForm, educationLevel: e.target.value })}
              placeholder="Education Level"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.collegeOrCompany}
              onChange={(e) => setProfileForm({ ...profileForm, collegeOrCompany: e.target.value })}
              placeholder="College / Organization"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.city}
              onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
              placeholder="City"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.careerGoal}
              onChange={(e) => setProfileForm({ ...profileForm, careerGoal: e.target.value })}
              placeholder="Career Goal"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.skills}
              onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
              placeholder="Skills (comma-separated)"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer text-xs font-medium text-slate-700">
                <Upload className="h-4 w-4 text-brand-700" />
                <span>{resumeFile ? resumeFile.name : 'Upload / Update Resume (PDF/DOCX)'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
              </label>
              {data?.student?.resumeFileId && (
                <button
                  type="button"
                  onClick={() => downloadProtectedFile(data.student.resumeFileId, 'my-resume.pdf')}
                  className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
                >
                  <Download className="h-3.5 w-3.5" /> Download Saved Resume
                </button>
              )}
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
