// ============================================================
// LAYER 4 — UI: AssetCard Component
// High-tech Crypto & Stock Asset Ticker Card matching the template:
// Icon symbol, pair badge, 24h volume, sparkline, and change badge.
// ============================================================

export default function AssetCard({ asset, onSelect, isSelected }) {
  const isUp = asset.change >= 0;

  return (
    <div
      onClick={() => onSelect(asset)}
      className={`relative bg-[#191b23] active:bg-[#1d1f27] hover:bg-[#1d1f27] rounded-xl p-3 sm:p-3.5 flex items-center justify-between overflow-hidden cursor-pointer group transition-all border
        ${isSelected
          ? 'border-[#00f2fe] bg-[#1d1f27]/90 shadow-[0_0_12px_rgba(0,242,254,0.15)]'
          : 'border-[#272a32]/60 hover:border-[#32353d]'
        }`}
    >
      {/* ── Left: Icon + Ticker + Subtitle + Volume ───────────── */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {/* Token / Asset Logo or Avatar */}
        <div
          className={`w-8 h-8 rounded-lg bg-[#32353d] flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 transition-transform group-hover:scale-105
            ${asset.badgeColor || (isUp ? 'text-[#7dffa2]' : 'text-[#ffb4ab]')}`}
        >
          {asset.iconImg ? (
            <img src={asset.iconImg} alt={asset.symbol} className="w-5 h-5 rounded-full" />
          ) : (
            asset.iconText || asset.symbol.slice(0, 2).toUpperCase()
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-xs sm:text-sm text-[#e1e2ec] truncate">
              {asset.symbol}
              {asset.pairSuffix && (
                <span className="text-[#b9cacb] text-[10px] sm:text-xs font-normal">
                  {asset.pairSuffix}
                </span>
              )}
            </span>

            {/* Tag Badge (L1, STOCK, HOT, etc.) */}
            {asset.tag && (
              <span
                className={`px-1 py-0.2 rounded font-mono text-[9px] font-bold flex items-center gap-0.5
                  ${asset.tag === 'HOT'
                    ? 'bg-[#00f2fe] text-[#002022]'
                    : asset.tag === 'STOCK'
                    ? 'bg-[#272a32] text-[#00dce6]'
                    : 'bg-[#32353d] text-[#b9cacb]'
                  }`}
              >
                {asset.tag === 'HOT' && (
                  <span className="material-symbols-outlined text-[10px] leading-none">rocket_launch</span>
                )}
                {asset.tag}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-[#b9cacb]">
            <span className="truncate max-w-[80px] sm:max-w-[120px]">{asset.name}</span>
            <span className="text-[#b9cacb]/40">•</span>
            <span className="font-mono text-[#b9cacb]">${asset.volume}</span>
          </div>
        </div>
      </div>

      {/* ── Center: Mini Sparkline Graphic ────────────────────── */}
      <div className="w-16 sm:w-20 h-6 shrink-0 flex items-center justify-center mx-2">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 80 24">
          <polyline
            fill="none"
            points={asset.sparklinePoints || (isUp ? '0,20 12,18 22,14 34,16 48,9 60,11 80,3' : '0,4 20,6 35,13 52,11 68,19 80,21')}
            stroke={isUp ? (asset.tag === 'HOT' ? '#00f2fe' : '#7dffa2') : '#ffb4ab'}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
          <circle
            cx="80"
            cy={isUp ? (asset.tag === 'HOT' ? 1 : 3) : 21}
            r={asset.tag === 'HOT' ? 2.5 : 2}
            fill={isUp ? (asset.tag === 'HOT' ? '#00f2fe' : '#7dffa2') : '#ffb4ab'}
            className={asset.tag === 'HOT' ? 'animate-ping' : ''}
          />
        </svg>
      </div>

      {/* ── Right: Numeric Price & Dynamic Change Badge ───────── */}
      <div className="flex flex-col items-end shrink-0 pl-1 sm:pl-2">
        <span className="font-mono font-bold text-xs sm:text-sm text-[#e1e2ec]">
          ${asset.price.toLocaleString('en-US', { minimumFractionDigits: asset.price < 1 ? 4 : 2, maximumFractionDigits: asset.price < 1 ? 4 : 2 })}
        </span>

        <div
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold mt-0.5
            ${isUp
              ? 'bg-[#05e777]/20 text-[#7dffa2]'
              : 'bg-[#ffb4ab]/15 text-[#ffb4ab]'
            }`}
        >
          <span className="material-symbols-outlined text-[11px] leading-none">
            {isUp ? 'arrow_drop_up' : 'arrow_drop_down'}
          </span>
          <span>
            {isUp ? '+' : ''}{asset.change.toFixed(2)}%
          </span>
        </div>
      </div>
    </div>
  );
}
