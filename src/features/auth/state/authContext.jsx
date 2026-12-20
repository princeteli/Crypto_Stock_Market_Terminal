// ============================================================
// LAYER 2 — STATE: AuthContext
// ============================================================
import { createContext, useContext, useReducer, useEffect } from 'react';
import { authReducer, authInitialState, AUTH_ACTIONS } from './authReducer';
import { authService } from '../api/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, authInitialState);

  // Restore session on mount
  useEffect(() => {
    authService.restoreSession().then(session => {
      dispatch({ type: AUTH_ACTIONS.RESTORE_SESSION, payload: session });
    });
  }, []);

  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>');
  return ctx;
}
