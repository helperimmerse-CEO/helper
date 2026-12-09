import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      addToast(data.message, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to process request.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 shadow-lg p-8 space-y-5">
        <div className="h-11 w-11 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
          <Mail className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Forgot Password</h1>
        <p className="text-sm text-slate-600">
          Enter your registered email address and we will send a secure password reset link (valid for 30 minutes).
        </p>

        {submitted ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
            If an active account exists for <strong>{email}</strong>, password reset instructions have been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
        </Link>
      </div>
    </div>
  );
}
