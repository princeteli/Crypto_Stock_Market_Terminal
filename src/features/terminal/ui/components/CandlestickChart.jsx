// ============================================================
// LAYER 4 — UI: CandlestickChart Component
// High-fidelity SVG crypto candlestick chart with EMA20, EMA50,
// OHLC ticker, volume histogram, and current price indicator pill.
// ============================================================
import { useState, useMemo, useEffect } from 'react';
import { generateInitialCandles, DEFAULT_TERMINAL_DATA, getBasePriceForSymbol } from '../../api/terminalService';

const TIMEFRAMES = ['1s', '1m', '15m', '1H', '4H', '1D', 'Depth'];

export default function CandlestickChart({ currentPrice, selectedCoin, activeTimeframe = '15m', onTimeframeChange }) {
  const initialBase = currentPrice || getBasePriceForSymbol(selectedCoin?.symbol);
  const [candles, setCandles] = useState(() => generateInitialCandles(initialBase, 24));
  const [hoveredCandle, setHoveredCandle] = useState(null);
  const [showEma, setShowEma] = useState(true);
  const [showBoll, setShowBoll] = useState(false);
  const [selectedTf, setSelectedTf] = useState(activeTimeframe);

  // Regenerate candles when selected coin changes
  useEffect(() => {
    const base = currentPrice || getBasePriceForSymbol(selectedCoin?.symbol);
    setCandles(generateInitialCandles(base, 24));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCoin?.symbol]);

  // Update last candle when live currentPrice updates
  useEffect(() => {
    if (!currentPrice) return;
    setCandles(prev => {
      if (!prev.length) return prev;
      const next = [...prev];
      const last = { ...next[next.length - 1] };
      last.close = currentPrice;
      last.high = Math.max(last.high, currentPrice);
      last.low = Math.min(last.low, currentPrice);
      last.isBull = last.close >= last.open;
      next[next.length - 1] = last;
      return next;
    });
  }, [currentPrice]);

  const handleTfClick = (tf) => {
    setSelectedTf(tf);
    if (onTimeframeChange) onTimeframeChange(tf);
    setCandles(generateInitialCandles(currentPrice || DEFAULT_TERMINAL_DATA.price, 24));
  };

  // Dimensions & Scale Calculations
  const chartMetrics = useMemo(() => {
    if (!candles.length) return null;

    const W = 640;
    const H = 220; // main candle area
    const VolH = 45; // volume area at bottom
    const TotalH = H + VolH + 10;

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    let maxVol = 0;

    candles.forEach(c => {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
      if (c.volume > maxVol) maxVol = c.volume;
    });

    // Add 4% padding top & bottom
    const pricePad = (maxPrice - minPrice) * 0.05 || 10;
    const priceMin = minPrice - pricePad;
    const priceMax = maxPrice + pricePad;
    const priceRange = priceMax - priceMin || 1;

    const candleCount = candles.length;
    const colW = W / candleCount;
    const candleW = Math.max(colW * 0.58, 6);

    const getY = (val) => H - ((val - priceMin) / priceRange) * H;

    // Calculate EMA values
    const ema20Points = [];
    const ema50Points = [];

    let ema20 = candles[0].close;
    let ema50 = candles[0].close * 0.995;
    const k20 = 2 / (20 + 1);
    const k50 = 2 / (50 + 1);

    const candleData = candles.map((c, i) => {
      const cx = i * colW + colW / 2;
      const openY = getY(c.open);
      const closeY = getY(c.close);
      const highY = getY(c.high);
      const lowY = getY(c.low);
      const bodyTop = Math.min(openY, closeY);
      const bodyH = Math.max(Math.abs(closeY - openY), 2);

      // Volume bar
      const volH = (c.volume / (maxVol || 1)) * VolH;
      const volY = TotalH - volH;

      ema20 = c.close * k20 + ema20 * (1 - k20);
      ema50 = c.close * k50 + ema50 * (1 - k50);

      ema20Points.push(`${cx},${getY(ema20)}`);
      ema50Points.push(`${cx},${getY(ema50)}`);

      return {
        ...c,
        cx,
        openY,
        closeY,
        highY,
        lowY,
        bodyTop,
        bodyH,
        volY,
        volH,
        candleW,
      };
    });

    const lastCandle = candles[candles.length - 1];
    const lastPriceY = getY(lastCandle.close);

    return {
      W,
      H,
      TotalH,
      candleData,
      ema20Points: ema20Points.join(' '),
      ema50Points: ema50Points.join(' '),
      lastPriceY,
      lastCandle,
      latestEma20: Math.round(ema20),
      latestEma50: Math.round(ema50),
    };
  }, [candles]);

  const activeCandle = hoveredCandle || chartMetrics?.lastCandle || DEFAULT_TERMINAL_DATA.ohlc;
  const ohlc = activeCandle ? {
    o: (activeCandle.open ?? DEFAULT_TERMINAL_DATA.ohlc.o).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    h: (activeCandle.high ?? DEFAULT_TERMINAL_DATA.ohlc.h).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    l: (activeCandle.low ?? DEFAULT_TERMINAL_DATA.ohlc.l).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    c: (activeCandle.close ?? DEFAULT_TERMINAL_DATA.ohlc.c).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  } : DEFAULT_TERMINAL_DATA.ohlc;

  return (
    <div className="w-full bg-[#0B0E14] select-none">
      {/* ── Timeframe & Indicator Selector Bar ────────────────── */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#161B26] text-xs">
        {/* Timeframes */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {TIMEFRAMES.map((tf) => {
            const active = selectedTf === tf;
            return (
              <button
                key={tf}
                onClick={() => handleTfClick(tf)}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all text-xs whitespace-nowrap
                  ${active
                    ? 'bg-[#182330] text-[#25F497] shadow-sm'
                    : 'text-[#64748B] hover:text-[#94A3B8] hover:bg-[#121620]'
                  }`}
              >
                {tf}
              </button>
            );
          })}
        </div>

        {/* Indicators & Fullscreen */}
        <div className="flex items-center gap-2 pl-2">
          <button
            onClick={() => setShowEma(!showEma)}
            className={`text-xs font-bold px-1.5 py-0.5 rounded transition-colors
              ${showEma ? 'text-[#25F497]' : 'text-[#475569] hover:text-[#94A3B8]'}`}
          >
            EMA
          </button>
          <button
            onClick={() => setShowBoll(!showBoll)}
            className={`text-xs font-bold px-1.5 py-0.5 rounded transition-colors
              ${showBoll ? 'text-[#38BDF8]' : 'text-[#475569] hover:text-[#94A3B8]'}`}
          >
            BOLL
          </button>
          <button
            className="text-[#64748B] hover:text-white p-1 rounded transition-colors ml-1"
            title="Fullscreen Chart"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Top OHLC & Indicator Values Bar ───────────────────── */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1 text-[11px] font-mono flex-wrap gap-y-1">
        <div className="flex items-center gap-2.5 text-[#94A3B8] overflow-x-auto scrollbar-none">
          <span>O: <strong className="text-white font-medium">{ohlc.o}</strong></span>
          <span>H: <strong className="text-[#25F497] font-medium">{ohlc.h}</strong></span>
          <span>L: <strong className="text-[#FF6871] font-medium">{ohlc.l}</strong></span>
          <span>C: <strong className="text-[#25F497] font-medium">{ohlc.c}</strong></span>
        </div>

        {showEma && (
          <div className="flex items-center gap-2 text-[10px]">
            <span className="text-[#FACC15]">EMA20: <strong className="font-semibold">{chartMetrics?.latestEma20 ?? 67230}</strong></span>
            <span className="text-[#A78BFA]">EMA50: <strong className="font-semibold">{chartMetrics?.latestEma50 ?? 66950}</strong></span>
          </div>
        )}
      </div>

      {/* ── SVG Candlestick Canvas ────────────────────────────── */}
      <div className="relative w-full h-[250px] sm:h-[280px] px-1 overflow-hidden">
        {chartMetrics && (
          <svg
            viewBox={`0 0 ${chartMetrics.W} ${chartMetrics.TotalH}`}
            className="w-full h-full"
            preserveAspectRatio="none"
            onMouseLeave={() => setHoveredCandle(null)}
          >
            <defs>
              {/* Subtle background grid */}
              <pattern id="chartGrid" width="80" height="40" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 0 40" fill="none" stroke="#161B26" strokeWidth="0.8" />
              </pattern>
            </defs>

            <rect width={chartMetrics.W} height={chartMetrics.TotalH} fill="url(#chartGrid)" />

            {/* Separator line between Candlestick and Volume */}
            <line
              x1="0"
              y1={chartMetrics.H + 5}
              x2={chartMetrics.W}
              y2={chartMetrics.H + 5}
              stroke="#1A2232"
              strokeDasharray="2 2"
              strokeWidth="1"
            />

            {/* Volume Bars at Bottom */}
            {chartMetrics.candleData.map((c, i) => (
              <rect
                key={`vol-${i}`}
                x={c.cx - c.candleW / 2}
                y={c.volY}
                width={c.candleW}
                height={c.volH}
                fill={c.isBull ? '#25F497' : '#FF6871'}
                opacity={c.isBull ? '0.75' : '0.55'}
                rx="1"
              />
            ))}

            {/* Candlestick Wicks & Bodies */}
            {chartMetrics.candleData.map((c, i) => {
              const color = c.isBull ? '#25F497' : '#FF6871';
              return (
                <g
                  key={`candle-${i}`}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  onMouseEnter={() => setHoveredCandle(c)}
                >
                  {/* Top & Bottom Wick */}
                  <line
                    x1={c.cx}
                    y1={c.highY}
                    x2={c.cx}
                    y2={c.lowY}
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  {/* Candle Body */}
                  <rect
                    x={c.cx - c.candleW / 2}
                    y={c.bodyTop}
                    width={c.candleW}
                    height={c.bodyH}
                    fill={color}
                    rx="1.5"
                  />
                </g>
              );
            })}

            {/* EMA20 (Yellow) & EMA50 (Purple) lines */}
            {showEma && (
              <>
                <polyline
                  points={chartMetrics.ema50Points}
                  fill="none"
                  stroke="#A78BFA"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <polyline
                  points={chartMetrics.ema20Points}
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Current Price Line */}
            <line
              x1="0"
              y1={chartMetrics.lastPriceY}
              x2={chartMetrics.W}
              y2={chartMetrics.lastPriceY}
              stroke="#22D3EE"
              strokeDasharray="3 3"
              strokeWidth="1"
              opacity="0.85"
            />
          </svg>
        )}

        {/* Floating Current Price Tag on Right Axis */}
        {chartMetrics && (
          <div
            className="absolute right-1 transform -translate-y-1/2 pointer-events-none z-10"
            style={{
              top: `${(chartMetrics.lastPriceY / chartMetrics.TotalH) * 100}%`,
            }}
          >
            <div className="bg-[#00E5FF] text-[#0A0D14] text-[10px] font-bold font-mono px-1.5 py-0.5 rounded shadow-md">
              {(currentPrice || DEFAULT_TERMINAL_DATA.price).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
