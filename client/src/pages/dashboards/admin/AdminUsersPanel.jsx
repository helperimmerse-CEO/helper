import React, { useCallback, useEffect, useState } from 'react';
import { Search, UserPlus, KeyRound, Trash2, BookPlus, FolderPlus, CheckSquare, Upload, Download } from 'lucide-react';
import api, { downloadProtectedFile } from '../../../services/api';
import ProjectThread from '../../../components/ProjectThread';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';

export default function AdminUsersPanel({ subSection, onRefreshOverview }) {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee',
    phone: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    experienceYears: '0-1 Years',
    companyName: '',
  });
  const [resetTarget, setResetTarget] = useState(null);
  const [newPwd, setNewPwd] = useState('');

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignCourseForm, setAssignCourseForm] = useState({ studentId: '', courseId: '', accessStatus: 'active' });
  const [assignEmpCourseForm, setAssignEmpCourseForm] = useState({ employeeId: '', courseId: '', accessStatus: 'active' });

  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({
    title: '',
    clientId: '',
    serviceType: 'Web Application Development',
    description: '',
    assignedEmployeeIds: [],
  });
  const [projectFiles, setProjectFiles] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    employeeId: '',
    projectId: '',
    title: '',
    description: '',
    priority: 'Medium',
  });

  const loadData = useCallback(async () => {
    try {
      if (subSection === 'users') {
        const res = await api.get('/admin/users', { params: { search: search || undefined, role: roleFilter || undefined } });
        setUsers(res.data.users || []);
      } else if (subSection === 'students') {
        const [stRes, cRes] = await Promise.all([api.get('/admin/students'), api.get('/admin/courses')]);
        setStudents(stRes.data.students || []);
        setCourses(cRes.data.courses || []);
      } else if (subSection === 'clients') {
        const [clRes, emRes, prRes] = await Promise.all([
          api.get('/admin/clients'),
          api.get('/admin/employees'),
          api.get('/admin/projects'),
        ]);
        setClients(clRes.data.clients || []);
        setEmployees(emRes.data.employees || []);
        setProjects(prRes.data.projects || []);
      } else if (subSection === 'employees') {
        const [emRes, prRes, tRes, cRes] = await Promise.all([
          api.get('/admin/employees'),
          api.get('/admin/projects'),
          api.get('/admin/tasks'),
          api.get('/admin/courses'),
        ]);
        setEmployees(emRes.data.employees || []);
        setProjects(prRes.data.projects || []);
        setTasks(tRes.data.tasks || []);
        setCourses(cRes.data.courses || []);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load management data.', 'error');
    }
  }, [subSection, search, roleFilter, addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/users', newUser);
      addToast(res.data.message, 'success');
      setNewUser({ name: '', email: '', password: '', role: 'employee', phone: '', department: 'Engineering', designation: 'Software Engineer', companyName: '' });
      loadData();
      onRefreshOverview?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'User creation failed.', 'error');
    }
  };

  const handleToggleStatus = async (u) => {
    const nextStatus = u.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patch(`/admin/users/${u._id}`, { status: nextStatus });
      addToast(`User marked as ${nextStatus}.`, 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/admin/users/${resetTarget._id}/reset-password`, { newPassword: newPwd });
      addToast('Password reset successfully.', 'success');
      setResetTarget(null);
      setNewPwd('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Password reset failed.', 'error');
    }
  };

  const handleDeleteUser = async (u) => {
    try {
      await api.delete(`/admin/users/${u._id}`);
      addToast('User deactivated & archived.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleAssignCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/students/assign-course', assignCourseForm);
      addToast(res.data.message, 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Course assignment failed.', 'error');
    }
  };

  const handleAssignEmployeeCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/employees/assign-course', assignEmpCourseForm);
      addToast(res.data.message, 'success');
      setAssignEmpCourseForm({ employeeId: '', courseId: '', accessStatus: 'active' });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Employee course assignment failed.', 'error');
    }
  };

  const handleUpdateEnrollmentAccess = async (enrollmentId, accessStatus) => {
    try {
      await api.patch(`/admin/enrollments/${enrollmentId}`, { accessStatus });
      addToast('Course access updated.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleAssignClientEmployee = async (clientId, employeeId) => {
    try {
      await api.patch(`/admin/clients/${clientId}/assign-employee`, { employeeId });
      addToast('Assigned contact updated.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Assignment failed.', 'error');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', newProject.title);
      fd.append('clientId', newProject.clientId);
      fd.append('serviceType', newProject.serviceType);
      fd.append('description', newProject.description);
      fd.append('assignedEmployeeIds', JSON.stringify(newProject.assignedEmployeeIds || []));
      projectFiles.forEach((f) => fd.append('files', f));

      const res = await api.post('/admin/projects', fd);
      addToast(res.data.message, 'success');
      setNewProject({ title: '', clientId: '', serviceType: 'Web Application Development', description: '', assignedEmployeeIds: [] });
      setProjectFiles([]);
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create project.', 'error');
    }
  };

  const handleUpdateProjectStatus = async (projectId, status, progressPercent) => {
    try {
      await api.patch(`/admin/projects/${projectId}`, { status, progressPercent });
      addToast('Project updated.', 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/tasks', newTask);
      addToast(res.data.message, 'success');
      setNewTask({ employeeId: '', projectId: '', title: '', description: '', priority: 'Medium' });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to assign task.', 'error');
    }
  };

  if (subSection === 'users') {
    return (
      <div className="space-y-6">
        {/* Create User */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-brand-700" /> Create Platform User
          </h2>
          <form onSubmit={handleCreateUser} className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="Full Name"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="email"
              required
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              placeholder="Email Address"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="Initial Password (min 8)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="employee">Employee</option>
              <option value="student">Student</option>
              <option value="client">Client</option>
              <option value="visitor">Visitor</option>
              {currentUser?.role === 'super_admin' && <option value="admin">Admin (Super Admin Only)</option>}
            </select>
            {newUser.role === 'employee' && (
              <>
                <select
                  value={newUser.department}
                  onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option>Engineering</option>
                  <option>ServiceNow Practice</option>
                  <option>Education &amp; Training</option>
                  <option>Client Delivery</option>
                  <option>Technical Support</option>
                  <option>Operations</option>
                </select>
                <input
                  type="text"
                  value={newUser.designation}
                  onChange={(e) => setNewUser({ ...newUser, designation: e.target.value })}
                  placeholder="Designation"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={newUser.experienceYears}
                  onChange={(e) => setNewUser({ ...newUser, experienceYears: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="0-1 Years">Exp: 0-1 Years (Fresher)</option>
                  <option value="1-2 Years">Exp: 1-2 Years</option>
                  <option value="2-4 Years">Exp: 2-4 Years</option>
                  <option value="4-7 Years">Exp: 4-7 Years</option>
                  <option value="7+ Years">Exp: 7+ Years (Senior)</option>
                </select>
              </>
            )}
            {newUser.role === 'client' && (
              <input
                type="text"
                value={newUser.companyName}
                onChange={(e) => setNewUser({ ...newUser, companyName: e.target.value })}
                placeholder="Company Name"
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            )}
            <div className="sm:col-span-3">
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Create User Account
              </button>
            </div>
          </form>
        </div>

        {/* User Directory */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900">User Directory ({users.length})</h2>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="">All Roles</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="employee">Employee</option>
                <option value="client">Client</option>
                <option value="student">Student</option>
                <option value="visitor">Visitor</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-semibold capitalize">
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status}
                      </button>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        onClick={() => setResetTarget(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <KeyRound className="h-3.5 w-3.5" /> Reset Pwd
                      </button>
                      {u.role !== 'super_admin' && (
                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Archive
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {resetTarget && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
            <form onSubmit={handleResetPassword} className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4">
              <h3 className="font-display font-bold text-lg">Reset Password: {resetTarget.name}</h3>
              <input
                type="password"
                required
                minLength={8}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setResetTarget(null)} className="px-4 py-2 text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  if (subSection === 'students') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <BookPlus className="h-5 w-5 text-brand-700" /> Direct Course Assignment
          </h2>
          <form onSubmit={handleAssignCourse} className="grid sm:grid-cols-3 gap-3">
            <select
              required
              value={assignCourseForm.studentId}
              onChange={(e) => setAssignCourseForm({ ...assignCourseForm, studentId: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">Select Student...</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.user?.name} ({s.studentCode})
                </option>
              ))}
            </select>
            <select
              required
              value={assignCourseForm.courseId}
              onChange={(e) => setAssignCourseForm({ ...assignCourseForm, courseId: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">Select Course...</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Grant Course Access
            </button>
          </form>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Enrolled Students ({students.length})</h2>
          {students.map((s) => (
            <div key={s._id} className="rounded-xl border border-slate-200 p-4 space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-semibold text-slate-900">{s.user?.name}</span>{' '}
                  <span className="text-xs text-slate-500">({s.user?.email}) &bull; {s.studentCode}</span>
                </div>
                <span className="text-xs text-slate-500">{s.careerGoal}</span>
              </div>
              {s.enrollments?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {s.enrollments.map((enr) => (
                    <div key={enr._id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-medium">{enr.course?.title}</span>
                      <select
                        value={enr.accessStatus}
                        onChange={(e) => handleUpdateEnrollmentAccess(enr._id, e.target.value)}
                        className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-[11px] font-semibold"
                      >
                        <option value="pending_payment">pending_payment</option>
                        <option value="active">active</option>
                        <option value="revoked">revoked</option>
                        <option value="completed">completed</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subSection === 'clients') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FolderPlus className="h-5 w-5 text-brand-700" /> Initiate Client Project
          </h2>
          <form onSubmit={handleCreateProject} className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              placeholder="Project Title"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              required
              value={newProject.clientId}
              onChange={(e) => setNewProject({ ...newProject, clientId: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">Select Client...</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.companyName} ({c.user?.name})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newProject.serviceType}
              onChange={(e) => setNewProject({ ...newProject, serviceType: e.target.value })}
              placeholder="Service Type"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">
                Assign Team Employees (Optional — check to assign to this project)
              </div>
              {employees.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  No employees found yet. Create or register employee accounts first to assign them here.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pt-0.5">
                  {employees.map((emp) => {
                    const checked = newProject.assignedEmployeeIds.includes(emp._id);
                    return (
                      <label
                        key={emp._id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer transition ${
                          checked
                            ? 'bg-brand-50 border-brand-400 text-brand-800 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...newProject.assignedEmployeeIds, emp._id]
                              : newProject.assignedEmployeeIds.filter((id) => id !== emp._id);
                            setNewProject({ ...newProject, assignedEmployeeIds: next });
                          }}
                        />
                        <span>
                          {emp.user?.name} ({emp.department}
                          {emp.experienceYears ? ` • ${emp.experienceYears}` : ''})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            <textarea
              rows={2}
              required
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              placeholder="Project scope & deliverables..."
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <label className="sm:col-span-2 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs cursor-pointer hover:border-brand-400">
              <span className="inline-flex items-center gap-2 text-slate-700">
                <Upload className="h-4 w-4 text-brand-700" />
                {projectFiles.length > 0
                  ? `${projectFiles.length} file(s) selected: ${projectFiles.map((f) => f.name).join(', ')}`
                  : 'Upload Project Files (Multiple PDFs, Docs, or Images allowed)'}
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={(e) => setProjectFiles(Array.from(e.target.files || []))}
              />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Create Project
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Clients &amp; Assigned Contacts</h2>
          {clients.map((c) => (
            <div key={c._id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900">
                  {c.companyName} <span className="text-xs text-slate-500">({c.clientCode})</span>
                </div>
                <div className="text-xs text-slate-500">
                  {c.user?.name} &bull; {c.user?.email}
                </div>
              </div>
              <select
                value={c.assignedEmployee?._id || ''}
                onChange={(e) => handleAssignClientEmployee(c._id, e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
              >
                <option value="">Unassigned Contact</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.user?.name} ({emp.designation})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Active Projects ({projects.length})</h2>
          {projects.map((p) => (
            <div key={p._id} className="rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-slate-900">
                    {p.title} ({p.projectCode})
                  </div>
                  <div className="text-xs text-slate-500">
                    Client: {p.client?.companyName || 'Internal'} &bull; {p.serviceType}
                  </div>
                  {p.documentFileIds?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {p.documentFileIds.map((doc) => (
                        <button
                          key={doc._id}
                          type="button"
                          onClick={() => downloadProtectedFile(doc._id, doc.originalName)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-semibold hover:bg-brand-100"
                        >
                          <Download className="h-3 w-3" /> {doc.originalName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={p.status}
                    onChange={(e) => handleUpdateProjectStatus(p._id, e.target.value, p.progressPercent)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                  >
                    <option>Scoping</option>
                    <option>In Progress</option>
                    <option>UAT / Review</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={p.progressPercent}
                    onBlur={(e) => handleUpdateProjectStatus(p._id, p.status, Number(e.target.value))}
                    className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                    title="Progress %"
                  />
                </div>
              </div>

              <ProjectThread
                project={p}
                endpoint={`/admin/projects/${p._id}/messages`}
                isAdmin={true}
                onPosted={loadData}
                placeholder="Post update, share feedback, or paste GitHub / staging link for the client..."
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Free Course Assignment for Employees */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookPlus className="h-5 w-5 text-brand-700" /> Assign Course to Employee (Free Access)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Employees can access courses, notes, recorded lectures, and live classes for free ONLY when explicitly
            assigned below. Unassigned courses stay locked.
          </p>
        </div>
        <form onSubmit={handleAssignEmployeeCourse} className="grid sm:grid-cols-3 gap-3">
          <select
            required
            value={assignEmpCourseForm.employeeId}
            onChange={(e) => setAssignEmpCourseForm({ ...assignEmpCourseForm, employeeId: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          >
            <option value="">Select Employee...</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.user?.name} ({emp.department})
              </option>
            ))}
          </select>
          <select
            required
            value={assignEmpCourseForm.courseId}
            onChange={(e) => setAssignEmpCourseForm({ ...assignEmpCourseForm, courseId: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          >
            <option value="">Select Course...</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
          <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
            Grant Free Employee Access
          </button>
        </form>

        {employees.some((emp) => emp.enrollments?.length > 0) && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Current Employee Course Access
            </div>
            {employees
              .filter((emp) => emp.enrollments?.length > 0)
              .map((emp) => (
                <div key={emp._id} className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                  <div className="text-xs font-semibold text-slate-900">
                    {emp.user?.name} <span className="text-slate-500">({emp.department})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {emp.enrollments.map((enr) => (
                      <div
                        key={enr._id}
                        className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs"
                      >
                        <span className="font-medium">{enr.course?.title}</span>
                        <select
                          value={enr.accessStatus}
                          onChange={(e) => handleUpdateEnrollmentAccess(enr._id, e.target.value)}
                          className="bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-[11px] font-semibold"
                        >
                          <option value="active">Active (Free)</option>
                          <option value="revoked">Revoked</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-brand-700" /> Assign Task to Employee
        </h2>
        <form onSubmit={handleCreateTask} className="grid sm:grid-cols-2 gap-3">
          <select
            required
            value={newTask.employeeId}
            onChange={(e) => setNewTask({ ...newTask, employeeId: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          >
            <option value="">Select Employee...</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.user?.name} ({emp.department})
              </option>
            ))}
          </select>
          <select
            value={newTask.projectId}
            onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          >
            <option value="">Internal / No Project</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            placeholder="Task Title"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={newTask.priority}
            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
          <textarea
            rows={2}
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            placeholder="Task instructions..."
            className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="sm:col-span-2">
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Assign Task
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">Employee Tasks ({tasks.length})</h2>
        {tasks.map((t) => (
          <div key={t._id} className="rounded-xl border border-slate-200 p-3.5 flex justify-between items-center text-sm">
            <div>
              <div className="font-semibold text-slate-900">{t.title}</div>
              <div className="text-xs text-slate-500">
                Assignee: {t.assignedTo?.user?.name} &bull; Project: {t.project?.title || 'Internal'}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold">
              {t.status} ({t.progressPercent}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
