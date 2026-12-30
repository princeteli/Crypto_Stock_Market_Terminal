// ============================================================
// LAYER 1 — API SERVICE: order
// Paper-trading order management & execution telemetry
// ============================================================

const ORDERS_KEY = 'cmt_orders';
const CANCELED_BASELINE_KEY = 'cmt_canceled_baseline_orders';

const delay = (ms = 150) => new Promise(r => setTimeout(r, ms));

export const BASELINE_EXECUTIONS = [
  {
    id: 'exec-btc-01',
    symbol: 'BTC/USDT',
    type: 'buy',
    orderType: 'limit',
    leverage: '10x Cross',
    status: 'filled',
    filledQty: '1.500 BTC',
    matchPct: '100% matched',
    fillPrice: 66940.00,
    orderPrice: 66940.00,
    notionalValue: 100410.00,
    feeOrRebate: '-$20.08 (Maker)',
    rebateTier: 'Maker Tier 1 Rebate',
    timestamp: '2025-05-18 14:12:08.42 UTC',
    txHash: '0x4c2a...f98e',
    slices: [
      { id: '#F-8921-A', qty: '0.500 BTC', price: 66940.00, rebate: 'Rebate -$6.69' },
      { id: '#F-8921-B', qty: '1.000 BTC', price: 66940.00, rebate: 'Rebate -$13.39' }
    ]
  },
  {
    id: 'exec-nvda-02',
    symbol: 'NVDA-PERP',
    type: 'sell',
    orderType: 'mkt close',
    leverage: '5x Cross',
    status: 'filled',
    realizedProfit: '+$1,240.20',
    roi: '+34.2% ROI',
    closedUnits: 'Closed 40.00 Shares',
    avgFillPrice: 128.40,
    triggerPrice: 128.35,
    slippage: '+0.038%',
    engine: 'FastMatch',
    fee: '$5.14 USDT',
    feeTier: 'VIP Tier 3',
    timestamp: '2025-05-18 11:34:22.15 UTC',
    txHash: '0x93FA...DE11'
  },
  {
    id: 'exec-sol-03',
    symbol: 'SOL/USDT',
    type: 'tp_sl',
    orderType: 'conditional',
    leverage: '20x Iso',
    status: 'canceled',
    triggerCondition: 'Mark Price <= $172.00 (SL)',
    orderSize: '75.00 SOL ($12,900.00)',
    cancelReason: 'Replaced by User',
    latency: '0.8ms',
    timestamp: '2025-05-17 19:40:11 UTC',
    txHash: '0x17fa...cc32'
  },
  {
    id: 'exec-eth-04',
    symbol: 'ETH/USDT',
    type: 'sell',
    orderType: 'limit',
    leverage: '15x Cross',
    status: 'filled',
    filledQty: '8.50 ETH',
    matchPct: '100% matched',
    avgFillPrice: 3585.40,
    orderPrice: 3585.00,
    grossTotal: 30475.90,
    feeOrRebate: 'Rebate -$6.09',
    rebateTier: 'Maker Tier 1 Rebate',
    timestamp: '2025-05-17 08:21:49.03 UTC',
    txHash: '0x88ea...41aa'
  }
];

export const BASELINE_OPEN_ORDERS = [
  {
    id: 'open-ord-01',
    symbol: 'BTC/USDT',
    type: 'buy',
    orderType: 'limit',
    leverage: '10x Cross',
    status: 'open',
    quantity: 0.75,
    price: 65200.00,
    total: 48900.00,
    timestamp: '2025-05-18 15:02:10 UTC',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'open-ord-02',
    symbol: 'ETH/USDT',
    type: 'sell',
    orderType: 'limit',
    leverage: '15x Cross',
    status: 'open',
    quantity: 4.20,
    price: 3640.00,
    total: 15288.00,
    timestamp: '2025-05-18 14:48:33 UTC',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'open-ord-03',
    symbol: 'SOL/USDT',
    type: 'buy',
    orderType: 'stop',
    leverage: '20x Iso',
    status: 'open',
    quantity: 50.00,
    price: 168.50,
    total: 8425.00,
    timestamp: '2025-05-18 13:20:00 UTC',
    createdAt: new Date().toISOString(),
  }
];

function readUserOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function writeUserOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function readCanceledBaselineIds() {
  try {
    return JSON.parse(localStorage.getItem(CANCELED_BASELINE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function writeCanceledBaselineIds(ids) {
  localStorage.setItem(CANCELED_BASELINE_KEY, JSON.stringify(ids));
}

export const orderService = {
  /**
   * Fetch all orders for user, merging baseline items with active user orders.
   */
  async getOrders(userId) {
    await delay(80);
    const userOrders = readUserOrders().filter(o => !userId || o.userId === userId);
    return userOrders;
  },

  async getExecutionHistory() {
    await delay(50);
    return BASELINE_EXECUTIONS;
  },

  async getBaselineOpenOrders() {
    await delay(50);
    const canceledIds = new Set(readCanceledBaselineIds());
    return BASELINE_OPEN_ORDERS.filter(o => !canceledIds.has(o.id));
  },

  /**
   * Place a new buy or sell order.
   */
  async placeOrder(payload) {
    await delay(200);

    const order = {
      id: crypto.randomUUID(),
      ...payload,
      leverage: payload.leverage || '10x Cross',
      total: payload.quantity * payload.price,
      status: payload.orderType === 'market' ? 'filled' : 'open',
      filledAt: payload.orderType === 'market' ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
    };

    const existing = readUserOrders();
    writeUserOrders([order, ...existing]);
    return order;
  },

  /**
   * Mark an open order as filled at executionPrice.
   */
  async fillOrder(orderId, executionPrice) {
    const orders = readUserOrders();
    const target = orders.find(o => o.id === orderId);
    if (!target || target.status !== 'open') return null;

    const filled = {
      ...target,
      price: executionPrice ?? target.price,
      total: target.quantity * (executionPrice ?? target.price),
      status: 'filled',
      filledAt: new Date().toISOString(),
    };

    const updated = orders.map(o => (o.id === orderId ? filled : o));
    writeUserOrders(updated);
    return filled;
  },

  /**
   * Cancel an open order.
   */
  async cancelOrder(orderId, userId) {
    await delay(150);
    const orders = readUserOrders();
    const order = orders.find(o => o.id === orderId);

    if (order) {
      const updated = orders.map(o =>
        o.id === orderId ? { ...o, status: 'canceled', cancelledAt: new Date().toISOString() } : o
      );
      writeUserOrders(updated);
      return { ...order, status: 'canceled' };
    }

    // Check if cancelling a baseline open order
    const baseline = BASELINE_OPEN_ORDERS.find(o => o.id === orderId);
    if (baseline) {
      const canceledIds = readCanceledBaselineIds();
      if (!canceledIds.includes(orderId)) {
        writeCanceledBaselineIds([...canceledIds, orderId]);
      }
      const canceledRecord = {
        ...baseline,
        userId: userId || baseline.userId,
        status: 'canceled',
        cancelledAt: new Date().toISOString(),
      };
      if (!orders.some(o => o.id === orderId)) {
        writeUserOrders([canceledRecord, ...orders]);
      }
      return canceledRecord;
    }

    return { id: orderId, status: 'canceled' };
  },

  /**
   * Export execution & trade log as CSV file.
   */
  exportOrdersCSV(orders) {
    const headers = ['Order ID', 'Symbol', 'Side', 'Type', 'Status', 'Qty', 'Price', 'Total', 'Timestamp'];
    const rows = orders.map(o => [
      o.id,
      o.symbol,
      o.type,
      o.orderType,
      o.status,
      o.quantity || o.filledQty || '1.0',
      o.price || o.fillPrice || o.avgFillPrice || '0',
      o.total || o.notionalValue || o.grossTotal || '0',
      o.timestamp || o.createdAt
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `CMT_Execution_Statement_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};
