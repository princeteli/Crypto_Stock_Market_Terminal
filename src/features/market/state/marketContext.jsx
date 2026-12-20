// ============================================================
// LAYER 2 — STATE: MarketContext
// ============================================================
import { createContext, useContext, useReducer } from 'react';
import { marketReducer, marketInitialState } from './marketReducer';

const MarketContext = createContext(null);

export function MarketProvider({ children }) {
  const [state, dispatch] = useReducer(marketReducer, marketInitialState);
  return (
    <MarketContext.Provider value={{ state, dispatch }}>
      {children}
    </MarketContext.Provider>
  );
}

export function useMarketContext() {
  const ctx = useContext(MarketContext);
  if (!ctx) throw new Error('useMarketContext must be used inside <MarketProvider>');
  return ctx;
}
