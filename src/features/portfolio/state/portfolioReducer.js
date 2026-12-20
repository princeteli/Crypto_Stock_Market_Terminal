// ============================================================
// LAYER 2 — STATE: portfolio reducer
// ============================================================

export const PORTFOLIO_ACTIONS = {
  LOAD_START:   'LOAD_START',
  LOAD_SUCCESS: 'LOAD_SUCCESS',
  LOAD_FAILURE: 'LOAD_FAILURE',
  SET_VIEW:     'SET_VIEW',
};

export const portfolioInitialState = {
  holdings:   [],       // EnrichedHolding[]
  summary:    null,     // { totalInvested, totalValue, totalPnl, totalPnlPct, cashBalance, netWorth }
  allocation: [],       // [{ coinId, symbol, name, value, pct }]
  loading:    false,
  error:      null,
  view:       'table',  // 'table' | 'cards'
};

export function portfolioReducer(state, action) {
  switch (action.type) {
    case PORTFOLIO_ACTIONS.LOAD_START:
      return { ...state, loading: true, error: null };

    case PORTFOLIO_ACTIONS.LOAD_SUCCESS:
      return {
        ...state,
        loading:    false,
        holdings:   action.payload.holdings,
        summary:    action.payload.summary,
        allocation: action.payload.allocation,
      };

    case PORTFOLIO_ACTIONS.LOAD_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case PORTFOLIO_ACTIONS.SET_VIEW:
      return { ...state, view: action.payload };

    default:
      return state;
  }
}
