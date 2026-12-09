import React, { useCallback, useEffect, useState } from 'react';
import { Video, FileCheck2, Bell, Lock, ExternalLink, Calendar } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CareerHubTab from '../../components/CareerHubTab';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function VisitorDashboard() {
  const [activeTab, setActiveTab] = useState('demos');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadData = useCallback(async () => {
    try {
      const res = await api.get('/user/workspace');
      setData(res.data);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load visitor hub.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRegisterDemo = async (classId) => {
    try {
      const res = await api.post(`/user/demo-classes/${classId}/register`);
      addToast(res.data.message, 'success');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Demo registration failed.', 'error');
    }
  };

  const unreadCount = (data?.notifications || []).filter((n) => !n.readBy?.includes(data?.user?._id)).length;

  const navItems = [
    { id: 'demos', label: 'Free Demo Zoom Classes', icon: Video },
    { id: 'careers', label: 'Jobs & Resume Check', icon: FileCheck2 },
    { id: 'notifications', label: 'Announcements', icon: Bell, badge: unreadCount },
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
      title="Visitor Career & Demo Hub"
      roleLabel="Visitor / Job Seeker"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadCount={unreadCount}
    >
      {activeTab === 'demos' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Free Demo Zoom Classes &amp; Upcoming Live Schedule
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {(data?.liveClasses || []).map((lc) => (
              <div key={lc._id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      lc.isFreeDemo ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {lc.isFreeDemo ? 'FREE DEMO (ZOOM)' : 'PAID COHORT (ZOOM)'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" /> {new Date(lc.scheduledAt).toLocaleString()}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900">{lc.title}</h3>
                <p className="text-xs text-slate-600">{lc.description}</p>

                {lc.isFreeDemo ? (
                  lc.zoomLocked ? (
                    <button
                      onClick={() => handleRegisterDemo(lc._id)}
                      className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold"
                    >
                      Register Free &amp; Unlock Zoom Link
                    </button>
                  ) : (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1.5 text-xs">
                      <div className="font-bold text-emerald-900">Zoom Link Unlocked!</div>
                      {lc.meetingId && (
                        <div className="text-emerald-800">
                          Meeting ID: {lc.meetingId} {lc.passcode ? `• Passcode: ${lc.passcode}` : ''}
                        </div>
                      )}
                      {lc.meetingLink && (
                        <a
                          href={lc.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                        >
                          Join Zoom Session <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center gap-2 text-xs text-amber-900">
                    <Lock className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>Paid Cohort Zoom link is locked. Register as a Student &amp; enroll to unlock.</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'careers' && <CareerHubTab />}

      {activeTab === 'notifications' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Announcements</h2>
          {(data?.notifications || []).map((n) => (
            <div key={n._id} className="rounded-xl border border-slate-200 p-4">
              <div className="font-semibold text-sm text-slate-900">{n.title}</div>
              <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
