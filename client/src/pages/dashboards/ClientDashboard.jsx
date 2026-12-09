import React, { useCallback, useEffect, useState } from 'react';
import {
  FolderKanban,
  FilePlus2,
  LifeBuoy,
  Bell,
  Building2,
  MessageSquare,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ClientDashboard() {
  const [activeTab, setActiveTab] = useState('projects');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projectMessage, setProjectMessage] = useState({});
  const [requestForm, setRequestForm] = useState({
    serviceType: 'Software Development',
    budgetRange: 'To Be Discussed',
    timeline: '6-8 Weeks',
    requirements: '',
  });
  const [supportForm, setSupportForm] = useState({
    category: 'Client System',
    priority: 'High',
    subject: '',
    description: '',
  });
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    companyName: '',
    industry: '',
    website: '',
    companySize: '',
    billingAddress: '',
    gstOrTaxId: '',
  });

  const { addToast } = useToast();

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/client/dashboard');
      setData(res.data);
      const u = res.data.user;
      const c = res.data.client;
      setProfileForm({
        name: u?.name || '',
        phone: u?.phone || '',
        companyName: c?.companyName || '',
        industry: c?.industry || '',
        website: c?.website || '',
        companySize: c?.companySize || '',
        billingAddress: c?.billingAddress || '',
        gstOrTaxId: c?.gstOrTaxId || '',
      });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load client portal.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleServiceRequest = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/client/enquiries', requestForm);
      addToast(res.data.message, 'success');
      setRequestForm({ serviceType: 'Software Development', budgetRange: 'To Be Discussed', timeline: '6-8 Weeks', requirements: '' });
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit request.', 'error');
    }
  };

  const handleSendMessage = async (projectId) => {
    const message = (projectMessage[projectId] || '').trim();
    if (!message) return;
    try {
      await api.post(`/client/projects/${projectId}/messages`, { message });
      setProjectMessage({ ...projectMessage, [projectId]: '' });
      addToast('Message posted to project log.', 'success');
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to post message.', 'error');
    }
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/client/support', supportForm);
      addToast(res.data.message, 'success');
      setSupportForm({ category: 'Client System', priority: 'High', subject: '', description: '' });
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create support ticket.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/client/profile', profileForm);
      addToast(res.data.message, 'success');
      await loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const unreadCount = (data?.notifications || []).filter((n) => !n.readBy?.includes(data?.user?._id)).length;

  const navItems = [
    { id: 'projects', label: 'Project Tracking', icon: FolderKanban },
    { id: 'requests', label: 'New Service Request', icon: FilePlus2 },
    { id: 'support', label: 'Technical Support', icon: LifeBuoy },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'Company Profile', icon: Building2 },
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
      title={`${data?.client?.companyName || 'Client'} Workspace`}
      roleLabel={`Client • ${data?.client?.clientCode || ''}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadCount={unreadCount}
    >
      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Active Projects</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1">{data?.projects?.length || 0}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Submitted Enquiries</div>
          <div className="font-display text-2xl font-bold text-brand-700 mt-1">{data?.enquiries?.length || 0}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
          <UserCheck className="h-8 w-8 text-emerald-600 shrink-0" />
          <div>
            <div className="text-xs font-medium text-slate-500">Assigned Contact</div>
            <div className="font-semibold text-sm text-slate-900">
              {data?.client?.assignedEmployee?.user?.name || 'Pending Assignment'}
            </div>
            {data?.client?.assignedEmployee?.user?.email && (
              <div className="text-xs text-slate-500">{data.client.assignedEmployee.user.email}</div>
            )}
          </div>
        </div>
      </div>

      {activeTab === 'projects' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Your Projects &amp; Communication Log</h2>
          {!data?.projects?.length ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">No active projects initiated yet.</p>
              <button
                onClick={() => setActiveTab('requests')}
                className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold"
              >
                Submit a Software / ServiceNow Request
              </button>
            </div>
          ) : (
            data.projects.map((proj) => (
              <div key={proj._id} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-brand-700">
                      {proj.projectCode} &bull; {proj.serviceType}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{proj.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{proj.description}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-bold">
                    {proj.status} ({proj.progressPercent}%)
                  </span>
                </div>

                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-brand-600 rounded-full" style={{ width: `${proj.progressPercent}%` }} />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-brand-700" /> Communication History
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {(proj.communicationLogs || []).map((log, i) => (
                      <div key={i} className="text-xs bg-white p-2.5 rounded-lg border border-slate-100">
                        <span className="font-bold text-slate-900">{log.senderName}</span>{' '}
                        <span className="text-slate-400">({log.senderRole}):</span>{' '}
                        <span className="text-slate-700">{log.message}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={projectMessage[proj._id] || ''}
                      onChange={(e) => setProjectMessage({ ...projectMessage, [proj._id]: e.target.value })}
                      placeholder="Write a message to your project team..."
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <button
                      onClick={() => handleSendMessage(proj._id)}
                      className="px-4 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
              Submit Software / ServiceNow Request
            </h2>
            <form onSubmit={handleServiceRequest} className="space-y-3.5">
              <select
                value={requestForm.serviceType}
                onChange={(e) => setRequestForm({ ...requestForm, serviceType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                <option>Software Development</option>
                <option>Web Application Development</option>
                <option>API Development</option>
                <option>ServiceNow Development</option>
                <option>IT Consulting</option>
                <option>Technical Support</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={requestForm.budgetRange}
                  onChange={(e) => setRequestForm({ ...requestForm, budgetRange: e.target.value })}
                  placeholder="Budget Range"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={requestForm.timeline}
                  onChange={(e) => setRequestForm({ ...requestForm, timeline: e.target.value })}
                  placeholder="Target Timeline"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <textarea
                rows={4}
                required
                value={requestForm.requirements}
                onChange={(e) => setRequestForm({ ...requestForm, requirements: e.target.value })}
                placeholder="Describe your detailed project or ServiceNow requirements..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Submit Request
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Submitted Requirements History</h2>
            {(data?.enquiries || []).map((eq) => (
              <div key={eq._id} className="rounded-xl border border-slate-200 p-4 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm text-slate-900">{eq.serviceType}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold">
                    {eq.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{eq.requirements}</p>
                <div className="text-[11px] text-slate-400">
                  Timeline: {eq.timeline} &bull; {new Date(eq.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Technical Support Ticket</h2>
            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <select
                value={supportForm.category}
                onChange={(e) => setSupportForm({ ...supportForm, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option>Client System</option>
                <option>ServiceNow Incident</option>
                <option>API / Integration</option>
                <option>General Support</option>
              </select>
              <select
                value={supportForm.priority}
                onChange={(e) => setSupportForm({ ...supportForm, priority: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
              <input
                type="text"
                required
                value={supportForm.subject}
                onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                placeholder="Ticket Subject"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={4}
                required
                value={supportForm.description}
                onChange={(e) => setSupportForm({ ...supportForm, description: e.target.value })}
                placeholder="Issue description..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Create Support Ticket
              </button>
            </form>
          </div>
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Your Support Tickets</h2>
            {(data?.supportRequests || []).map((t) => (
              <div key={t._id} className="rounded-xl border border-slate-200 p-4 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-sm text-slate-900">{t.subject}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs font-semibold">
                    {t.priority} &bull; {t.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{t.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Client Notifications</h2>
          {(data?.notifications || []).map((n) => (
            <div key={n._id} className="rounded-xl border border-slate-200 p-4">
              <div className="font-semibold text-sm text-slate-900">{n.title}</div>
              <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-3xl rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-4">Company &amp; Account Details</h2>
          <form onSubmit={handleProfileSave} className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              placeholder="Primary Contact Name"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              placeholder="Phone"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.companyName}
              onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
              placeholder="Company Name"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.industry}
              onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })}
              placeholder="Industry"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.website}
              onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
              placeholder="Website URL"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={profileForm.gstOrTaxId}
              onChange={(e) => setProfileForm({ ...profileForm, gstOrTaxId: e.target.value })}
              placeholder="GST / Tax ID"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              value={profileForm.billingAddress}
              onChange={(e) => setProfileForm({ ...profileForm, billingAddress: e.target.value })}
              placeholder="Billing Address"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="sm:col-span-2">
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Save Company Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
