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
import { BASE_SYMBOL_PRICES } from '../../terminal/api/terminalService';

const STOCK_TICKERS = new Set(['nvda', 'aapl', 'tsla']);
const TICKER_TO_COINGECKO = {
  btc: 'bitcoin',
  eth: 'ethereum',
  sol: 'solana',
};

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

      if (holdings.length === 0) {
        dispatch({
          type: PORTFOLIO_ACTIONS.LOAD_SUCCESS,
          payload: {
            holdings:   [],
            summary:    portfolioService.getSummary([], user.balance),
            allocation: [],
          },
        });
        return;
      }

      // 2. Fetch live prices for CoinGecko-supported crypto coins
      const queryIds = [...new Set(
        holdings
          .map(h => TICKER_TO_COINGECKO[h.coinId] || h.coinId)
          .filter(id => id && !STOCK_TICKERS.has(id.toLowerCase()))
      )];

      let fetchedPrices = {};
      if (queryIds.length > 0) {
        try {
          fetchedPrices = await marketService.getPrices(queryIds, 'usd');
        } catch {
          fetchedPrices = {};
        }
      }

      // Merge fetched prices with fallback prices for stocks & offline/short-id holdings
      const prices = {};
      for (const h of holdings) {
        const cgId = TICKER_TO_COINGECKO[h.coinId] || h.coinId;
        const baseSym = h.symbol?.split('/')[0]?.toUpperCase();
        const liveUsd = fetchedPrices[h.coinId]?.usd ?? fetchedPrices[cgId]?.usd;
        const fallbackUsd = BASE_SYMBOL_PRICES[baseSym] ?? h.avgCost ?? 0;
        prices[h.coinId] = {
          usd: Number.isFinite(liveUsd) && liveUsd > 0 ? liveUsd : fallbackUsd,
        };
      }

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
