// ============================================================
// LAYER 3 — HOOKS: useBook
// Orchestrates level 2 book depth, precision grouping, live tape
// ============================================================
import { useCallback, useEffect } from 'react';
import { useBookContext } from '../state/bookContext';
import { BOOK_ACTIONS } from '../state/bookReducer';
import { bookService } from '../api/bookService';
import { useOrder } from '../../order/hooks/useOrder';

export function useBook(currentPrice, selectedCoin) {
  const { state, dispatch } = useBookContext();
  const { placeOrder } = useOrder();

  // Sync with live price if available
  useEffect(() => {
    if (currentPrice && Math.abs(currentPrice - state.midPrice) > 0.05) {
      dispatch({ type: BOOK_ACTIONS.SET_BASE_PRICE, payload: currentPrice });
    }
  }, [currentPrice, state.midPrice, dispatch]);

  // Recalculate order book when precision or midPrice changes
  useEffect(() => {
    const updated = bookService.generateBookForPrecision(state.midPrice, state.precision);
    dispatch({ type: BOOK_ACTIONS.SET_BOOK_DATA, payload: updated });
  }, [state.midPrice, state.precision, dispatch]);

  // Real-time market tape trade feed simulation
  useEffect(() => {
    const timer = setInterval(() => {
      const newTrade = bookService.createRandomTrade(state.midPrice);
      dispatch({ type: BOOK_ACTIONS.ADD_TRADE_ENTRY, payload: newTrade });
    }, 2800);

    return () => clearInterval(timer);
  }, [state.midPrice, dispatch]);

  // Actions
  const setPrecision = useCallback((prec) => {
    dispatch({ type: BOOK_ACTIONS.SET_PRECISION, payload: prec });
  }, [dispatch]);

  const setViewMode = useCallback((mode) => {
    dispatch({ type: BOOK_ACTIONS.SET_VIEW_MODE, payload: mode });
  }, [dispatch]);

  const selectRow = useCallback((row) => {
    dispatch({ type: BOOK_ACTIONS.SET_SELECTED_ROW, payload: row });
  }, [dispatch]);

  // Instant tactical market buy/sell execution
  const instantOrder = useCallback(async (side, amount = 0.5) => {
    const price = state.midPrice;
    const coin = selectedCoin || {
      coinId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
    };
    return placeOrder(
      {
        coinId: coin.coinId || 'bitcoin',
        symbol: coin.pair || `${coin.symbol || 'BTC'}/USDT`,
        name: coin.name || 'Bitcoin',
        type: side.toLowerCase() === 'buy' ? 'buy' : 'sell',
        orderType: 'market',
        quantity: amount,
        price,
      },
      price
    );
  }, [state.midPrice, selectedCoin, placeOrder]);

  return {
    symbol:       selectedCoin?.pair || `${selectedCoin?.symbol || 'BTC'}/USDT`,
    precision:    state.precision,
    viewMode:     state.viewMode,
    midPrice:     state.midPrice,
    indexPrice:   state.indexPrice,
    spread24h:    state.spread24h,
    spreadAmount: state.spreadAmount,
    spreadPct:    state.spreadPct,
    asks:         state.asks,
    bids:         state.bids,
    trades:       state.trades,
    selectedRow:  state.selectedRow,
    // Actions
    setPrecision,
    setViewMode,
    selectRow,
    instantOrder,
  };
}
