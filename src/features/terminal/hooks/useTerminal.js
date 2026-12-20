// ============================================================
// LAYER 3 — HOOKS: useTerminal
// Orchestrates live data, watchlist & panel navigation.
// ============================================================
import { useCallback, useEffect, useRef } from 'react';
import { useTerminalContext } from '../state/terminalContext';
import { TERMINAL_ACTIONS } from '../state/terminalReducer';
import { terminalService } from '../api/terminalService';
import { useAuth } from '../../auth/hooks/useAuth';

export function useTerminal() {
  const { state, dispatch } = useTerminalContext();
  const { user } = useAuth();
  const wsRef = useRef(null);

  // ── Load watchlist from storage ─────────────────────────────
  useEffect(() => {
    if (!user) return;
    const list = terminalService.getWatchlist(user.id);
    dispatch({ type: TERMINAL_ACTIONS.SET_WATCHLIST, payload: list });
  }, [dispatch, user]);

  // ── Subscribe to live prices for watchlist items ────────────
  useEffect(() => {
    if (!state.watchlist.length) return;

    // Close existing subscription
    if (wsRef.current) wsRef.current.close();

    const symbols = state.watchlist.map(w => w.symbol);

    wsRef.current = terminalService.subscribeToTickers(symbols, (tick) => {
      dispatch({ type: TERMINAL_ACTIONS.TICK, payload: tick });
    });

    return () => { if (wsRef.current) wsRef.current.close(); };
  }, [dispatch, state.watchlist]);

  // ── Persist watchlist on change ─────────────────────────────
  useEffect(() => {
    if (!user || !state.watchlist.length) return;
    terminalService.saveWatchlist(user.id, state.watchlist);
  }, [user, state.watchlist]);

  // ── Computed live price for selected coin ───────────────────
  const selectedLivePrice = state.selectedCoin
    ? state.livePrices[state.selectedCoin.symbol] ?? null
    : null;

  // ── Actions ─────────────────────────────────────────────────
  const setActivePanel = useCallback((panel) => {
    dispatch({ type: TERMINAL_ACTIONS.SET_ACTIVE_PANEL, payload: panel });
  }, [dispatch]);

  const selectCoin = useCallback((coin) => {
    dispatch({ type: TERMINAL_ACTIONS.SET_SELECTED_COIN, payload: coin });
  }, [dispatch]);

  const addToWatchlist = useCallback((item) => {
    dispatch({ type: TERMINAL_ACTIONS.ADD_TO_WATCHLIST, payload: item });
  }, [dispatch]);

  const removeFromWatchlist = useCallback((coinId) => {
    dispatch({ type: TERMINAL_ACTIONS.REMOVE_WATCHLIST, payload: coinId });
  }, [dispatch]);

  const setChartInterval = useCallback((interval) => {
    dispatch({ type: TERMINAL_ACTIONS.SET_INTERVAL, payload: interval });
  }, [dispatch]);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: TERMINAL_ACTIONS.TOGGLE_SIDEBAR });
  }, [dispatch]);

  return {
    activePanel:      state.activePanel,
    selectedCoin:     state.selectedCoin,
    selectedLivePrice,
    watchlist:        state.watchlist,
    livePrices:       state.livePrices,
    chartInterval:    state.chartInterval,
    sidebarOpen:      state.sidebarOpen,
    theme:            state.theme,
    // Actions
    setActivePanel,
    selectCoin,
    addToWatchlist,
    removeFromWatchlist,
    setChartInterval,
    toggleSidebar,
  };
}
