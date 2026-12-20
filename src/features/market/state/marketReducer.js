// ============================================================
// LAYER 2 — STATE: market reducer
// ============================================================

export const MARKET_ACTIONS = {
  FETCH_COINS_START:   'FETCH_COINS_START',
  FETCH_COINS_SUCCESS: 'FETCH_COINS_SUCCESS',
  FETCH_COINS_FAILURE: 'FETCH_COINS_FAILURE',
  SELECT_COIN:         'SELECT_COIN',
  FETCH_CHART_START:   'FETCH_CHART_START',
  FETCH_CHART_SUCCESS: 'FETCH_CHART_SUCCESS',
  FETCH_CHART_FAILURE: 'FETCH_CHART_FAILURE',
  FETCH_GLOBAL_SUCCESS:'FETCH_GLOBAL_SUCCESS',
  SET_SEARCH_RESULTS:  'SET_SEARCH_RESULTS',
  CLEAR_SEARCH:        'CLEAR_SEARCH',
  SET_CURRENCY:        'SET_CURRENCY',
  SET_FILTER:          'SET_FILTER',
  SET_SORT:            'SET_SORT',
};

export const marketInitialState = {
  coins:          [],
  selectedCoin:   null,
  chartData:      null,
  chartInterval:  '7',           // days
  globalStats:    null,
  searchResults:  [],
  searchQuery:    '',
  currency:       'usd',
  filter:         'all',         // 'all' | 'gainers' | 'losers'
  sortBy:         'market_cap',
  sortDir:        'desc',
  loadingCoins:   false,
  loadingChart:   false,
  error:          null,
};

export function marketReducer(state, action) {
  switch (action.type) {
    case MARKET_ACTIONS.FETCH_COINS_START:
      return { ...state, loadingCoins: true, error: null };

    case MARKET_ACTIONS.FETCH_COINS_SUCCESS:
      return { ...state, loadingCoins: false, coins: action.payload };

    case MARKET_ACTIONS.FETCH_COINS_FAILURE:
      return { ...state, loadingCoins: false, error: action.payload };

    case MARKET_ACTIONS.SELECT_COIN:
      return { ...state, selectedCoin: action.payload, chartData: null };

    case MARKET_ACTIONS.FETCH_CHART_START:
      return { ...state, loadingChart: true };

    case MARKET_ACTIONS.FETCH_CHART_SUCCESS:
      return { ...state, loadingChart: false, chartData: action.payload };

    case MARKET_ACTIONS.FETCH_CHART_FAILURE:
      return { ...state, loadingChart: false, error: action.payload };

    case MARKET_ACTIONS.FETCH_GLOBAL_SUCCESS:
      return { ...state, globalStats: action.payload };

    case MARKET_ACTIONS.SET_SEARCH_RESULTS:
      return { ...state, searchResults: action.payload.results, searchQuery: action.payload.query };

    case MARKET_ACTIONS.CLEAR_SEARCH:
      return { ...state, searchResults: [], searchQuery: '' };

    case MARKET_ACTIONS.SET_CURRENCY:
      return { ...state, currency: action.payload };

    case MARKET_ACTIONS.SET_FILTER:
      return { ...state, filter: action.payload };

    case MARKET_ACTIONS.SET_SORT:
      return { ...state, sortBy: action.payload.by, sortDir: action.payload.dir };

    default:
      return state;
  }
}
