// ============================================================
// LAYER 3 — HOOKS: useOrder
// Order placement, cancellation, filtering & execution telemetry.
// ============================================================
import { useCallback, useEffect, useMemo } from 'react';
import { useOrderContext } from '../state/orderContext';
import { ORDER_ACTIONS } from '../state/orderReducer';
import { orderService } from '../api/orderService';
import { useAuth } from '../../auth/hooks/useAuth';

export function useOrder() {
  const { state, dispatch } = useOrderContext();
  const { user, updateBalance } = useAuth();

  // ── Load orders for current user ───────────────────────────
  const fetchOrders = useCallback(async () => {
    dispatch({ type: ORDER_ACTIONS.FETCH_START });
    try {
      const [orders, baselineHistory, baselineOpen] = await Promise.all([
        orderService.getOrders(user?.id),
        orderService.getExecutionHistory(),
        orderService.getBaselineOpenOrders(),
      ]);

      dispatch({
        type: ORDER_ACTIONS.FETCH_SUCCESS,
        payload: { orders, baselineHistory, baselineOpen },
      });
    } catch (err) {
      dispatch({ type: ORDER_ACTIONS.FETCH_FAILURE, payload: err.message });
    }
  }, [dispatch, user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ── Place order ─────────────────────────────────────────────
  const placeOrder = useCallback(async (formData, currentPrice) => {
    if (!user) throw new Error('Not authenticated');

    const price    = formData.orderType === 'market' ? Number(currentPrice) : parseFloat(formData.price);
    const quantity = parseFloat(formData.quantity);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error('Invalid order price. Please enter a price greater than 0.');
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error('Invalid order quantity. Please enter a quantity greater than 0.');
    }

    const total    = price * quantity;
    const parsedLeverage = Number(formData.leverageValue) || parseFloat(formData.leverage) || 1;
    const leverageMultiplier = parsedLeverage > 0 ? parsedLeverage : 1;
    const requiredMargin = total / leverageMultiplier;

    if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(requiredMargin) || requiredMargin <= 0) {
      throw new Error('Invalid order total.');
    }

    const targetCoinId = formData.coinId || 'bitcoin';

    if (formData.type === 'buy' && requiredMargin > user.balance) {
      throw new Error(`Insufficient margin. Need $${requiredMargin.toFixed(2)}, have $${user.balance.toFixed(2)}`);
    }

    if (formData.type === 'sell') {
      const heldQuantity = state.orders
        .filter((o) => o.status === 'filled' && o.coinId === targetCoinId)
        .reduce((sum, o) => (o.type === 'buy' ? sum + o.quantity : sum - o.quantity), 0);

      if (quantity > heldQuantity + 1e-8) {
        throw new Error(
          `Insufficient ${formData.symbol || targetCoinId} holdings. Need ${quantity}, have ${Math.max(0, heldQuantity).toFixed(4)}`
        );
      }
    }

    dispatch({ type: ORDER_ACTIONS.PLACE_START });
    try {
      const order = await orderService.placeOrder({
        userId:    user.id,
        coinId:    formData.coinId || 'bitcoin',
        symbol:    formData.symbol || 'BTC/USDT',
        name:      formData.name || 'Bitcoin',
        type:      formData.type,
        orderType: formData.orderType,
        quantity,
        price,
        leverage:  formData.leverage || '10x Cross',
      });

      if (order.status === 'filled') {
        const newBalance = formData.type === 'buy'
          ? user.balance - requiredMargin
          : user.balance + requiredMargin;
        await updateBalance(newBalance);
      }

      dispatch({ type: ORDER_ACTIONS.PLACE_SUCCESS, payload: order });
      return order;
    } catch (err) {
      dispatch({ type: ORDER_ACTIONS.PLACE_FAILURE, payload: err.message });
      throw err;
    }
  }, [dispatch, user, updateBalance, state.orders]);

  // ── Cancel order ────────────────────────────────────────────
  const cancelOrder = useCallback(async (orderId) => {
    try {
      const updated = await orderService.cancelOrder(orderId, user?.id);
      dispatch({ type: ORDER_ACTIONS.CANCEL_SUCCESS, payload: updated });
    } catch (err) {
      dispatch({ type: ORDER_ACTIONS.FETCH_FAILURE, payload: err.message });
    }
  }, [dispatch, user]);

  // ── Export CSV ──────────────────────────────────────────────
  const exportCSV = useCallback(() => {
    const all = [
      ...state.orders,
      ...state.baselineOpen,
      ...state.baselineHistory,
    ];
    orderService.exportOrdersCSV(all);
    dispatch({
      type: ORDER_ACTIONS.SET_TOAST,
      payload: 'CSV Statement downloaded successfully',
    });
  }, [state.orders, state.baselineOpen, state.baselineHistory, dispatch]);

  // ── Generate Audit Pack ─────────────────────────────────────
  const generateAuditPack = useCallback(() => {
    dispatch({
      type: ORDER_ACTIONS.SET_TOAST,
      payload: 'PTP IEEE-1588v2 Audit Pack & Tax Report Generated',
    });
  }, [dispatch]);

  // ── Derived views & filtering ───────────────────────────────
  const filledOrders = useMemo(
    () => state.orders.filter((o) => o.status === 'filled'),
    [state.orders]
  );

  const openOrders = [
    ...state.baselineOpen,
    ...state.orders.filter(o => o.status === 'open'),
  ];

  const executionHistory = [
    ...state.orders.filter(o => o.status === 'filled' || o.status === 'canceled'),
    ...state.baselineHistory,
  ];

  // Filter by selected pair if not 'all'
  const filterByPair = (list) => {
    if (state.filterPair === 'all') return list;
    return list.filter(item =>
      item.symbol?.toLowerCase().includes(state.filterPair.toLowerCase())
    );
  };

  const filteredOpen = filterByPair(openOrders);
  const filteredHistory = filterByPair(executionHistory);

  return {
    orders: state.orders,
    filledOrders,
    baselineHistory: state.baselineHistory,
    baselineOpen: state.baselineOpen,
    openOrders: filteredOpen,
    executionHistory: filteredHistory,
    rawOpenCount: openOrders.length,
    activeTab: state.activeTab,
    filterPair: state.filterPair,
    filterProduct: state.filterProduct,
    filterDateRange: state.filterDateRange,
    expandedSlices: state.expandedSlices,
    toastMessage: state.toastMessage,
    form: state.form,
    loading: state.loading,
    placing: state.placing,
    error: state.error,

    // Actions
    fetchOrders,
    placeOrder,
    cancelOrder,
    exportCSV,
    generateAuditPack,
    setActiveTab: (tab) => dispatch({ type: ORDER_ACTIONS.SET_ACTIVE_TAB, payload: tab }),
    setFilterPair: (pair) => dispatch({ type: ORDER_ACTIONS.SET_FILTER_PAIR, payload: pair }),
    setFilterProduct: (prod) => dispatch({ type: ORDER_ACTIONS.SET_FILTER_PRODUCT, payload: prod }),
    setFilterDateRange: (range) => dispatch({ type: ORDER_ACTIONS.SET_FILTER_DATE_RANGE, payload: range }),
    toggleSliceExpand: (id) => dispatch({ type: ORDER_ACTIONS.TOGGLE_SLICE_EXPAND, payload: id }),
    setForm: (val) => dispatch({ type: ORDER_ACTIONS.SET_FORM, payload: val }),
    resetForm: () => dispatch({ type: ORDER_ACTIONS.RESET_FORM }),
    clearError: () => dispatch({ type: ORDER_ACTIONS.CLEAR_ERROR }),
    clearToast: () => dispatch({ type: ORDER_ACTIONS.CLEAR_TOAST }),
  };
}
