// ============================================================
// AuthLayout — wraps Login / Register pages
// ============================================================
import { useState } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../features/auth/hooks/useAuth';
import LoginPage from '../features/auth/ui/LoginPage';
import RegisterPage from '../features/auth/ui/RegisterPage';

export default function AuthLayout() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const { isLoggedIn, isAuthenticated, sessionRestored } = useAuth();

  // Wait for session restore before deciding
  if (!sessionRestored) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Already logged in → go straight to terminal
  if (isLoggedIn && isAuthenticated) return <Navigate to="/terminal" replace />;

  return (
    <div className="min-h-screen bg-[#0a0b0d] flex">
      {/* Left — Branding panel */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 bg-gradient-to-br from-[#0d1117] to-[#0a0b0d] border-r border-slate-800">
        <div>
          <div className="text-blue-400 font-bold text-xl tracking-tight">⚡ CMT</div>
          <div className="text-slate-600 text-sm mt-1">Crypto · Stock · Market Terminal</div>
        </div>
        <div>
          <h1 className="text-5xl font-bold text-white leading-tight mb-4">
            Paper-trade<br />
            <span className="text-blue-400">like a pro.</span>
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed max-w-md">
            Real-time crypto market data, portfolio tracking, and order management — 
            all in a Bloomberg-style terminal. Zero risk, infinite learning.
          </p>
          <div className="mt-10 flex flex-col gap-4">
            {[
              { icon: '📡', title: 'Live market data', desc: 'CoinGecko + Binance WebSocket feeds' },
              { icon: '💼', title: 'Portfolio tracking', desc: 'Real-time P&L on all positions' },
              { icon: '🧪', title: 'Paper trading', desc: '$100,000 virtual funds to practice' },
            ].map(f => (
              <div key={f.title} className="flex items-start gap-4">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <div className="text-white font-semibold text-sm">{f.title}</div>
                  <div className="text-slate-500 text-xs">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="text-slate-700 text-xs">
          Market data provided by CoinGecko &amp; Binance. For educational use only.
        </div>
      </div>

      {/* Right — Auth form */}
      <div className="flex-1 lg:max-w-md flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 text-center">
            <div className="text-blue-400 font-bold text-2xl">⚡ CMT</div>
          </div>

          {mode === 'login' ? (
            <LoginPage onSwitchToRegister={() => setMode('register')} />
          ) : (
            <RegisterPage onSwitchToLogin={() => setMode('login')} />
          )}
        </div>
      </div>
    </div>
  );
}
