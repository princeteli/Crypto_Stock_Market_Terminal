// ============================================================
// LAYER 4 — UI: RegisterForm component
// ============================================================
import { useState } from 'react';

export default function RegisterForm({ onSubmit, loading, error }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [localErr, setLocalErr] = useState('');

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setLocalErr('');
    if (form.password !== form.confirm) {
      setLocalErr('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setLocalErr('Password must be at least 6 characters.');
      return;
    }
    onSubmit({ name: form.name, email: form.email, password: form.password });
  };

  const displayErr = localErr || error;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {displayErr && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 text-sm px-4 py-3 rounded-lg">
          {displayErr}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Full Name</label>
        <input
          name="name" required value={form.name} onChange={change}
          placeholder="Satoshi Nakamoto"
          className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Email</label>
        <input
          name="email" type="email" required value={form.email} onChange={change}
          placeholder="trader@example.com"
          className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Password</label>
          <input
            name="password" type="password" required value={form.password} onChange={change}
            placeholder="••••••••"
            className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Confirm</label>
          <input
            name="confirm" type="password" required value={form.confirm} onChange={change}
            placeholder="••••••••"
            className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
          />
        </div>
      </div>
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-4 py-2">
        <p className="text-xs text-blue-400">🎁 Starting balance: <strong>$100,000</strong> paper-trading funds</p>
      </div>
      <button
        type="submit" disabled={loading}
        className="mt-1 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors text-sm tracking-wide"
      >
        {loading ? 'Creating account…' : 'Create Account'}
      </button>
    </form>
  );
}
