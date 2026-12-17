import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Video,
  FileText,
  Users,
  Search,
  CheckCircle2,
  ArrowRight,
  Lock,
  Sparkles,
  Calendar,
  Map,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SERVICENOW_ALL_MODULES, sortCoursesServiceNowFirst } from '../utils/catalogHelpers';
import SeoMeta from '../components/SeoMeta';

export default function EducationPage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseDetails, setCourseDetails] = useState(null);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    interestedProgram: 'ServiceNow (All Modules — Custom Track)',
    currentBackground: '',
    message: '',
  });
  const [selectedSnModules, setSelectedSnModules] = useState(['ITSM (Incident, Problem, Change, Request)']);
  const [submitting, setSubmitting] = useState(false);

  const { user, getDashboardPathForRole } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/public/courses', { params: { category: selectedCategory || undefined, search: search || undefined } })
      .then((res) => {
        setCourses(sortCoursesServiceNowFirst(res.data.courses || []));
        setCategories(res.data.categories || []);
      })
      .catch(() => {});
  }, [selectedCategory, search]);

  useEffect(() => {
    api
      .get('/public/live-classes')
      .then((res) => setLiveClasses(res.data.liveClasses || []))
      .catch(() => {});
  }, []);

  const openCourseModal = async (course) => {
    setSelectedCourse(course);
    try {
      const { data } = await api.get(`/public/courses/${course._id}`);
      setCourseDetails(data);
    } catch {
      setCourseDetails(null);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const moduleSuffix =
        enquiryForm.interestedProgram.toLowerCase().includes('servicenow') && selectedSnModules.length
          ? `\nSelected ServiceNow Modules: ${selectedSnModules.join(', ')}`
          : '';
      const payload = {
        ...enquiryForm,
        message: `${enquiryForm.message}${moduleSuffix}`,
      };
      const { data } = await api.post('/public/enquiries/student', payload);
      addToast(data.message || 'Student enquiry submitted!', 'success');
      setEnquiryForm({
        name: '',
        email: '',
        phone: '',
        interestedProgram: 'ServiceNow (All Modules — Custom Track)',
        currentBackground: '',
        message: '',
      });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSnModule = (mod) => {
    setSelectedSnModules((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  return (
    <div className="bg-slate-50">
      <SeoMeta
        title="ServiceNow All Modules Training in Hindi & English | HelperImmerse"
        description="Join live Zoom training in Hindi or English for ServiceNow (ITSM, ITOM, CMDB, HAM, SAM, SPM, CSM, HRSD, SecOps), MERN Stack, AI, and Graphic Design with downloadable PDFs."
        canonicalPath="/education"
      />
      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-900/70 border border-brand-500/40 text-sky-300 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" /> #1 Flagship Focus: ServiceNow (All Modules) &bull; MERN &bull; AI &bull; Design
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold">
              Courses, All ServiceNow Modules, Live Zoom Classes &amp; PDF Notes
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              ServiceNow is our primary specialty — covering all modules from ITSM, ITOM, and CMDB to HAM, SAM, SPM,
              CSM, HRSD, SecOps, and custom scoped apps. Choose the exact modules or track you want; after registration
              or enquiry we share customized pricing and unlock access once payment is approved.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={user ? getDashboardPathForRole(user.role) : '/register'}
                className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition"
              >
                {user ? 'Open My Dashboard' : 'Register (Student / Visitor)'}
              </Link>
              <a
                href="#live-zoom"
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition"
              >
                Upcoming Zoom &amp; Free Demos
              </a>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4 mt-12">
            {[
              { icon: Map, title: 'Clear Roadmaps', desc: '4-phase skill progression' },
              { icon: Video, title: 'Live on Zoom', desc: 'Free demos + paid cohorts' },
              { icon: FileText, title: 'Protected PDF Notes', desc: 'Downloadable for paid learners' },
              { icon: Users, title: 'Career Mentorship', desc: 'Resume review & capstones' },
            ].map((f) => (
              <div key={f.title} className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex items-start gap-3">
                <f.icon className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm">{f.title}</div>
                  <div className="text-xs text-slate-400">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses & Roadmaps */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                  selectedCategory === '' ? 'bg-brand-700 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                All Tracks
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    selectedCategory === cat._id
                      ? 'bg-brand-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search programs..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course._id}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold">
                      {course.category?.name || 'Training'}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {course.level} &bull; {course.duration}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">{course.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>

                  {course.roadmap?.length > 0 && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-brand-700 flex items-center gap-1.5">
                        <Map className="h-3.5 w-3.5" /> Program Roadmap
                      </div>
                      {course.roadmap.map((step) => (
                        <div key={step.phase} className="text-xs border-l-2 border-brand-500 pl-2.5 py-0.5">
                          <div className="font-semibold text-slate-900">
                            {step.phase}: {step.title}
                          </div>
                          {step.outcome && <div className="text-slate-500">{step.outcome}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {course.toolsCovered?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {course.toolsCovered.map((tool) => (
                        <span key={tool} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-slate-400 font-medium">Course Fee</div>
                    <div className="font-display font-bold text-sm text-brand-700">
                      Customized Pricing (Discuss Modules)
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openCourseModal(course)}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                    >
                      Curriculum &amp; PDFs
                    </button>
                    <button
                      onClick={() => navigate(user?.role === 'student' ? '/student/dashboard' : '/register')}
                      className="px-3.5 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800 inline-flex items-center gap-1"
                    >
                      Enroll <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Live Zoom Classes & Free Demo Classes */}
        <div id="live-zoom" className="rounded-3xl bg-slate-950 text-white p-7 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Zoom Classroom Schedule</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Upcoming Live Zoom Classes &amp; Free Demo Sessions
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Sign in or register to unlock Free Demo Zoom links. Paid cohort Zoom links remain locked until your
                payment is approved by Admin.
              </p>
            </div>
            <Link
              to={user ? getDashboardPathForRole(user.role) : '/register'}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shrink-0"
            >
              {user ? 'Open Dashboard to Join' : 'Register to Unlock Free Demo'}
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {liveClasses.map((lc) => (
              <div key={lc._id} className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      lc.isFreeDemo ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {lc.isFreeDemo ? 'FREE DEMO • ZOOM' : 'PAID COHORT • ZOOM'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(lc.scheduledAt).toLocaleString()} ({lc.durationMinutes} mins)
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg">{lc.title}</h3>
                <p className="text-xs text-slate-400">{lc.description}</p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-300">Instructor: {lc.instructorName}</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Lock className="h-3.5 w-3.5" />
                    {lc.isFreeDemo ? 'Login / Register to Unlock Zoom' : 'Locked Until Payment Approved'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Counselling Enquiry */}
      <section id="counselling" className="py-16 bg-white border-t border-slate-200">
        {/* ServiceNow Complete All-Modules Spotlight + Student Program Enquiry */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-brand-950 text-white p-7 sm:p-9 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold uppercase tracking-wider">
              #1 Primary Focus &bull; All ServiceNow Modules Supported
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Custom ServiceNow Training — Select Any Modules You Need
            </h2>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              We do not limit you to just ITSM, ITOM, or CMDB. HelperImmerse trains across all ServiceNow enterprise
              modules. Choose single or multiple modules below for your custom quote, Hindi or English batch preference,
              and flexible daily Zoom slots.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {SERVICENOW_ALL_MODULES.map((mod) => (
                <span
                  key={mod}
                  className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium text-sky-100"
                >
                  {mod}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-8 sm:p-10">
            <h2 className="font-display text-2xl font-bold text-slate-900">Student Program Enquiry (Custom Pricing)</h2>
            <p className="text-sm text-slate-600 mt-1 mb-6">
              Select ServiceNow modules or any course track below. Our team will connect with you to share customized
              pricing and schedule your Hindi/English live Zoom batch.
            </p>
            <form onSubmit={handleEnquirySubmit} className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={enquiryForm.name}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                placeholder="Full Name"
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <input
                type="email"
                required
                value={enquiryForm.email}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                placeholder="Email Address"
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <input
                type="text"
                value={enquiryForm.phone}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                placeholder="Phone / WhatsApp"
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <select
                value={enquiryForm.interestedProgram}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, interestedProgram: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option>ServiceNow (All Modules — Custom Track)</option>
                {courses.map((c) => (
                  <option key={c._id} value={c.title}>
                    {c.title}
                  </option>
                ))}
                <option>Paid Career &amp; Job Support</option>
              </select>

              {enquiryForm.interestedProgram.toLowerCase().includes('servicenow') && (
                <div className="sm:col-span-2 rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
                  <div className="text-xs font-bold text-slate-700">
                    Choose ServiceNow Modules for Your Custom Course &amp; Fee Discussion:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SERVICENOW_ALL_MODULES.map((mod) => {
                      const active = selectedSnModules.includes(mod);
                      return (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => toggleSnModule(mod)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            active
                              ? 'bg-brand-700 text-white border-brand-700'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {mod}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <textarea
                rows={3}
                required
                value={enquiryForm.message}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                placeholder="Tell us about your background, preferred language (Hindi/English), and career goals..."
                className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Student Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Course Details & Curriculum Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-brand-700 uppercase">
                  {selectedCourse.category?.name}
                </span>
                <h3 className="font-display text-2xl font-bold text-slate-900">{selectedCourse.title}</h3>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                className="px-3 py-1 rounded-lg bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{selectedCourse.description}</p>

            <div>
              <h4 className="font-semibold text-sm text-slate-900 mb-2">Curriculum Syllabus</h4>
              <ul className="space-y-1.5">
                {(selectedCourse.syllabus || []).map((item) => (
                  <li key={item} className="text-sm text-slate-700 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {courseDetails && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Lock className="h-3.5 w-3.5 text-amber-600" />
                  <span>
                    Includes {courseDetails.notesPreview?.length || 0} Protected PDF Study Notes &amp;{' '}
                    {courseDetails.lecturesPreview?.length || 0} Recorded Lectures (Unlocked after payment approval)
                  </span>
                </div>
                <ul className="text-xs text-slate-600 space-y-1 pl-5 list-disc">
                  {(courseDetails.notesPreview || []).map((n) => (
                    <li key={n._id}>{n.title}</li>
                  ))}
                  {(courseDetails.lecturesPreview || []).map((l) => (
                    <li key={l._id}>{l.title}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => navigate(user?.role === 'student' ? '/student/dashboard' : '/register')}
                className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800"
              >
                Register &amp; Enroll in Student Portal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
