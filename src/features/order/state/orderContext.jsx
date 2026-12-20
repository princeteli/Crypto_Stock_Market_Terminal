// ============================================================
// LAYER 2 — STATE: OrderContext
// ============================================================
import { createContext, useContext, useReducer } from 'react';
import { orderReducer, orderInitialState } from './orderReducer';

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(orderReducer, orderInitialState);
  return (
    <OrderContext.Provider value={{ state, dispatch }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrderContext() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrderContext must be used inside <OrderProvider>');
  return ctx;
}
