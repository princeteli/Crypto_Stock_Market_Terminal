// ============================================================
// LAYER 4 — UI: LoginForm component
// ============================================================
import { useState } from 'react';

export default function LoginForm({ onSubmit, loading, error }) {
  const [form, setForm] = useState({ email: '', password: '' });

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Email</label>
        <input
          name="email" type="email" required value={form.email} onChange={change}
          placeholder="trader@example.com"
          className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Password</label>
        <input
          name="password" type="password" required value={form.password} onChange={change}
          placeholder="••••••••"
          className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
        />
      </div>
      <button
        type="submit" disabled={loading}
        className="mt-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors text-sm tracking-wide"
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
}
