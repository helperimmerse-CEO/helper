import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      return addToast('Password must be at least 8 characters.', 'error');
    }
    if (password !== confirm) {
      return addToast('Passwords do not match.', 'error');
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      addToast(data.message, 'success');
      navigate('/login');
    } catch (err) {
      addToast(err.response?.data?.message || 'Reset failed or token expired.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 shadow-lg p-8 space-y-5">
        <div className="h-11 w-11 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Set New Password</h1>

        {!token ? (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
            Missing reset token. Please use the link from your password reset email or{' '}
            <Link to="/forgot-password" className="underline font-semibold">
              request a new one
            </Link>
            .
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (min 8 characters)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm new password"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm"
            >
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
