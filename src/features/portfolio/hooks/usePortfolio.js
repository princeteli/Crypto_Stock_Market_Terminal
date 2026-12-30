// ============================================================
// LAYER 3 — HOOKS: usePortfolio
// Derives and refreshes portfolio data from orders + prices.
// ============================================================
import { useCallback, useEffect } from 'react';
import { usePortfolioContext } from '../state/portfolioContext';
import { PORTFOLIO_ACTIONS } from '../state/portfolioReducer';
import { portfolioService } from '../api/portfolioService';
import { useAuth } from '../../auth/hooks/useAuth';
import { useOrder } from '../../order/hooks/useOrder';
import { marketService } from '../../market/api/marketService';

export function usePortfolio() {
  const { state, dispatch } = usePortfolioContext();
  const { user } = useAuth();
  const { filledOrders = [] } = useOrder();

  const loadPortfolio = useCallback(async () => {
    if (!user || !filledOrders.length) {
      // No orders → empty portfolio
      dispatch({
        type: PORTFOLIO_ACTIONS.LOAD_SUCCESS,
        payload: {
          holdings:   [],
          summary:    portfolioService.getSummary([], user?.balance ?? 0),
          allocation: [],
        },
      });
      return;
    }

    dispatch({ type: PORTFOLIO_ACTIONS.LOAD_START });
    try {
      // 1. Compute raw holdings from filled orders
      const holdings = portfolioService.computeHoldings(filledOrders);

      // 2. Fetch live prices for all held coins
      const coinIds = holdings.map(h => h.coinId);
      const prices  = await marketService.getPrices(coinIds, 'usd');

      // 3. Enrich with current market prices
      const enriched   = portfolioService.enrichWithPrices(holdings, prices);
      const summary    = portfolioService.getSummary(enriched, user.balance);
      const allocation = portfolioService.getAllocation(enriched);

      dispatch({
        type: PORTFOLIO_ACTIONS.LOAD_SUCCESS,
        payload: { holdings: enriched, summary, allocation },
      });
    } catch (err) {
      dispatch({ type: PORTFOLIO_ACTIONS.LOAD_FAILURE, payload: err.message });
    }
  }, [dispatch, user, filledOrders]);

  // Reload when orders change
  useEffect(() => { loadPortfolio(); }, [loadPortfolio]);

  // Auto-refresh prices every 30 s
  useEffect(() => {
    const id = setInterval(loadPortfolio, 30_000);
    return () => clearInterval(id);
  }, [loadPortfolio]);

  return {
    holdings:   state.holdings,
    summary:    state.summary,
    allocation: state.allocation,
    loading:    state.loading,
    error:      state.error,
    view:       state.view,
    setView:    (v) => dispatch({ type: PORTFOLIO_ACTIONS.SET_VIEW, payload: v }),
    refresh:    loadPortfolio,
  };
}
