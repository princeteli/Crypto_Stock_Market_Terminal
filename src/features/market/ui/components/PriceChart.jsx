// ============================================================
// LAYER 4 — UI: PriceChart — SVG sparkline chart
// ============================================================
import { useMemo, useState } from 'react';

const INTERVALS = ['1', '7', '30', '90', '365'];

export default function PriceChart({ coin, chartData, loading, onIntervalChange, interval }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const { points, min, max, pct, firstPrice, lastPrice } = useMemo(() => {
    if (!chartData?.prices?.length) return { points: '', min: 0, max: 0, pct: 0, firstPrice: 0, lastPrice: 0 };
    const prices = chartData.prices.map(p => p[1]);
    const min    = Math.min(...prices);
    const max    = Math.max(...prices);
    const range  = max - min || 1;
    const W = 1000, H = 220;
    const pts = prices.map((v, i) =>
      `${(i / (prices.length - 1)) * W},${H - ((v - min) / range) * (H - 20) - 10}`
    ).join(' ');
    const pct  = ((prices.at(-1) - prices[0]) / prices[0]) * 100;
    return { points: pts, min, max, pct, firstPrice: prices[0], lastPrice: prices.at(-1) };
  }, [chartData]);

  const up = pct >= 0;
  const color = up ? '#4ade80' : '#f87171';

  return (
    <div className="bg-[#111318] rounded-xl border border-slate-800 p-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          {coin && (
            <div className="flex items-center gap-2">
              <img src={coin.image} alt={coin.symbol} className="w-7 h-7 rounded-full" />
              <span className="text-white font-semibold">{coin.name}</span>
              <span className="text-slate-500 text-sm">{coin.symbol?.toUpperCase()}/USD</span>
            </div>
          )}
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-2xl font-bold text-white font-mono">
              ${lastPrice ? new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(lastPrice) : '—'}
            </span>
            <span className={`text-sm font-semibold ${up ? 'text-green-400' : 'text-red-400'}`}>
              {up ? '+' : ''}{pct.toFixed(2)}%
            </span>
          </div>
        </div>
        {/* Interval selector */}
        <div className="flex gap-1">
          {INTERVALS.map(d => (
            <button
              key={d}
              onClick={() => onIntervalChange(d)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors
                ${interval === d
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
            >
              {d === '1' ? '1D' : d === '7' ? '1W' : d === '30' ? '1M' : d === '90' ? '3M' : '1Y'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="relative h-56">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !chartData ? (
          <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-sm">
            Select a coin to view chart
          </div>
        ) : (
          <svg viewBox="0 0 1000 240" className="w-full h-full" preserveAspectRatio="none">
            {/* Fill gradient */}
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.2" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Area fill */}
            {chartData?.prices && (
              <polygon
                points={`0,240 ${points} 1000,240`}
                fill="url(#chartGrad)"
              />
            )}
            {/* Line */}
            <polyline
              points={points}
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {/* Price range */}
      {chartData && (
        <div className="flex justify-between mt-2 text-xs text-slate-600">
          <span>Low: ${min.toFixed(2)}</span>
          <span>High: ${max.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}
