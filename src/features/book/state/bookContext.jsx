// ============================================================
// LAYER 2 — STATE: BookContext
// ============================================================
import { createContext, useContext, useReducer } from 'react';
import { bookReducer, bookInitialState } from './bookReducer';

const BookContext = createContext(null);

export function BookProvider({ children }) {
  const [state, dispatch] = useReducer(bookReducer, bookInitialState);

  return (
    <BookContext.Provider value={{ state, dispatch }}>
      {children}
    </BookContext.Provider>
  );
}

export function useBookContext() {
  const ctx = useContext(BookContext);
  if (!ctx) throw new Error('useBookContext must be used within a <BookProvider>');
  return ctx;
}
