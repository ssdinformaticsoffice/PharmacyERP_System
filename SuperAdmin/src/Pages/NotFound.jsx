import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function NotFound() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-xs">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 font-extrabold text-xl mb-4">
          404
        </div>
        <h2 className="text-xl font-bold text-slate-900">Page Not Found</h2>
        <p className="text-sm text-slate-500 mt-2">
          The route{' '}
          <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs">
            {pathname}
          </code>{' '}
          does not exist in PharmaSmart Super Admin.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('/tenants')}
            className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
          >
            View Tenants
          </button>
        </div>
      </div>
    </div>
  );
}
