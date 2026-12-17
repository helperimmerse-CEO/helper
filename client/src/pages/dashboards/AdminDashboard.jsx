import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Briefcase,
  UserCog,
  BookOpen,
  Video,
  CreditCard,
  FileSpreadsheet,
  Inbox,
  Layers,
  Bell,
  Settings,
  Code2,
  Newspaper,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminUsersPanel from './admin/AdminUsersPanel';
import AdminAcademyPanel from './admin/AdminAcademyPanel';
import AdminOperationsPanel from './admin/AdminOperationsPanel';
import AdminBlogPanel from './admin/AdminBlogPanel';

const PIE_COLORS = ['#1d4ed8', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadOverview = useCallback(async () => {
    try {
      const res = await api.get('/admin/overview');
      setOverview(res.data);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load admin overview.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const metrics = overview?.metrics || {};
  const analytics = overview?.analytics || {};

  const navItems = [
    { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'students', label: 'Students & Enrollments', icon: GraduationCap },
    { id: 'clients', label: 'Clients & Projects', icon: Briefcase },
    { id: 'employees', label: 'Employees & Tasks', icon: UserCog },
    { id: 'courses', label: 'Course Management', icon: BookOpen },
    { id: 'live', label: 'Live Classes', icon: Video },
    { id: 'payments', label: 'Payments', icon: CreditCard, badge: metrics.pendingPayments || 0 },
    { id: 'jobs', label: 'Jobs & Applications', icon: FileSpreadsheet },
    { id: 'enquiries', label: 'Enquiries & Support', icon: Inbox, badge: metrics.newEnquiries || 0 },
    { id: 'services', label: 'Website Services', icon: Code2 },
    { id: 'portfolio', label: 'Portfolio Projects', icon: Layers },
    { id: 'blogs', label: 'Blog & SEO Publishing', icon: Newspaper },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Website Settings', icon: Settings },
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
      title="HelperImmerse Admin Control Center"
      roleLabel="Administration"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadCount={metrics.pendingPayments || 0}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Students', value: metrics.totalStudents ?? 0 },
              { label: 'Total Clients', value: metrics.totalClients ?? 0 },
              { label: 'Total Employees', value: metrics.totalEmployees ?? 0 },
              { label: 'Total Courses', value: metrics.totalCourses ?? 0 },
              { label: 'Total Enrollments', value: metrics.totalEnrollments ?? 0 },
              { label: 'Approved Payments', value: metrics.approvedPayments ?? 0 },
              { label: 'Pending Payments', value: metrics.pendingPayments ?? 0 },
              { label: 'Job Applications', value: metrics.jobApplications ?? 0 },
              { label: 'New Enquiries', value: metrics.newEnquiries ?? 0 },
              { label: 'Open Support Tickets', value: metrics.pendingSupportRequests ?? 0 },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">{kpi.value}</div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                Monthly Purchase Requests &amp; Approvals
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={
                      analytics.chartTrend?.length
                        ? analytics.chartTrend
                        : [
                            {
                              label: 'Current',
                              approvedCount: metrics.approvedPayments || 0,
                              requests: metrics.pendingPayments || 0,
                            },
                          ]
                    }
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="requests" name="Purchase Requests" fill="#93c5fd" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="approvedCount" name="Approved Access" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">New Enquiries Breakdown</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.enquiryBreakdown || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={88}
                      label
                    >
                      {(analytics.enquiryBreakdown || []).map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {['users', 'students', 'clients', 'employees'].includes(activeTab) && (
        <AdminUsersPanel subSection={activeTab} onRefreshOverview={loadOverview} />
      )}

      {['courses', 'live', 'payments'].includes(activeTab) && (
        <AdminAcademyPanel subSection={activeTab} onRefreshOverview={loadOverview} />
      )}

      {['jobs', 'enquiries', 'services', 'portfolio', 'notifications', 'settings'].includes(activeTab) && (
        <AdminOperationsPanel subSection={activeTab} onRefreshOverview={loadOverview} />
      )}

      {activeTab === 'blogs' && <AdminBlogPanel />}
    </DashboardLayout>
  );
}
