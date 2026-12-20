// ============================================================
// LAYER 4 — UI: CoinCard component
// ============================================================
const fmt = (n, dec = 2) =>
  n == null ? '—' : new Intl.NumberFormat('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);

const fmtUSD = (n) =>
  n == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(n);

export default function CoinCard({ coin, onClick, selected }) {
  const up = coin.price_change_percentage_24h >= 0;
  return (
    <button
      onClick={() => onClick(coin)}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-150 hover:border-blue-500/50 hover:bg-[#1a1f2e]
        ${selected ? 'border-blue-500 bg-[#1a1f2e]' : 'border-slate-800 bg-[#111318]'}`}
    >
      <div className="flex items-center gap-3">
        <img src={coin.image} alt={coin.symbol} className="w-8 h-8 rounded-full" loading="lazy" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white">{coin.symbol?.toUpperCase()}</span>
            <span className={`text-sm font-bold ${up ? 'text-green-400' : 'text-red-400'}`}>
              ${fmt(coin.current_price)}
            </span>
          </div>
          <div className="flex items-center justify-between mt-0.5">
            <span className="text-xs text-slate-500 truncate">{coin.name}</span>
            <span className={`text-xs font-medium ${up ? 'text-green-400' : 'text-red-400'}`}>
              {up ? '+' : ''}{fmt(coin.price_change_percentage_24h)}%
            </span>
          </div>
        </div>
      </div>
      {/* Sparkline */}
      {coin.sparkline_in_7d?.price && (
        <div className="mt-3 h-10">
          <SparkLine data={coin.sparkline_in_7d.price} up={up} />
        </div>
      )}
      <div className="flex justify-between mt-2">
        <span className="text-xs text-slate-600">Vol</span>
        <span className="text-xs text-slate-400">{fmtUSD(coin.total_volume)}</span>
      </div>
    </button>
  );
}

function SparkLine({ data, up }) {
  const pts = data.slice(-40);
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;
  const W = 200, H = 40;
  const points = pts.map((v, i) =>
    `${(i / (pts.length - 1)) * W},${H - ((v - min) / range) * H}`
  ).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={up ? '#4ade80' : '#f87171'}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
