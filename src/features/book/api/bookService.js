// ============================================================
// LAYER 1 — API SERVICE: book
// Level 2 Order Book, Depth Aggregation, and Trade Stream Feed
// ============================================================

export const DEFAULT_BOOK_DATA = {
  symbol: 'BTC/USDT',
  type: 'PERP',
  markPrice: 67420.50,
  indexPrice: 67418.10,
  spread24h: '0.01 (0.001%)',
  spreadAmount: 0.50,
  spreadPct: '0.001%',
  // Asks from template: Price, Size, Total, Depth %
  asks: [
    { price: 67428.50, size: 1.842, total: 14.821, depthPct: 95 },
    { price: 67425.00, size: 0.950, total: 12.979, depthPct: 78 },
    { price: 67422.50, size: 3.120, total: 12.029, depthPct: 62 },
    { price: 67421.00, size: 1.450, total: 8.909,  depthPct: 40 },
  ],
  // Bids from template: Price, Size, Total, Depth %
  bids: [
    { price: 67420.00, size: 2.500, total: 2.500,  depthPct: 22 },
    { price: 67419.50, size: 4.820, total: 7.320,  depthPct: 48 },
    { price: 67418.00, size: 5.640, total: 12.960, depthPct: 74 },
    { price: 67415.50, size: 6.100, total: 19.060, depthPct: 92 },
  ],
  // Recent Trade Stream Tape from template
  initialTape: [
    { id: 't-1', time: '14:32:08', price: 67420.50, amount: '0.4851', side: 'BUY' },
    { id: 't-2', time: '14:32:07', price: 67420.50, amount: '1.2500', side: 'BUY' },
    { id: 't-3', time: '14:32:06', price: 67419.80, amount: '0.0912', side: 'SELL' },
    { id: 't-4', time: '14:32:05', price: 67419.50, amount: '3.8104', side: 'SELL' },
    { id: 't-5', time: '14:32:03', price: 67420.00, amount: '0.1200', side: 'BUY' },
  ],
};

export const bookService = {
  /**
   * Generates order book depth aggregated for given precision step
   */
  generateBookForPrecision(basePrice = 67420.50, precision = 0.1) {
    const p = parseFloat(precision) || 0.1;
    const roundedMid = Math.round(basePrice / p) * p;

    const asks = [
      { price: roundedMid + p * 8, size: 1.842, total: 14.821, depthPct: 95 },
      { price: roundedMid + p * 5, size: 0.950, total: 12.979, depthPct: 78 },
      { price: roundedMid + p * 3, size: 3.120, total: 12.029, depthPct: 62 },
      { price: roundedMid + p * 1, size: 1.450, total: 8.909,  depthPct: 40 },
    ];

    const bids = [
      { price: roundedMid - p * 1, size: 2.500, total: 2.500,  depthPct: 22 },
      { price: roundedMid - p * 3, size: 4.820, total: 7.320,  depthPct: 48 },
      { price: roundedMid - p * 5, size: 5.640, total: 12.960, depthPct: 74 },
      { price: roundedMid - p * 8, size: 6.100, total: 19.060, depthPct: 92 },
    ];

    return { asks, bids };
  },

  /**
   * Generates a new real-time tape trade entry
   */
  createRandomTrade(basePrice = 67420.50) {
    const isBuy = Math.random() > 0.45;
    const delta = (Math.random() * 2 - 1);
    const price = parseFloat((basePrice + delta).toFixed(2));
    const amount = (Math.random() * 2.5 + 0.05).toFixed(4);
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    return {
      id: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time,
      price,
      amount,
      side: isBuy ? 'BUY' : 'SELL',
    };
  },
};
