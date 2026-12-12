import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, Briefcase, Users, Compass, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const studentSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
  educationLevel: z.string().optional(),
  careerGoal: z.string().optional(),
});

const clientSchema = z.object({
  name: z.string().min(2, 'Contact name is required'),
  companyName: z.string().min(2, 'Company name is required'),
  email: z.string().email('Valid business email required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
  industry: z.string().optional(),
  website: z.string().optional(),
});

const employeeSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  experienceYears: z.string().optional(),
  skills: z.string().optional(),
});

const visitorSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
});

const REG_TABS = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'client', label: 'Client', icon: Briefcase },
  { id: 'employee', label: 'Employee', icon: Users },
  { id: 'visitor', label: 'Visitor / Job Seeker', icon: Compass },
];

export default function RegisterPage() {
  const [accountKind, setAccountKind] = useState('student');
  const { registerStudent, registerClient, registerEmployee, registerVisitor } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const schemaMap = {
    student: studentSchema,
    client: clientSchema,
    employee: employeeSchema,
    visitor: visitorSchema,
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schemaMap[accountKind]),
  });

  const switchKind = (kind) => {
    setAccountKind(kind);
    reset();
  };

  const onSubmit = async (values) => {
    try {
      let data;
      if (accountKind === 'student') data = await registerStudent(values);
      else if (accountKind === 'client') data = await registerClient(values);
      else if (accountKind === 'employee') data = await registerEmployee(values);
      else data = await registerVisitor(values);

      addToast(data.message || 'Account registered successfully!', 'success');
      navigate(data.redirectPath || '/', { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed.', 'error');
    }
  };

  return (
    <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full rounded-3xl bg-white border border-slate-200 shadow-xl p-6 sm:p-9 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Register Your HelperImmerse Account
          </h1>
          <p className="text-sm text-slate-500">
            Choose Student, Client, Employee, or Visitor / Job Seeker. Admin accounts cannot be registered publicly.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {REG_TABS.map((t) => {
            const Icon = t.icon;
            const active = accountKind === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => switchKind(t.id)}
                className={`flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-xl border text-xs font-semibold transition ${
                  active
                    ? 'bg-brand-50 border-brand-600 text-brand-800'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              {...register('name')}
              placeholder="Your Full Name"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
          </div>

          {accountKind === 'client' && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
              <input
                type="text"
                {...register('companyName')}
                placeholder="Acme Technologies Pvt Ltd"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              {errors.companyName && <p className="text-xs text-rose-600 mt-1">{errors.companyName.message}</p>}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
            <input
              type="email"
              {...register('email')}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
            <input
              type="text"
              {...register('phone')}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          {accountKind === 'student' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Education / Qualification</label>
                <input
                  type="text"
                  {...register('educationLevel')}
                  placeholder="B.Tech / MCA / Working Pro"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Career Goal</label>
                <input
                  type="text"
                  {...register('careerGoal')}
                  placeholder="ServiceNow / MERN Engineer"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          {accountKind === 'client' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Industry</label>
                <input
                  type="text"
                  {...register('industry')}
                  placeholder="FinTech / SaaS / Healthcare"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Website</label>
                <input
                  type="text"
                  {...register('website')}
                  placeholder="https://company.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          {accountKind === 'employee' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                <select
                  {...register('department')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option>Engineering</option>
                  <option>ServiceNow Practice</option>
                  <option>Education &amp; Training</option>
                  <option>Client Delivery</option>
                  <option>Technical Support</option>
                  <option>Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Designation</label>
                <input
                  type="text"
                  {...register('designation')}
                  placeholder="Software Engineer / Trainer"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Experience</label>
                <select
                  {...register('experienceYears')}
                  defaultValue="0-1 Years"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="0-1 Years">0-1 Years (Fresher)</option>
                  <option value="1-2 Years">1-2 Years</option>
                  <option value="2-4 Years">2-4 Years</option>
                  <option value="4-7 Years">4-7 Years</option>
                  <option value="7+ Years">7+ Years (Senior)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Skills (comma-separated)</label>
                <input
                  type="text"
                  {...register('skills')}
                  placeholder="ServiceNow, React, Node.js"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password (min 8 characters)</label>
            <input
              type="password"
              {...register('password')}
              placeholder="Create a strong password"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <div className="sm:col-span-2 pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {isSubmitting ? 'Creating Account...' : `Register as ${REG_TABS.find((t) => t.id === accountKind)?.label}`}
            </button>
          </div>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
