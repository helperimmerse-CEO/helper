import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, Briefcase, Users, ShieldCheck, Eye, EyeOff, LogIn, Lock, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const loginSchema = z.object({
  accountType: z.enum(['student', 'client', 'employee', 'visitor', 'admin'], {
    required_error: 'Please select your account type',
  }),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

const ACCOUNT_TYPES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'client', label: 'Client', icon: Briefcase },
  { id: 'employee', label: 'Employee', icon: Users },
  { id: 'visitor', label: 'Visitor', icon: Compass },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      accountType: 'student',
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const selectedType = watch('accountType');

  const onSubmit = async (values) => {
    try {
      const data = await login(values);
      addToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate(data.redirectPath || '/', { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Authentication failed. Check your role and credentials.', 'error');
    }
  };

  return (
    <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full rounded-3xl bg-white border border-slate-200 shadow-xl p-6 sm:p-9 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto h-11 w-11 rounded-2xl bg-brand-700 text-white flex items-center justify-center shadow-sm">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            HelperImmerse Unified Login
          </h1>
          <p className="text-sm text-slate-500">
            Select your account type and sign in. All credentials are verified directly against MongoDB.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
              Account Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {ACCOUNT_TYPES.map((type) => {
                const Icon = type.icon;
                const active = selectedType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setValue('accountType', type.id, { shouldValidate: true })}
                    className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                      active
                        ? 'bg-brand-50 border-brand-600 text-brand-800 ring-2 ring-brand-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-brand-700' : 'text-slate-500'}`} />
                    <span className="text-xs font-bold">{type.label}</span>
                  </button>
                );
              })}
            </div>
            {errors.accountType && <p className="text-xs text-rose-600 mt-1">{errors.accountType.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              {...register('email')}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="Enter your password"
                className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="font-semibold text-brand-700 hover:text-brand-800">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {isSubmitting ? 'Signing In...' : 'Login to Dashboard'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center space-y-1 text-xs text-slate-500">
          <p>
            Need an account?{' '}
            <Link to="/register" className="font-semibold text-brand-700 hover:underline">
              Register as Student, Client, Employee, or Visitor
            </Link>
          </p>
          <p>Admin accounts can never register publicly and are verified directly against MongoDB.</p>
        </div>
      </div>
    </div>
  );
}
