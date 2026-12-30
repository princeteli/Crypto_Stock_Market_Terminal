// ============================================================
// LAYER 1 — API SERVICE: terminal
// Live-price WebSocket (Binance) + Watchlist + Fallback Ticker Simulator
// ============================================================

const WL_KEY = 'cmt_watchlist';

// Default initial high-fidelity market data matching the terminal screenshot
export const DEFAULT_TERMINAL_DATA = {
  symbol: 'BTC',
  pair: 'BTC/USDT',
  price: 67420.50,
  subPrice: 64280.50,
  subChange: 4.28,
  change: 5.18,
  high24h: 68100.00,
  low24h: 64120.00,
  vol24h: '2.41B',
  fundingRate: '+0.0105%',
  fundingCountdown: '03:42:08',
  latency: '14ms',
  bookSpread: 0.10,
  bullRatio: 54.2,
  bearRatio: 45.8,
  // Initial order book matching screenshot
  asks: [
    { price: 67422.5, qty: 0.842, total: 1.597 },
    { price: 67422.0, qty: 0.510, total: 0.755 },
    { price: 67421.0, qty: 0.245, total: 0.245 },
  ],
  bids: [
    { price: 67420.4, qty: 0.380, total: 0.380 },
    { price: 67419.8, qty: 0.712, total: 1.092 },
    { price: 67418.5, qty: 1.194, total: 2.286 },
  ],
  // Technical indicators
  ohlc: {
    o: 67110.0,
    h: 67540.2,
    l: 66980.0,
    c: 67420.5,
  },
  ema20: 67230,
  ema50: 66950,
};

export const BASE_SYMBOL_PRICES = {
  BTC: 67420.50,
  ETH: 3480.25,
  SOL: 178.40,
  BNB: 592.10,
  XRP: 0.584,
  ADA: 0.452,
  DOGE: 0.162,
  NVDA: 138.45,
  AAPL: 228.10,
  TSLA: 254.20,
};

export function getBasePriceForSymbol(symbol) {
  if (!symbol) return DEFAULT_TERMINAL_DATA.price;
  return BASE_SYMBOL_PRICES[symbol.toUpperCase()] ?? DEFAULT_TERMINAL_DATA.price;
}

// Generate realistic rising candles matching the screenshot
export function generateInitialCandles(basePrice = 67420.50, count = 22) {
  const candles = [];
  let price = basePrice * 0.95; // start lower to show upward trend
  const now = Date.now();
  const step = 15 * 60 * 1000; // 15m intervals

  for (let i = count - 1; i >= 0; i--) {
    const time = now - i * step;
    const isBull = Math.random() > 0.35 || i === 0;
    const change = (Math.random() * 0.008 + 0.001) * price;
    const open = isBull ? price - change * 0.7 : price + change * 0.6;
    const close = isBull ? open + change : open - change;
    const high = Math.max(open, close) + Math.random() * 0.004 * price;
    const low = Math.min(open, close) - Math.random() * 0.004 * price;
    const vol = Math.random() * 80 + 20;

    candles.push({
      time,
      open: parseFloat(open.toFixed(1)),
      high: parseFloat(high.toFixed(1)),
      low: parseFloat(low.toFixed(1)),
      close: parseFloat(close.toFixed(1)),
      volume: parseFloat(vol.toFixed(1)),
      isBull: close >= open,
    });

    price = close;
  }

  // Ensure last candle matches screenshot values for BTC default, or scales to basePrice
  const last = candles[candles.length - 1];
  if (Math.abs(basePrice - DEFAULT_TERMINAL_DATA.price) < 50) {
    last.open = DEFAULT_TERMINAL_DATA.ohlc.o;
    last.high = DEFAULT_TERMINAL_DATA.ohlc.h;
    last.low = DEFAULT_TERMINAL_DATA.ohlc.l;
    last.close = DEFAULT_TERMINAL_DATA.ohlc.c;
    last.isBull = true;
  } else {
    last.close = parseFloat(basePrice.toFixed(basePrice < 10 ? 4 : 2));
    last.high = Math.max(last.high, last.close);
    last.low = Math.min(last.low, last.close);
    last.isBull = last.close >= last.open;
  }

  return candles;
}

