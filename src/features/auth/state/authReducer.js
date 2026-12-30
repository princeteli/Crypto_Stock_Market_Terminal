// ============================================================
// LAYER 2 — STATE: auth reducer
// ============================================================

export const AUTH_ACTIONS = {
  LOGIN_START:    'LOGIN_START',
  LOGIN_SUCCESS:  'LOGIN_SUCCESS',
  LOGIN_FAILURE:  'LOGIN_FAILURE',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS:'REGISTER_SUCCESS',
  REGISTER_FAILURE:'REGISTER_FAILURE',
  LOGOUT:         'LOGOUT',
  RESTORE_SESSION:'RESTORE_SESSION',
  CLEAR_ERROR:    'CLEAR_ERROR',
  UPDATE_BALANCE: 'UPDATE_BALANCE',
};

export const authInitialState = {
  user:            null,   // { id, name, email, balance, createdAt }
  token:           null,
  isAuthenticated: false,
  isLoggedIn:      false,
  loading:         false,
  error:           null,
  sessionRestored: false,  // true once restoreSession() has resolved
};

export function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
    case AUTH_ACTIONS.REGISTER_START:
      return { ...state, loading: true, error: null };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:
      return {
        ...state,
        loading:         false,
        isAuthenticated: true,
        isLoggedIn:      true,
        user:            action.payload.user,
        token:           action.payload.token,
        error:           null,
        sessionRestored: true,
      };

    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case AUTH_ACTIONS.LOGOUT:
      return { ...authInitialState, sessionRestored: true };

    case AUTH_ACTIONS.RESTORE_SESSION:
      return action.payload
        ? {
            ...state,
            isAuthenticated: true,
            isLoggedIn:      true,
            user:            action.payload.user,
            token:           action.payload.token,
            sessionRestored: true,
          }
        : { ...state, isAuthenticated: false, isLoggedIn: false, sessionRestored: true };

    case AUTH_ACTIONS.UPDATE_BALANCE:
      return {
        ...state,
        user: state.user ? { ...state.user, balance: action.payload } : state.user,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}
