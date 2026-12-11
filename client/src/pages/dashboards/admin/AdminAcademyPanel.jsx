import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Video, CreditCard, Upload, CheckCircle2, XCircle, Plus, Trash2, Download } from 'lucide-react';
import api, { downloadProtectedFile } from '../../../services/api';
import { useToast } from '../../../context/ToastContext';

export default function AdminAcademyPanel({ subSection, onRefreshOverview }) {
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [newCourse, setNewCourse] = useState({
    title: '',
    categoryId: '',
    shortDescription: '',
    description: '',
    price: 0,
    priceLabel: '',
    duration: '8 Weeks',
    level: 'All Levels',
    syllabus: '',
  });
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [courseMaterials, setCourseMaterials] = useState({ notes: [], lectures: [], liveClasses: [] });
  const [noteForm, setNoteForm] = useState({ title: '', moduleName: 'Core Module', contentMarkdown: '' });
  const [noteFile, setNoteFile] = useState(null);
  const [lectureForm, setLectureForm] = useState({ title: '', moduleName: 'Core Lectures', durationMinutes: 45, videoUrl: '' });
  const [courseLiveForm, setCourseLiveForm] = useState({
    title: '',
    description: '',
    instructorName: 'HelperImmerse Mentor',
    platform: 'Zoom',
    isFreeDemo: false,
    scheduledAt: '',
    durationMinutes: 60,
    meetingLink: '',
    meetingId: '',
    passcode: '',
    notifyStudents: true,
  });

  const [liveClasses, setLiveClasses] = useState([]);
  const [demoRequests, setDemoRequests] = useState([]);
  const [demoRemarksMap, setDemoRemarksMap] = useState({});
  const [newLiveClass, setNewLiveClass] = useState({
    courseId: '',
    title: '',
    description: '',
    instructorName: 'HelperImmerse Mentor',
    platform: 'Zoom',
    isFreeDemo: false,
    scheduledAt: '',
    durationMinutes: 60,
    meetingLink: '',
    meetingId: '',
    passcode: '',
    notifyStudents: true,
  });

  const [payments, setPayments] = useState([]);
  const [paymentFilter, setPaymentFilter] = useState('');
  const [remarksMap, setRemarksMap] = useState({});

  const loadMaterials = useCallback(async (cid) => {
    if (!cid) return;
    try {
      const res = await api.get(`/admin/courses/${cid}/materials`);
      setCourseMaterials({
        notes: res.data.notes || [],
        lectures: res.data.lectures || [],
        liveClasses: res.data.liveClasses || [],
      });
    } catch {
      // ignore
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      if (subSection === 'courses') {
        const [catRes, cRes] = await Promise.all([api.get('/admin/categories'), api.get('/admin/courses')]);
        setCategories(catRes.data.categories || []);
        setCourses(cRes.data.courses || []);
        if (!newCourse.categoryId && catRes.data.categories?.[0]) {
          setNewCourse((p) => ({ ...p, categoryId: catRes.data.categories[0]._id }));
        }
        const activeCid = selectedCourseId || cRes.data.courses?.[0]?._id || '';
        if (activeCid) {
          setSelectedCourseId(activeCid);
          await loadMaterials(activeCid);
        }
      } else if (subSection === 'live') {
        const [lcRes, cRes, drRes] = await Promise.all([
          api.get('/admin/live-classes'),
          api.get('/admin/courses'),
          api.get('/admin/demo-requests'),
        ]);
        setLiveClasses(lcRes.data.liveClasses || []);
        setCourses(cRes.data.courses || []);
        setDemoRequests(drRes.data.demoRequests || []);
      } else if (subSection === 'payments') {
        const res = await api.get('/admin/payments', { params: { status: paymentFilter || undefined } });
        setPayments(res.data.payments || []);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load data.', 'error');
    }
  }, [subSection, paymentFilter, newCourse.categoryId, selectedCourseId, loadMaterials, addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await api.post('/admin/categories', { name: newCategory });
      setNewCategory('');
      addToast('Category added.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed.', 'error');
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await api.delete(`/admin/categories/${catId}`);
      addToast('Category removed.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/courses', newCourse);
      addToast('Course published!', 'success');
      setNewCourse((p) => ({ ...p, title: '', shortDescription: '', description: '', priceLabel: '', syllabus: '' }));
      loadData();
      onRefreshOverview?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create course.', 'error');
    }
  };

  const handleDeleteCourse = async (id) => {
    try {
      await api.delete(`/admin/courses/${id}`);
      addToast('Course deleted.', 'success');
      loadData();
      onRefreshOverview?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return addToast('Select a course first.', 'error');
    try {
      const fd = new FormData();
      fd.append('title', noteForm.title);
      fd.append('moduleName', noteForm.moduleName);
      fd.append('contentMarkdown', noteForm.contentMarkdown);
      if (noteFile) fd.append('file', noteFile);
      await api.post(`/admin/courses/${selectedCourseId}/notes`, fd);
      addToast('Course note / PDF uploaded securely!', 'success');
      setNoteForm({ title: '', moduleName: 'Core Module', contentMarkdown: '' });
      setNoteFile(null);
      loadMaterials(selectedCourseId);
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed.', 'error');
    }
  };

  const handleDeleteNote = async (noteId) => {
    await api.delete(`/admin/courses/${selectedCourseId}/notes/${noteId}`);
    addToast('Note / PDF removed.', 'success');
    loadMaterials(selectedCourseId);
  };

  const handleAddLecture = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return addToast('Select a course first.', 'error');
    try {
      await api.post(`/admin/courses/${selectedCourseId}/lectures`, lectureForm);
      addToast('Recorded lecture added!', 'success');
      setLectureForm({ title: '', moduleName: 'Core Lectures', durationMinutes: 45, videoUrl: '' });
      loadMaterials(selectedCourseId);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add lecture.', 'error');
    }
  };

  const handleDeleteLecture = async (lectureId) => {
    await api.delete(`/admin/courses/${selectedCourseId}/lectures/${lectureId}`);
    addToast('Recorded lecture removed.', 'success');
    loadMaterials(selectedCourseId);
  };

  const handleAddCourseLiveClass = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return addToast('Select a course first.', 'error');
    try {
      await api.post('/admin/live-classes', { ...courseLiveForm, courseId: selectedCourseId });
      addToast('Course live Zoom class added!', 'success');
      setCourseLiveForm({
        title: '',
        description: '',
        instructorName: 'HelperImmerse Mentor',
        platform: 'Zoom',
        isFreeDemo: false,
        scheduledAt: '',
        durationMinutes: 60,
        meetingLink: '',
        meetingId: '',
        passcode: '',
        notifyStudents: true,
      });
      loadMaterials(selectedCourseId);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add live class.', 'error');
    }
  };

  const handleDeleteCourseLiveClass = async (classId) => {
    await api.delete(`/admin/live-classes/${classId}`);
    addToast('Course live class removed.', 'success');
    loadMaterials(selectedCourseId);
  };

  const handleReviewDemoRequest = async (id, status) => {
    try {
      const res = await api.patch(`/admin/demo-requests/${id}`, {
        status,
        adminRemarks: demoRemarksMap[id] || '',
      });
      addToast(res.data.message, 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to review demo request.', 'error');
    }
  };

  const handleCreateLiveClass = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/live-classes', newLiveClass);
      addToast('Live Zoom class scheduled!', 'success');
      setNewLiveClass({
        courseId: '',
        title: '',
        description: '',
        instructorName: 'HelperImmerse Mentor',
        platform: 'Zoom',
        isFreeDemo: false,
        scheduledAt: '',
        durationMinutes: 60,
        meetingLink: '',
        meetingId: '',
        passcode: '',
        notifyStudents: true,
      });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to schedule live class.', 'error');
    }
  };

  const handleDeleteLiveClass = async (id) => {
    try {
      await api.delete(`/admin/live-classes/${id}`);
      addToast('Live class removed.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to remove live class.', 'error');
    }
  };

  const handleVerifyPayment = async (paymentId, status) => {
    try {
      const res = await api.patch(`/admin/payments/${paymentId}/verify`, {
        status,
        adminRemarks: remarksMap[paymentId] || '',
      });
      addToast(res.data.message, 'success');
      loadData();
      onRefreshOverview?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'Verification update failed.', 'error');
    }
  };

  if (subSection === 'courses') {
    return (
      <div className="space-y-6">
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Categories</h2>
            <form onSubmit={handleCreateCategory} className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="New category name"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <span key={cat._id} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
                  <span>{cat.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat._id)}
                    className="text-slate-400 hover:text-rose-600 font-bold"
                    title="Delete Category"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-brand-700" /> Create New Course
            </h2>
            <form onSubmit={handleCreateCourse} className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                placeholder="Course Title"
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <select
                required
                value={newCourse.categoryId}
                onChange={(e) => setNewCourse({ ...newCourse, categoryId: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min={0}
                value={newCourse.price}
                onChange={(e) => setNewCourse({ ...newCourse, price: Number(e.target.value) })}
                placeholder="Price (INR, 0 if TBD)"
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={newCourse.priceLabel}
                onChange={(e) => setNewCourse({ ...newCourse, priceLabel: e.target.value })}
                placeholder="Optional Price Label (e.g. To Be Discussed)"
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={newCourse.duration}
                onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                placeholder="Duration (e.g. 8 Weeks)"
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={2}
                required
                value={newCourse.description}
                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                placeholder="Course overview description..."
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={2}
                value={newCourse.syllabus}
                onChange={(e) => setNewCourse({ ...newCourse, syllabus: e.target.value })}
                placeholder="Syllabus modules (one per line)..."
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <div className="sm:col-span-2">
                <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Courses List */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Published Courses ({courses.length})</h2>
          {courses.map((c) => (
            <div key={c._id} className="rounded-xl border border-slate-200 p-3.5 flex justify-between items-center text-sm">
              <div>
                <div className="font-semibold text-slate-900">{c.title}</div>
                <div className="text-xs text-slate-500">
                  {c.category?.name} &bull; {c.currency || 'INR'} {c.price} &bull; {c.duration}
                </div>
              </div>
              <button
                onClick={() => handleDeleteCourse(c._id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          ))}
        </div>

        {/* Upload & Manage PDF Notes + Recorded Lectures + Course Live Classes */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Manage Course Content: Notes, Recorded Lectures &amp; Live Zoom Classes
            </h2>
            <select
              value={selectedCourseId}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                loadMaterials(e.target.value);
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium"
            >
              {courses.length === 0 ? (
                <option value="">Create a course first...</option>
              ) : (
                courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid lg:grid-cols-3 gap-5">
            <form onSubmit={handleAddNote} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="font-semibold text-sm text-slate-900">1. Add Course Note / Protected PDF</div>
              <input
                type="text"
                required
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                placeholder="Note / PDF Title"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <input
                type="text"
                value={noteForm.moduleName}
                onChange={(e) => setNoteForm({ ...noteForm, moduleName: e.target.value })}
                placeholder="Module Name"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <textarea
                rows={2}
                value={noteForm.contentMarkdown}
                onChange={(e) => setNoteForm({ ...noteForm, contentMarkdown: e.target.value })}
                placeholder="Study notes summary..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 bg-white cursor-pointer text-xs">
                <Upload className="h-4 w-4 text-brand-700" />
                <span>{noteFile ? noteFile.name : 'Attach Protected PDF / Document'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  onChange={(e) => setNoteFile(e.target.files?.[0] || null)}
                />
              </label>
              <button type="submit" className="px-4 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold">
                Save Note / Upload PDF
              </button>
            </form>

            <form onSubmit={handleAddLecture} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="font-semibold text-sm text-slate-900">2. Add Recorded Lecture</div>
              <input
                type="text"
                required
                value={lectureForm.title}
                onChange={(e) => setLectureForm({ ...lectureForm, title: e.target.value })}
                placeholder="Lecture Title"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={lectureForm.moduleName}
                  onChange={(e) => setLectureForm({ ...lectureForm, moduleName: e.target.value })}
                  placeholder="Module"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <input
                  type="number"
                  value={lectureForm.durationMinutes}
                  onChange={(e) => setLectureForm({ ...lectureForm, durationMinutes: Number(e.target.value) })}
                  placeholder="Minutes"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <input
                type="url"
                value={lectureForm.videoUrl}
                onChange={(e) => setLectureForm({ ...lectureForm, videoUrl: e.target.value })}
                placeholder="Video Stream URL"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold">
                Add Recorded Lecture
              </button>
            </form>

            <form onSubmit={handleAddCourseLiveClass} className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-2.5">
              <div className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                <Video className="h-4 w-4 text-emerald-700" /> 3. Add Live Class &amp; Zoom Details
              </div>
              <input
                type="text"
                required
                value={courseLiveForm.title}
                onChange={(e) => setCourseLiveForm({ ...courseLiveForm, title: e.target.value })}
                placeholder="Live Class Title"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="datetime-local"
                  required
                  value={courseLiveForm.scheduledAt}
                  onChange={(e) => setCourseLiveForm({ ...courseLiveForm, scheduledAt: e.target.value })}
                  className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <input
                  type="number"
                  min={15}
                  value={courseLiveForm.durationMinutes}
                  onChange={(e) => setCourseLiveForm({ ...courseLiveForm, durationMinutes: Number(e.target.value) })}
                  placeholder="Mins"
                  className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <input
                type="url"
                required
                value={courseLiveForm.meetingLink}
                onChange={(e) => setCourseLiveForm({ ...courseLiveForm, meetingLink: e.target.value })}
                placeholder="Zoom Join URL (https://zoom.us/j/...)"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={courseLiveForm.meetingId}
                  onChange={(e) => setCourseLiveForm({ ...courseLiveForm, meetingId: e.target.value })}
                  placeholder="Meeting ID"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  value={courseLiveForm.passcode}
                  onChange={(e) => setCourseLiveForm({ ...courseLiveForm, passcode: e.target.value })}
                  placeholder="Passcode"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={courseLiveForm.description}
                onChange={(e) => setCourseLiveForm({ ...courseLiveForm, description: e.target.value })}
                placeholder="Class topic / joining instructions..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <label className="flex items-center gap-2 text-xs text-emerald-900 font-medium">
                <input
                  type="checkbox"
                  checked={courseLiveForm.isFreeDemo}
                  onChange={(e) => setCourseLiveForm({ ...courseLiveForm, isFreeDemo: e.target.checked })}
                />
                <span>Mark as Demo Class (available upon Admin demo approval)</span>
              </label>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">
                Add Live Class to Course
              </button>
            </form>
          </div>

          {/* Existing Notes, Lectures & Course Live Classes */}
          <div className="grid lg:grid-cols-3 gap-5 pt-2">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-500">Existing Notes &amp; PDFs</div>
              {courseMaterials.notes.map((n) => (
                <div key={n._id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{n.title}</div>
                    <div className="text-slate-500">{n.fileAsset ? n.fileAsset.originalName : 'Text Note'}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {n.fileAsset && (
                      <button
                        onClick={() => downloadProtectedFile(n.fileAsset._id, n.fileAsset.originalName)}
                        className="p-1.5 rounded bg-brand-50 text-brand-700"
                        title="Download PDF"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteNote(n._id)}
                      className="p-1.5 rounded bg-rose-50 text-rose-700"
                      title="Delete Note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-500">Existing Recorded Lectures</div>
              {courseMaterials.lectures.map((l) => (
                <div key={l._id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{l.title}</div>
                    <div className="text-slate-500">{l.durationMinutes} mins</div>
                  </div>
                  <button
                    onClick={() => handleDeleteLecture(l._id)}
                    className="p-1.5 rounded bg-rose-50 text-rose-700"
                    title="Delete Lecture"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-500">Existing Course Live Classes</div>
              {courseMaterials.liveClasses.map((lc) => (
                <div key={lc._id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {lc.title}{' '}
                      {lc.isFreeDemo && (
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px]">
                          DEMO
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500">
                      {new Date(lc.scheduledAt).toLocaleString()}
                      {lc.meetingId ? ` • ID: ${lc.meetingId}` : ''}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteCourseLiveClass(lc._id)}
                    className="p-1.5 rounded bg-rose-50 text-rose-700 shrink-0"
                    title="Delete Live Class"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (subSection === 'live') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Video className="h-5 w-5 text-brand-700" /> Schedule Live Zoom Class / Free Demo
          </h2>
          <form onSubmit={handleCreateLiveClass} className="grid sm:grid-cols-2 gap-3">
            <select
              value={newLiveClass.courseId}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, courseId: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">General / No Course Linked (or Pick Course)</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newLiveClass.title}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, title: e.target.value })}
              placeholder="Zoom Session Title"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="datetime-local"
              required
              value={newLiveClass.scheduledAt}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, scheduledAt: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="url"
              required
              value={newLiveClass.meetingLink}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, meetingLink: e.target.value })}
              placeholder="Zoom Meeting Link (https://zoom.us/j/...)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newLiveClass.meetingId}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, meetingId: e.target.value })}
              placeholder="Zoom Meeting ID (optional)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={newLiveClass.passcode}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, passcode: e.target.value })}
              placeholder="Zoom Passcode (optional)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              value={newLiveClass.description}
              onChange={(e) => setNewLiveClass({ ...newLiveClass, description: e.target.value })}
              placeholder="Session agenda / description..."
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-2 rounded-xl">
              <input
                type="checkbox"
                checked={newLiveClass.isFreeDemo}
                onChange={(e) => setNewLiveClass({ ...newLiveClass, isFreeDemo: e.target.checked })}
              />
              <span>Free Demo Class (Unlocks Zoom link for registered students/visitors without payment)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 px-3 py-2">
              <input
                type="checkbox"
                checked={newLiveClass.notifyStudents}
                onChange={(e) => setNewLiveClass({ ...newLiveClass, notifyStudents: e.target.checked })}
              />
              <span>Email &amp; notify enrolled course students</span>
            </label>
            <div className="sm:col-span-2">
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Add Live Zoom Class
              </button>
            </div>
          </form>
        </div>

        {/* Student Demo Requests Queue */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Student Demo Requests ({demoRequests.length})
          </h2>
          {demoRequests.length === 0 ? (
            <p className="text-xs text-slate-500">No student demo requests submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {demoRequests.map((dr) => (
                <div key={dr._id} className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {dr.student?.user?.name || 'Student'} ({dr.student?.user?.email}) &rarr;{' '}
                        <span className="text-brand-700">{dr.course?.title}</span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Language: {dr.preferredLanguage} {dr.preferredSlot ? `• Slot: ${dr.preferredSlot}` : ''}
                        {dr.note ? ` • "${dr.note}"` : ''}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-bold">{dr.status}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      defaultValue={dr.adminRemarks || ''}
                      onChange={(e) => setDemoRemarksMap({ ...demoRemarksMap, [dr._id]: e.target.value })}
                      placeholder="Optional remark for student..."
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <button
                      onClick={() => handleReviewDemoRequest(dr._id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve Demo
                    </button>
                    <button
                      onClick={() => handleReviewDemoRequest(dr._id, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Scheduled Zoom Sessions ({liveClasses.length})</h2>
          {liveClasses.map((lc) => (
            <div key={lc._id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap justify-between items-center gap-3 text-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      lc.isFreeDemo ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {lc.isFreeDemo ? 'FREE DEMO' : 'PAID COHORT'}
                  </span>
                  <span className="font-semibold text-slate-900">{lc.title}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {lc.course?.title || 'Open Demo'} &bull; {new Date(lc.scheduledAt).toLocaleString()} &bull; Zoom:{' '}
                  {lc.meetingLink || 'Not set'} &bull; Registered: {lc.registeredUsers?.length || lc.registeredStudents?.length || 0}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold">
                  {lc.status}
                </span>
                <button
                  onClick={() => handleDeleteLiveClass(lc._id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-brand-700" /> Manual Payment Verification
        </h2>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      {payments.length === 0 ? (
        <p className="text-sm text-slate-500">No payment requests matching this filter.</p>
      ) : (
        <div className="space-y-3">
          {payments.map((p) => (
            <div key={p._id} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">
                    {p.student?.user?.name} ({p.student?.user?.email})
                  </div>
                  <div className="text-xs text-slate-600">
                    Course: <strong>{p.course?.title}</strong> &bull; Amount:{' '}
                    <strong>
                      {p.currency} {p.amount}
                    </strong>{' '}
                    &bull; Ref: <strong>{p.transactionReference}</strong> ({p.paymentMethod})
                  </div>
                  {p.studentNote && <div className="text-xs text-slate-500 mt-1">Student Note: {p.studentNote}</div>}
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-bold">{p.status}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  defaultValue={p.adminRemarks || ''}
                  onChange={(e) => setRemarksMap({ ...remarksMap, [p._id]: e.target.value })}
                  placeholder="Verification remarks..."
                  className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <button
                  onClick={() => handleVerifyPayment(p._id, 'Approved')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Unlock Zoom + PDFs
                </button>
                <button
                  onClick={() => handleVerifyPayment(p._id, 'Under Review')}
                  className="px-3 py-1.5 rounded-lg bg-sky-100 text-sky-800 text-xs font-semibold"
                >
                  Under Review
                </button>
                <button
                  onClick={() => handleVerifyPayment(p._id, 'Rejected')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                >
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