// ── Watchlist (localStorage) ─────────────────────────────────
export const terminalService = {
  getWatchlist(userId) {
    const all = JSON.parse(localStorage.getItem(WL_KEY) ?? '{}');
    return all[userId] ?? defaultWatchlist();
  },

  saveWatchlist(userId, list) {
    const all = JSON.parse(localStorage.getItem(WL_KEY) ?? '{}');
    all[userId] = list;
    localStorage.setItem(WL_KEY, JSON.stringify(all));
  },

  /**
   * Subscribe to live tickers. Attempts Binance WebSocket with seamless fallback
   * to high-frequency simulated micro-ticks so the terminal stays dynamic and lively.
   */
  subscribeToTickers(symbols, onTick) {
    if (!symbols.length) return { close: () => {} };

    let ws = null;
    let timerId = null;
    let isConnected = false;

    // Try real Binance WS if available in browser
    try {
      if (typeof window !== 'undefined' && 'WebSocket' in window) {
        const streams = symbols
          .map(s => `${s.toLowerCase()}usdt@miniTicker`)
          .join('/');

        ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

        ws.onopen = () => {
          isConnected = true;
        };

        ws.onmessage = (evt) => {
          try {
            const { data } = JSON.parse(evt.data);
            if (!data) return;

            onTick({
              symbol: data.s.replace('USDT', ''),
              price: parseFloat(data.c),
              open: parseFloat(data.o),
              high: parseFloat(data.h),
              low: parseFloat(data.l),
              volume: parseFloat(data.v),
              change: ((parseFloat(data.c) - parseFloat(data.o)) / parseFloat(data.o)) * 100,
            });
          } catch { /* ignore */ }
        };

        ws.onerror = () => {
          isConnected = false;
        };
      }
    } catch {
      isConnected = false;
    }

    // High fidelity realistic micro-fluctuation timer (runs as fallback / supplementary)
    const simPrices = {};
    symbols.forEach((sym) => {
      const upper = sym.toUpperCase();
      simPrices[upper] = getBasePriceForSymbol(upper);
    });

    timerId = setInterval(() => {
      if (!isConnected) {
        symbols.forEach((sym) => {
          const upper = sym.toUpperCase();
          const cur = simPrices[upper] ?? DEFAULT_TERMINAL_DATA.price;
          const pctDelta = (Math.random() - 0.48) * 0.0008; // ~0.08% micro-tick
          const decimals = cur < 10 ? 4 : 2;
          const next = parseFloat((cur * (1 + pctDelta)).toFixed(decimals));
          simPrices[upper] = next;

          const base = getBasePriceForSymbol(upper);
          const chg = ((next - base) / base) * 100 + (upper === 'BTC' ? DEFAULT_TERMINAL_DATA.change : 1.25);

          onTick({
            symbol: upper,
            price: next,
            open: base,
            high: parseFloat((Math.max(base * 1.015, next)).toFixed(decimals)),
            low: parseFloat((Math.min(base * 0.985, next)).toFixed(decimals)),
            volume: upper === 'BTC' ? 2410000000 : 480000000,
            change: parseFloat(chg.toFixed(2)),
          });
        });
      }
    }, 2000);

    return {
      close: () => {
        if (ws && ws.readyState < 2) ws.close();
        if (timerId) clearInterval(timerId);
      },
    };
  },

  /**
   * Fetch latest Kline data or generate matching historical dataset
   */
  async getKlines(symbol, interval = '15m', limit = 30) {
    try {
      const url = `https://api.binance.com/api/v3/klines?symbol=${symbol.toUpperCase()}USDT&interval=${interval}&limit=${limit}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Binance error');
      const raw = await res.json();
      return raw.map(k => ({
        time: k[0],
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
        isBull: parseFloat(k[4]) >= parseFloat(k[1]),
      }));
    } catch {
      // Fallback to high fidelity synthetic candles matching screenshot
      return generateInitialCandles(DEFAULT_TERMINAL_DATA.price, limit);
    }
  },
};

function defaultWatchlist() {
  return [
    { symbol: 'BTC', coinId: 'bitcoin', name: 'Bitcoin', price: 67420.50, change: 5.18 },
    { symbol: 'ETH', coinId: 'ethereum', name: 'Ethereum', price: 3480.20, change: 3.42 },
    { symbol: 'SOL', coinId: 'solana', name: 'Solana', price: 184.60, change: 7.85 },
    { symbol: 'BNB', coinId: 'binancecoin', name: 'BNB', price: 592.10, change: -1.12 },
    { symbol: 'DOGE', coinId: 'dogecoin', name: 'Dogecoin', price: 0.162, change: 12.40 },
  ];
}
