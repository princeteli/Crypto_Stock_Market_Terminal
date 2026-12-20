// ============================================================
// LAYER 1 — API SERVICE: market
// Fetches crypto market data from CoinGecko (free, no key)
// ============================================================

const BASE = 'https://api.coingecko.com/api/v3';

async function get(endpoint, params = {}) {
  const url = new URL(`${BASE}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Market API error: ${res.status} ${res.statusText}`);
  return res.json();
}

export const marketService = {
  /**
   * Top N coins by market cap.
   * @param {number} limit
   * @param {string} currency
   */
  async getTopCoins(limit = 50, currency = 'usd') {
    return get('/coins/markets', {
      vs_currency:          currency,
      order:                'market_cap_desc',
      per_page:             limit,
      page:                 1,
      sparkline:            true,
      price_change_percentage: '1h,24h,7d',
    });
  },

  /**
   * Full coin detail (description, links, market data).
   * @param {string} id  CoinGecko coin id e.g. "bitcoin"
   */
  async getCoinById(id) {
    return get(`/coins/${id}`, {
      localization:   false,
      tickers:        false,
      market_data:    true,
      community_data: false,
      developer_data: false,
      sparkline:      true,
    });
  },

  /**
   * Historical price chart data for a coin.
   * @param {string} id
   * @param {number} days
   * @param {string} currency
   */
  async getMarketChart(id, days = 7, currency = 'usd') {
    return get(`/coins/${id}/market_chart`, {
      vs_currency: currency,
      days,
      interval:    days <= 1 ? 'hourly' : 'daily',
    });
  },

  /**
   * Search coins/exchanges/categories.
   * @param {string} query
   */
  async searchCoins(query) {
    return get('/search', { query });
  },

  /**
   * Global crypto market stats (total market cap, dominance etc.)
   */
  async getGlobalStats() {
    return get('/global');
  },

  /**
   * Simple price lookup for one or more coin IDs.
   * @param {string[]} ids
   * @param {string}   currency
   */
  async getPrices(ids, currency = 'usd') {
    return get('/simple/price', {
      ids:               ids.join(','),
      vs_currencies:     currency,
      include_24hr_change: true,
    });
  },

  /**
   * Trending coins (last 24 h).
   */
  async getTrending() {
    return get('/search/trending');
  },
};
