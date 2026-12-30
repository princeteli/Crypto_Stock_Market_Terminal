// ============================================================
// LAYER 2 — STATE: order reducer
// ============================================================

export const ORDER_ACTIONS = {
  FETCH_START:         'FETCH_START',
  FETCH_SUCCESS:       'FETCH_SUCCESS',
  FETCH_FAILURE:       'FETCH_FAILURE',
  PLACE_START:         'PLACE_START',
  PLACE_SUCCESS:       'PLACE_SUCCESS',
  PLACE_FAILURE:       'PLACE_FAILURE',
  FILL_ORDER:          'FILL_ORDER',
  CANCEL_SUCCESS:      'CANCEL_SUCCESS',
  SET_ACTIVE_TAB:      'SET_ACTIVE_TAB',
  SET_FILTER_PAIR:     'SET_FILTER_PAIR',
  SET_FILTER_PRODUCT:  'SET_FILTER_PRODUCT',
  SET_FILTER_DATE_RANGE:'SET_FILTER_DATE_RANGE',
  TOGGLE_SLICE_EXPAND: 'TOGGLE_SLICE_EXPAND',
  SET_FORM:            'SET_FORM',
  RESET_FORM:          'RESET_FORM',
  CLEAR_ERROR:         'CLEAR_ERROR',
  SET_TOAST:           'SET_TOAST',
  CLEAR_TOAST:         'CLEAR_TOAST',
};

export const defaultOrderForm = {
  coinId:    '',
  symbol:    'BTC/USDT',
  name:      'Bitcoin',
  type:      'buy',       // 'buy' | 'sell'
  orderType: 'limit',     // 'market' | 'limit' | 'stop'
  quantity:  '',
  price:     '',
  leverage:  '10x Cross'
};

export const orderInitialState = {
  orders:          [],   // User's placed orders
  baselineHistory: [],   // Historical executions from template
  baselineOpen:    [],   // Seed open orders
  loading:         false,
  placing:         false,
  error:           null,
  activeTab:       'history', // 'open' | 'history' | 'fills' | 'logs'
  filterPair:      'all',     // 'all' | 'BTC/USDT' | 'ETH/USDT' | 'SOL/USDT' | 'NVDA-PERP'
  filterProduct:   'perps',   // 'all' | 'perps' | 'synthetics' | 'spot'
  filterDateRange: '7D',      // '24H' | '7D' | '30D' | 'ALL'
  expandedSlices:  { 'exec-btc-01': true }, // default open first slice per template
  toastMessage:    null,
  form:            defaultOrderForm,
};

export function orderReducer(state, action) {
  switch (action.type) {
    case ORDER_ACTIONS.FETCH_START:
      return { ...state, loading: true, error: null };

    case ORDER_ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        orders: action.payload.orders,
        baselineHistory: action.payload.baselineHistory,
        baselineOpen: action.payload.baselineOpen,
      };

    case ORDER_ACTIONS.FETCH_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case ORDER_ACTIONS.PLACE_START:
      return { ...state, placing: true, error: null };

    case ORDER_ACTIONS.PLACE_SUCCESS:
      return {
        ...state,
        placing: false,
        orders: [action.payload, ...state.orders],
        toastMessage: `Order placed: ${action.payload.type.toUpperCase()} ${action.payload.quantity} ${action.payload.symbol}`,
        form: defaultOrderForm,
      };

    case ORDER_ACTIONS.PLACE_FAILURE:
      return { ...state, placing: false, error: action.payload };

    case ORDER_ACTIONS.CANCEL_SUCCESS: {
      const orderId = action.payload.id;
      const existsInOrders = state.orders.some(o => o.id === orderId);
      const nextOrders = existsInOrders
        ? state.orders.map(o => o.id === orderId ? { ...o, status: 'canceled' } : o)
        : [action.payload, ...state.orders];
      return {
        ...state,
        orders: nextOrders,
        baselineOpen: state.baselineOpen.filter(o => o.id !== orderId),
        toastMessage: `Order ${orderId.slice(-6)} successfully canceled`,
      };
    }

    case ORDER_ACTIONS.FILL_ORDER: {
      const filled = action.payload;
      return {
        ...state,
        orders: state.orders.map(o => o.id === filled.id ? filled : o),
        toastMessage: `Order filled: ${filled.type.toUpperCase()} ${filled.quantity} ${filled.symbol} @ $${filled.price?.toLocaleString()}`,
      };
    }

    case ORDER_ACTIONS.SET_ACTIVE_TAB:
      return { ...state, activeTab: action.payload };

    case ORDER_ACTIONS.SET_FILTER_PAIR:
      return { ...state, filterPair: action.payload };

    case ORDER_ACTIONS.SET_FILTER_PRODUCT:
      return { ...state, filterProduct: action.payload };

    case ORDER_ACTIONS.SET_FILTER_DATE_RANGE:
      return { ...state, filterDateRange: action.payload };

    case ORDER_ACTIONS.TOGGLE_SLICE_EXPAND: {
      const id = action.payload;
      return {
        ...state,
        expandedSlices: {
          ...state.expandedSlices,
          [id]: !state.expandedSlices[id]
        }
      };
    }

    case ORDER_ACTIONS.SET_TOAST:
      return { ...state, toastMessage: action.payload };

    case ORDER_ACTIONS.CLEAR_TOAST:
      return { ...state, toastMessage: null };

    case ORDER_ACTIONS.SET_FORM:
      return { ...state, form: { ...state.form, ...action.payload } };

    case ORDER_ACTIONS.RESET_FORM:
      return { ...state, form: defaultOrderForm };

    case ORDER_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}
