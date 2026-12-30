// ============================================================
// LAYER 1 — API SERVICE: portfolio
// Derives portfolio holdings from filled orders + live prices
// ============================================================

export const portfolioService = {
  /**
   * Compute holdings from an array of filled orders.
   * Returns one entry per coin with aggregated qty + avg cost.
   * @param {Order[]} orders
   * @returns {Holding[]}
   */
  computeHoldings(orders) {
    const filled = orders
      .filter(o => o.status === 'filled')
      .slice()
      .sort((a, b) => new Date(a.filledAt || a.createdAt || 0) - new Date(b.filledAt || b.createdAt || 0));
    const map    = {};

    for (const order of filled) {
      if (!map[order.coinId]) {
        map[order.coinId] = {
          coinId:   order.coinId,
          symbol:   order.symbol,
          name:     order.name,
          quantity: 0,
          totalCost: 0,
        };
      }

      const h = map[order.coinId];
      if (order.type === 'buy') {
        h.quantity  += order.quantity;
        h.totalCost += order.total;
      } else {
        const avgCost = h.quantity > 0 ? h.totalCost / h.quantity : 0;
        const soldQty = Math.min(order.quantity, Math.max(0, h.quantity));
        h.quantity  -= order.quantity;
        h.totalCost = Math.max(0, h.totalCost - avgCost * soldQty);
      }
    }

    // Filter out zero or negative holdings (fully sold)
    return Object.values(map)
      .filter(h => h.quantity > 0.000001)
      .map(h => ({
        ...h,
        avgCost: h.totalCost / h.quantity,
      }));
  },

  /**
   * Enrich holdings with live prices and calculate PnL.
   * @param {Holding[]} holdings
   * @param {Object}    prices  — { [coinId]: { usd, usd_24h_change } }
   * @returns {EnrichedHolding[]}
   */
  enrichWithPrices(holdings, prices) {
    return holdings.map(h => {
      const price     = prices[h.coinId]?.usd ?? 0;
      const change24h = prices[h.coinId]?.usd_24h_change ?? 0;
      const value     = h.quantity * price;
      const cost      = h.totalCost;
      const pnl       = value - cost;
      const pnlPct    = cost > 0 ? (pnl / cost) * 100 : 0;

      return {
        ...h,
        currentPrice: price,
        change24h,
        currentValue: value,
        pnl,
        pnlPct,
      };
    });
  },

  /**
   * Portfolio-level summary (total value, total PnL, etc.)
   * @param {EnrichedHolding[]} enriched
   * @param {number}            cashBalance
   */
  getSummary(enriched, cashBalance = 0) {
    const totalInvested = enriched.reduce((s, h) => s + h.totalCost,    0);
    const totalValue    = enriched.reduce((s, h) => s + h.currentValue, 0);
    const totalPnl      = totalValue - totalInvested;
    const totalPnlPct   = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;
    const netWorth      = totalValue + cashBalance;

    return { totalInvested, totalValue, totalPnl, totalPnlPct, cashBalance, netWorth };
  },

  /**
   * Allocation breakdown (% of portfolio per coin).
   * @param {EnrichedHolding[]} enriched
   */
  getAllocation(enriched) {
    const total = enriched.reduce((s, h) => s + h.currentValue, 0);
    if (total === 0) return [];
    return enriched.map(h => ({
      coinId: h.coinId,
      symbol: h.symbol,
      name:   h.name,
      value:  h.currentValue,
      pct:    (h.currentValue / total) * 100,
    }));
  },
};
