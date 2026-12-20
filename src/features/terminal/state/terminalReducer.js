// ============================================================
// LAYER 2 — STATE: terminal reducer
// ============================================================
import { DEFAULT_TERMINAL_DATA } from '../api/terminalService';

export const TERMINAL_ACTIONS = {
  SET_ACTIVE_PANEL:   'SET_ACTIVE_PANEL',
  SET_SELECTED_COIN:  'SET_SELECTED_COIN',
  SET_WATCHLIST:      'SET_WATCHLIST',
  ADD_TO_WATCHLIST:   'ADD_TO_WATCHLIST',
  REMOVE_WATCHLIST:   'REMOVE_WATCHLIST',
  TICK:               'TICK',           // live price update
  SET_INTERVAL:       'SET_INTERVAL',   // chart interval
  TOGGLE_SIDEBAR:     'TOGGLE_SIDEBAR',
  SET_THEME:          'SET_THEME',
};

export const terminalInitialState = {
  activePanel:    'terminal',    // 'terminal' | 'markets' | 'book' | 'portfolio' | 'orders'
  selectedCoin: {
    coinId: 'bitcoin',
    symbol: 'BTC',
    pair:   'BTC/USDT',
    name:   'Bitcoin',
  },
  watchlist:   [],             // [{ symbol, coinId, name }]
  livePrices:  {
    BTC: {
      price:  DEFAULT_TERMINAL_DATA.price,
      change: DEFAULT_TERMINAL_DATA.change,
      high:   DEFAULT_TERMINAL_DATA.high24h,
      low:    DEFAULT_TERMINAL_DATA.low24h,
      volume: 2410000000,
    },
  },
  chartInterval: '15m',
  sidebarOpen: true,
  theme:       'dark',
};

export function terminalReducer(state, action) {
  switch (action.type) {
    case TERMINAL_ACTIONS.SET_ACTIVE_PANEL:
      return { ...state, activePanel: action.payload };

    case TERMINAL_ACTIONS.SET_SELECTED_COIN:
      return { ...state, selectedCoin: action.payload };

    case TERMINAL_ACTIONS.SET_WATCHLIST:
      return { ...state, watchlist: action.payload };

    case TERMINAL_ACTIONS.ADD_TO_WATCHLIST: {
      const exists = state.watchlist.find(w => w.coinId === action.payload.coinId);
      if (exists) return state;
      return { ...state, watchlist: [...state.watchlist, action.payload] };
    }

    case TERMINAL_ACTIONS.REMOVE_WATCHLIST:
      return {
        ...state,
        watchlist: state.watchlist.filter(w => w.coinId !== action.payload),
      };

    case TERMINAL_ACTIONS.TICK:
      return {
        ...state,
        livePrices: {
          ...state.livePrices,
          [action.payload.symbol]: {
            ...state.livePrices[action.payload.symbol],
            ...action.payload,
          },
        },
      };

    case TERMINAL_ACTIONS.SET_INTERVAL:
      return { ...state, chartInterval: action.payload };

    case TERMINAL_ACTIONS.TOGGLE_SIDEBAR:
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case TERMINAL_ACTIONS.SET_THEME:
      return { ...state, theme: action.payload };

    default:
      return state;
  }
}
