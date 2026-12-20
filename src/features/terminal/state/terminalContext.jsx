// ============================================================
// LAYER 2 — STATE: TerminalContext
// ============================================================
import { createContext, useContext, useReducer } from 'react';
import { terminalReducer, terminalInitialState } from './terminalReducer';

const TerminalContext = createContext(null);

export function TerminalProvider({ children }) {
  const [state, dispatch] = useReducer(terminalReducer, terminalInitialState);
  return (
    <TerminalContext.Provider value={{ state, dispatch }}>
      {children}
    </TerminalContext.Provider>
  );
}

export function useTerminalContext() {
  const ctx = useContext(TerminalContext);
  if (!ctx) throw new Error('useTerminalContext must be used inside <TerminalProvider>');
  return ctx;
}
