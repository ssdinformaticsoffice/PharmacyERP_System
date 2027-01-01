import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PharmaLogo } from './Icons';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@pharmasmart.io');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Frontend demo login (replace with backend API call later)
    onLogin({
      name: 'Dr. Aarav Mehta',
      email: trimmedEmail,
      role: 'Super Admin',
    });
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <PharmaLogo className="w-11 h-11 mb-3 shadow-xs" />
          <h1 className="text-2xl font-bold text-slate-900">PharmaSmart</h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mt-1">
            Super Admin Portal
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Sign in to manage tenants, plans, users, and billing.
          </p>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pharmasmart.io"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              required
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            Sign In
          </button>
        </form>

        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Demo Login:</span> Any
          valid email and password works in frontend demo mode.
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            className="font-semibold text-teal-600 hover:text-teal-700"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
