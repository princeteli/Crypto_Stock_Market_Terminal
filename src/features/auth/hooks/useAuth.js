// ============================================================
// LAYER 3 — HOOKS: useAuth
// All auth business logic lives here — components just call these.
// ============================================================
import { useCallback } from 'react';
import { useAuthContext } from '../state/authContext';
import { AUTH_ACTIONS } from '../state/authReducer';
import { authService } from '../api/authService';

export function useAuth() {
  const { state, dispatch } = useAuthContext();

  const login = useCallback(async (credentials) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });
    try {
      const result = await authService.login(credentials);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: result });
      return result;
    } catch (err) {
      dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: err.message });
      throw err;
    }
  }, [dispatch]);

  const register = useCallback(async (data) => {
    dispatch({ type: AUTH_ACTIONS.REGISTER_START });
    try {
      const result = await authService.register(data);
      dispatch({ type: AUTH_ACTIONS.REGISTER_SUCCESS, payload: result });
      return result;
    } catch (err) {
      dispatch({ type: AUTH_ACTIONS.REGISTER_FAILURE, payload: err.message });
      throw err;
    }
  }, [dispatch]);

  const logout = useCallback(async () => {
    await authService.logout();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  }, [dispatch]);

  const updateBalance = useCallback(async (newBalance) => {
    if (!state.user) return;
    await authService.updateBalance(state.user.id, newBalance);
    dispatch({ type: AUTH_ACTIONS.UPDATE_BALANCE, payload: newBalance });
  }, [dispatch, state.user]);

  return {
    // State slices
    user:            state.user,
    token:           state.token,
    isAuthenticated: state.isAuthenticated,
    isLoggedIn:      state.isLoggedIn,
    loading:         state.loading,
    error:           state.error,
    sessionRestored: state.sessionRestored,
    // Actions
    login,
    register,
    logout,
    clearError,
    updateBalance,
  };
}
