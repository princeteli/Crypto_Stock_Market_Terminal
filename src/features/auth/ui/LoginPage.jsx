// ============================================================
// LAYER 4 — UI: LoginPage
// ============================================================
import { useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import LoginForm from './components/LoginForm';

export default function LoginPage({ onSwitchToRegister }) {
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (credentials) => {
    clearError();
    try {
      await login(credentials);
      navigate('/terminal');
    } catch { /* error shown via context */ }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back</h2>
        <p className="text-slate-400 text-sm mt-1">Sign in to your trading terminal</p>
      </div>
      <LoginForm onSubmit={handleLogin} loading={loading} error={error} />
      <p className="text-center text-slate-500 text-sm">
        No account?{' '}
        <button onClick={onSwitchToRegister} className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
          Create one free
        </button>
      </p>
    </div>
  );
}
