// ============================================================
// LAYER 2 — STATE: PortfolioContext
// ============================================================
import { createContext, useContext, useReducer } from 'react';
import { portfolioReducer, portfolioInitialState } from './portfolioReducer';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [state, dispatch] = useReducer(portfolioReducer, portfolioInitialState);
  return (
    <PortfolioContext.Provider value={{ state, dispatch }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolioContext() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolioContext must be used inside <PortfolioProvider>');
  return ctx;
}
