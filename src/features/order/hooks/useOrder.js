// ============================================================
// LAYER 3 — HOOKS: useOrder
// Order placement, cancellation, filtering & execution telemetry.
// ============================================================
import { useCallback, useEffect, useMemo, useRef } from 'react';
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
        .filter((o) => o.coinId === targetCoinId && (o.status === 'filled' || (o.status === 'open' && o.type === 'sell')))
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
        reservedMargin: requiredMargin,
      });

      if (order.status === 'filled') {
        const newBalance = formData.type === 'buy'
          ? user.balance - requiredMargin
          : user.balance + requiredMargin;
        await updateBalance(newBalance);
      } else if (order.status === 'open' && formData.type === 'buy') {
        // Reserve margin for open buy orders so users cannot exceed balance
        await updateBalance(user.balance - requiredMargin);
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
      const existing = state.orders.find((o) => o.id === orderId);
      const updated = await orderService.cancelOrder(orderId, user?.id);
      if (existing && existing.status === 'open' && existing.type === 'buy' && user) {
        const lev = parseFloat(existing.leverage) || 1;
        const refund = existing.reservedMargin ?? (existing.total / (lev > 0 ? lev : 1));
        if (Number.isFinite(refund) && refund > 0) {
          await updateBalance(user.balance + refund);
        }
      }
      dispatch({ type: ORDER_ACTIONS.CANCEL_SUCCESS, payload: updated });
    } catch (err) {
      dispatch({ type: ORDER_ACTIONS.FETCH_FAILURE, payload: err.message });
    }
  }, [dispatch, user, state.orders, updateBalance]);

  // ── Auto-fill open limit & stop orders against live prices ──
  const fillingRef = useRef(new Set());
  const processOpenOrders = useCallback(async (livePrices) => {
    if (!user || !livePrices) return;
    const pending = state.orders.filter((o) => o.status === 'open');
    if (pending.length === 0) return;

    for (const order of pending) {
      if (fillingRef.current.has(order.id)) continue;
      const baseSymbol = order.symbol?.split('/')[0]?.toUpperCase();
      const tick = baseSymbol ? livePrices[baseSymbol] : null;
      const livePrice = tick?.price;
      if (!Number.isFinite(livePrice) || livePrice <= 0) continue;

      const shouldFill =
        (order.orderType === 'limit' && order.type === 'buy' && livePrice <= order.price) ||
        (order.orderType === 'limit' && order.type === 'sell' && livePrice >= order.price) ||
        (order.orderType === 'stop' && order.type === 'buy' && livePrice >= order.price) ||
        (order.orderType === 'stop' && order.type === 'sell' && livePrice <= order.price);

      if (!shouldFill) continue;

      fillingRef.current.add(order.id);
      try {
        const filled = await orderService.fillOrder(order.id, livePrice);
        if (filled) {
          if (order.type === 'sell') {
            const lev = parseFloat(order.leverage) || 1;
            const credit = (order.quantity * livePrice) / (lev > 0 ? lev : 1);
            await updateBalance(user.balance + credit);
          }
          dispatch({ type: ORDER_ACTIONS.FILL_ORDER, payload: filled });
        }
      } finally {
        fillingRef.current.delete(order.id);
      }
    }
  }, [dispatch, state.orders, user, updateBalance]);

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

  const executionHistoryWithPnl = useMemo(() => {
    const filledAsc = state.orders
      .filter((o) => o.status === 'filled')
      .slice()
      .sort((a, b) => new Date(a.filledAt || a.createdAt || 0) - new Date(b.filledAt || b.createdAt || 0));

    const costBasis = {};
    const pnlById = {};

    for (const o of filledAsc) {
      if (!costBasis[o.coinId]) {
        costBasis[o.coinId] = { qty: 0, totalCost: 0 };
      }
      const c = costBasis[o.coinId];
      if (o.type === 'buy') {
        c.qty += o.quantity;
        c.totalCost += o.total;
        pnlById[o.id] = { realizedPnl: null, realizedPnlPct: null };
      } else {
        const avgCost = c.qty > 0 ? c.totalCost / c.qty : o.price;
        const realizedPnl = (o.price - avgCost) * o.quantity;
        const realizedPnlPct = avgCost > 0 ? ((o.price - avgCost) / avgCost) * 100 : 0;
        const soldQty = Math.min(o.quantity, Math.max(0, c.qty));
        c.qty -= o.quantity;
        c.totalCost = Math.max(0, c.totalCost - avgCost * soldQty);
        pnlById[o.id] = { realizedPnl, realizedPnlPct };
      }
    }

    return state.orders
      .filter((o) => o.status === 'filled' || o.status === 'canceled')
      .map((o) => ({
        ...o,
        realizedPnl: pnlById[o.id]?.realizedPnl ?? null,
        realizedPnlPct: pnlById[o.id]?.realizedPnlPct ?? null,
      }));
  }, [state.orders]);

  const executionHistory = [
    ...executionHistoryWithPnl,
    ...state.baselineHistory,
  ];

  const telemetry = useMemo(() => {
    const filled = executionHistoryWithPnl.filter((o) => o.status === 'filled');
    const sells = filled.filter((o) => o.type === 'sell' && o.realizedPnl !== null);
    const totalRealizedPnl = sells.reduce((sum, o) => sum + o.realizedPnl, 0);
    const totalCostBasisClosed = sells.reduce(
      (sum, o) => sum + Math.max(0, (o.total || 0) - o.realizedPnl),
      0
    );
    const realizedRoiPct = totalCostBasisClosed > 0 ? (totalRealizedPnl / totalCostBasisClosed) * 100 : 0;
    const wins = sells.filter((o) => o.realizedPnl > 0).length;
    const winRate = sells.length > 0 ? (wins / sells.length) * 100 : 0;
    const totalVolume = filled.reduce((sum, o) => sum + (o.total || 0), 0);
    const avgFill = filled.length > 0 ? totalVolume / filled.length : 0;
    const makerCount = filled.filter((o) => o.orderType !== 'market').length;
    const makerPct = filled.length > 0 ? Math.round((makerCount / filled.length) * 100) : 0;
    const takerPct = filled.length > 0 ? 100 - makerPct : 0;

    return {
      totalRealizedPnl,
      realizedRoiPct,
      winRate,
      totalVolume,
      filledCount: filled.length,
      avgFill,
      makerPct,
      takerPct,
    };
  }, [executionHistoryWithPnl]);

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
    telemetry,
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
    processOpenOrders,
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
