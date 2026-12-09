import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  FolderKanban,
  FileText,
  Bell,
  LifeBuoy,
  User as UserIcon,
  Download,
  Briefcase,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CareerHubTab from '../../components/CareerHubTab';
import api, { downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function EmployeeDashboard() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [taskNotes, setTaskNotes] = useState({});
  const [projectMsg, setProjectMsg] = useState({});
  const [supportForm, setSupportForm] = useState({ subject: '', description: '', priority: 'Medium' });
  const [profileForm, setProfileForm] = useState({ phone: '', skills: '', bio: '' });
  const { addToast } = useToast();

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/employee/dashboard');
      setData(res.data);
      setProfileForm({
        phone: res.data.user?.phone || '',
        skills: (res.data.employee?.skills || []).join(', '),
        bio: res.data.employee?.bio || '',
      });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load employee dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleTaskUpdate = async (taskId, status, progressPercent) => {
    try {
      await api.patch(`/employee/tasks/${taskId}`, {
        status,
        progressPercent,
        workLogNotes: taskNotes[taskId],
      });
      addToast('Task status & progress updated.', 'success');
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handlePostProjectMessage = async (projectId) => {
    const message = (projectMsg[projectId] || '').trim();
    if (!message) return;
    try {
      await api.post(`/employee/projects/${projectId}/messages`, { message });
      setProjectMsg({ ...projectMsg, [projectId]: '' });
      addToast('Project update posted.', 'success');
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not post update.', 'error');
    }
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/employee/support', supportForm);
      addToast(res.data.message, 'success');
      setSupportForm({ subject: '', description: '', priority: 'Medium' });
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit request.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/employee/profile', profileForm);
      addToast(res.data.message, 'success');
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed.', 'error');
    }
  };

  const unreadCount = (data?.notifications || []).filter((n) => !n.readBy?.includes(data?.user?._id)).length;

  const navItems = [
    { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
    { id: 'projects', label: 'Assigned Projects', icon: FolderKanban },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'careers', label: 'Jobs & Resume Check', icon: Briefcase },
    { id: 'notifications', label: 'Announcements', icon: Bell, badge: unreadCount },
    { id: 'support', label: 'Support Requests', icon: LifeBuoy },
    { id: 'profile', label: 'Employee Profile', icon: UserIcon },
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
      title={`${data?.employee?.designation || 'Employee'} Portal`}
      roleLabel={`${data?.employee?.department || 'Staff'} • ${data?.employee?.employeeCode || ''}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadCount={unreadCount}
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Department</div>
          <div className="font-display font-bold text-lg text-slate-900 mt-1">{data?.employee?.department}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Assigned Projects</div>
          <div className="font-display font-bold text-2xl text-brand-700 mt-1">{data?.projects?.length || 0}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Open Tasks</div>
          <div className="font-display font-bold text-2xl text-amber-600 mt-1">
            {(data?.tasks || []).filter((t) => t.status !== 'Done').length}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Completed Tasks</div>
          <div className="font-display font-bold text-2xl text-emerald-600 mt-1">
            {(data?.tasks || []).filter((t) => t.status === 'Done').length}
          </div>
        </div>
      </div>

      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Task Management &amp; Progress</h2>
          {!data?.tasks?.length ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              No tasks assigned yet.
            </div>
          ) : (
            data.tasks.map((task) => (
              <div key={task._id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-brand-700">
                      {task.project?.title || 'Internal Task'} &bull; Priority: {task.priority}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{task.title}</h3>
                    <p className="text-sm text-slate-600">{task.description}</p>
                  </div>
                  <select
                    value={task.status}
                    onChange={(e) =>
                      handleTaskUpdate(
                        task._id,
                        e.target.value,
                        e.target.value === 'Done' ? 100 : task.progressPercent
                      )
                    }
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50"
                  >
                    <option>Todo</option>
                    <option>In Progress</option>
                    <option>Review</option>
                    <option>Done</option>
                    <option>Blocked</option>
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    defaultValue={task.workLogNotes || ''}
                    onChange={(e) => setTaskNotes({ ...taskNotes, [task._id]: e.target.value })}
                    placeholder="Add work progress notes..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    onClick={() => handleTaskUpdate(task._id, task.status, task.progressPercent)}
                    className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold"
                  >
                    Save Work Log
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'projects' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Assigned Client &amp; Internal Projects</h2>
          {(data?.projects || []).map((p) => (
            <div key={p._id} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
              <div className="flex justify-between">
                <div>
                  <div className="text-xs font-semibold text-brand-700">{p.projectCode}</div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{p.title}</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold">
                  {p.status} ({p.progressPercent}%)
                </span>
              </div>
              <p className="text-sm text-slate-600">{p.description}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={projectMsg[p._id] || ''}
                  onChange={(e) => setProjectMsg({ ...projectMsg, [p._id]: e.target.value })}
                  placeholder="Post delivery status update..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  onClick={() => handlePostProjectMessage(p._id)}
                  className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold"
                >
                  Post Update
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Protected Document Access</h2>
          {(data?.documents || []).map((doc) => (
            <div key={doc._id} className="flex items-center justify-between border border-slate-200 rounded-xl p-3.5">
              <div>
                <div className="text-sm font-semibold text-slate-900">{doc.originalName}</div>
                <div className="text-xs text-slate-500">
                  Category: {doc.category} &bull; {Math.round((doc.size || 0) / 1024)} KB
                </div>
              </div>
              <button
                onClick={() => downloadProtectedFile(doc._id, doc.originalName)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'careers' && <CareerHubTab />}

      {activeTab === 'notifications' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Company Announcements</h2>
          {(data?.notifications || []).map((n) => (
            <div key={n._id} className="rounded-xl border border-slate-200 p-4">
              <div className="font-semibold text-sm text-slate-900">{n.title}</div>
              <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'support' && (
        <div className="max-w-2xl rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Internal Support Request</h2>
          <form onSubmit={handleSupportSubmit} className="space-y-3">
            <input
              type="text"
              required
              value={supportForm.subject}
              onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
              placeholder="Subject"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={4}
              required
              value={supportForm.description}
              onChange={(e) => setSupportForm({ ...supportForm, description: e.target.value })}
              placeholder="Describe IT/HR/Delivery support needed..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Submit Support Ticket
            </button>
          </form>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-2xl rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Employee Profile</h2>
          <div className="text-sm text-slate-600">
            <strong>Designation:</strong> {data?.employee?.designation} &bull; <strong>Department:</strong>{' '}
            {data?.employee?.department}
          </div>
          <form onSubmit={handleProfileSave} className="space-y-3">
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              placeholder="Phone"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.skills}
              onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
              placeholder="Skills (comma-separated)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              placeholder="Professional Bio"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Save Profile
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
