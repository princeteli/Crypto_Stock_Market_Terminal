// ============================================================
// MainLayout — renders the responsive crypto trading terminal
// ============================================================
import { Navigate } from 'react-router';
import { useAuth } from '../features/auth/hooks/useAuth';
import TerminalPage from '../features/terminal/ui/TerminalPage';

export default function MainLayout() {
  const { isLoggedIn, isAuthenticated, sessionRestored } = useAuth();

  if (!sessionRestored) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn || !isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <TerminalPage />;
}
