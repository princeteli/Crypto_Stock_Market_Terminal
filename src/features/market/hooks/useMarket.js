// ============================================================
// LAYER 3 — HOOKS: useMarket
// All market data fetching and selection logic.
// ============================================================
import { useCallback, useEffect } from 'react';
import { useMarketContext } from '../state/marketContext';
import { MARKET_ACTIONS } from '../state/marketReducer';
import { marketService } from '../api/marketService';

export function useMarket() {
  const { state, dispatch } = useMarketContext();

  // ── Fetch top coins on mount + currency change ──────────────
  const fetchTopCoins = useCallback(async (limit = 50) => {
    dispatch({ type: MARKET_ACTIONS.FETCH_COINS_START });
    try {
      const coins = await marketService.getTopCoins(limit, state.currency);
      dispatch({ type: MARKET_ACTIONS.FETCH_COINS_SUCCESS, payload: coins });
    } catch (err) {
      dispatch({ type: MARKET_ACTIONS.FETCH_COINS_FAILURE, payload: err.message });
    }
  }, [dispatch, state.currency]);

  useEffect(() => {
    fetchTopCoins();
  }, [fetchTopCoins]);

  // ── Auto-refresh every 30 s ─────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => fetchTopCoins(), 30_000);
    return () => clearInterval(id);
  }, [fetchTopCoins]);

  // ── Fetch global stats once ─────────────────────────────────
  useEffect(() => {
    marketService.getGlobalStats()
      .then(data => dispatch({ type: MARKET_ACTIONS.FETCH_GLOBAL_SUCCESS, payload: data.data }))
      .catch(() => {});
  }, [dispatch]);

  // ── Select a coin & load its chart ─────────────────────────
  const selectCoin = useCallback(async (coin) => {
    dispatch({ type: MARKET_ACTIONS.SELECT_COIN, payload: coin });
    dispatch({ type: MARKET_ACTIONS.FETCH_CHART_START });
    try {
      const data = await marketService.getMarketChart(coin.id, state.chartInterval, state.currency);
      dispatch({ type: MARKET_ACTIONS.FETCH_CHART_SUCCESS, payload: data });
    } catch (err) {
      dispatch({ type: MARKET_ACTIONS.FETCH_CHART_FAILURE, payload: err.message });
    }
  }, [dispatch, state.chartInterval, state.currency]);

  // ── Search ─────────────────────────────────────────────────
  const searchCoins = useCallback(async (query) => {
    if (!query.trim()) {
      dispatch({ type: MARKET_ACTIONS.CLEAR_SEARCH });
      return;
    }
    try {
      const data = await marketService.searchCoins(query);
      dispatch({ type: MARKET_ACTIONS.SET_SEARCH_RESULTS, payload: { results: data.coins, query } });
    } catch { /* silent */ }
  }, [dispatch]);

  const clearSearch = useCallback(() => {
    dispatch({ type: MARKET_ACTIONS.CLEAR_SEARCH });
  }, [dispatch]);

  // ── Derived / filtered coin list ───────────────────────────
  const filteredCoins = (() => {
    let list = [...state.coins];
    if (state.filter === 'gainers') list = list.filter(c => c.price_change_percentage_24h > 0);
    if (state.filter === 'losers')  list = list.filter(c => c.price_change_percentage_24h < 0);
    return list;
  })();

  return {
    // State
    coins:         filteredCoins,
    allCoins:      state.coins,
    selectedCoin:  state.selectedCoin,
    chartData:     state.chartData,
    globalStats:   state.globalStats,
    searchResults: state.searchResults,
    searchQuery:   state.searchQuery,
    currency:      state.currency,
    filter:        state.filter,
    loadingCoins:  state.loadingCoins,
    loadingChart:  state.loadingChart,
    error:         state.error,
    // Actions
    fetchTopCoins,
    selectCoin,
    searchCoins,
    clearSearch,
    setCurrency: (c) => dispatch({ type: MARKET_ACTIONS.SET_CURRENCY,  payload: c }),
    setFilter:   (f) => dispatch({ type: MARKET_ACTIONS.SET_FILTER,    payload: f }),
  };
}
