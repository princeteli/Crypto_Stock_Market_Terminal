// ============================================================
// LAYER 2 — STATE: book reducer
// ============================================================
import { DEFAULT_BOOK_DATA } from '../api/bookService';

export const BOOK_ACTIONS = {
  SET_PRECISION:    'SET_PRECISION',
  SET_VIEW_MODE:    'SET_VIEW_MODE', // 'both' | 'bids' | 'asks'
  SET_BASE_PRICE:   'SET_BASE_PRICE',
  SET_BOOK_DATA:    'SET_BOOK_DATA',
  ADD_TRADE_ENTRY:  'ADD_TRADE_ENTRY',
  SET_SELECTED_ROW: 'SET_SELECTED_ROW',
};

export const bookInitialState = {
  symbol:       DEFAULT_BOOK_DATA.symbol,
  precision:    '0.1',           // '0.1' | '0.5' | '1.0' | '5.0'
  viewMode:     'both',          // 'both' | 'bids' | 'asks'
  midPrice:     DEFAULT_BOOK_DATA.markPrice,
  indexPrice:   DEFAULT_BOOK_DATA.indexPrice,
  spread24h:    DEFAULT_BOOK_DATA.spread24h,
  spreadAmount: DEFAULT_BOOK_DATA.spreadAmount,
  spreadPct:    DEFAULT_BOOK_DATA.spreadPct,
  asks:         DEFAULT_BOOK_DATA.asks,
  bids:         DEFAULT_BOOK_DATA.bids,
  trades:       DEFAULT_BOOK_DATA.initialTape,
  selectedRow:  null,
};

export function bookReducer(state, action) {
  switch (action.type) {
    case BOOK_ACTIONS.SET_PRECISION:
      return { ...state, precision: action.payload };

    case BOOK_ACTIONS.SET_VIEW_MODE:
      return { ...state, viewMode: action.payload };

    case BOOK_ACTIONS.SET_BASE_PRICE:
      return {
        ...state,
        midPrice: action.payload,
        indexPrice: parseFloat((action.payload - 2.40).toFixed(2)),
      };

    case BOOK_ACTIONS.SET_BOOK_DATA:
      return {
        ...state,
        asks: action.payload.asks,
        bids: action.payload.bids,
      };

    case BOOK_ACTIONS.ADD_TRADE_ENTRY: {
      const nextTrades = [action.payload, ...state.trades];
      if (nextTrades.length > 25) nextTrades.pop();
      return { ...state, trades: nextTrades };
    }

    case BOOK_ACTIONS.SET_SELECTED_ROW:
      return { ...state, selectedRow: action.payload };

    default:
      return state;
  }
}
