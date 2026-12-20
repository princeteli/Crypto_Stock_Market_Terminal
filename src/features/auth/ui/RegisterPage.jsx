// ============================================================
// LAYER 4 — UI: RegisterPage
// ============================================================
import { useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import RegisterForm from './components/RegisterForm';

export default function RegisterPage({ onSwitchToLogin }) {
  const { register, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (data) => {
    clearError();
    try {
      await register(data);
      navigate('/terminal');
    } catch { /* error shown via context */ }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Create account</h2>
        <p className="text-slate-400 text-sm mt-1">Start paper trading with $100k in virtual funds</p>
      </div>
      <RegisterForm onSubmit={handleRegister} loading={loading} error={error} />
      <p className="text-center text-slate-500 text-sm">
        Already have an account?{' '}
        <button onClick={onSwitchToLogin} className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
          Sign in
        </button>
      </p>
    </div>
  );
}
