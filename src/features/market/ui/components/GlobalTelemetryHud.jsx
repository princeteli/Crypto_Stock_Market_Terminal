// ============================================================
// LAYER 4 — UI: GlobalTelemetryHud Component
// Displays Macro Market Telemetry: Global Cap, 24h Volume,
// BTC Dominance progress bar, and Fear & Greed sentiment dial.
// ============================================================

export default function GlobalTelemetryHud({ globalStats }) {
  // Use live stats from CoinGecko if available, or template defaults
  const totalCap = globalStats?.total_market_cap?.usd
    ? (globalStats.total_market_cap.usd / 1e12).toFixed(2)
    : '2.68';

  const totalVol = globalStats?.total_volume?.usd
    ? (globalStats.total_volume.usd / 1e9).toFixed(1)
    : '98.4';

  const btcDom = globalStats?.market_cap_percentage?.btc
    ? globalStats.market_cap_percentage.btc.toFixed(1)
    : '54.8';

  const fearGreedScore = 76;
  const sentimentLabel = 'Greed';

  return (
    <div className="w-full bg-[#191b23] rounded-xl p-3 sm:p-3.5 shadow-sm border border-[#272a32]/60 select-none">
      {/* ── Top HUD Header ────────────────────────────────────── */}
      <div className="flex items-center justify-between pb-2 mb-2 bg-[#1d1f27]/50 px-2.5 py-1 rounded border border-[#272a32]/40">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#05e777] animate-pulse" />
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#b9cacb]">
            Global Telemetry HUD
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#00dce6] font-semibold">
          SYNC 0.4s
        </span>
      </div>

      {/* ── 3-Column Metrics Grid ──────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
        {/* Metric 1: Global Market Cap */}
        <div className="flex flex-col bg-[#272a32]/60 rounded-lg p-2 sm:p-2.5 border border-[#32353d]/40">
          <span className="text-[11px] text-[#b9cacb] truncate font-medium">Global Cap</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-sm sm:text-base font-bold font-mono text-[#e1e2ec]">
              ${totalCap}T
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#7dffa2] font-semibold flex items-center mt-0.5">
            <span className="material-symbols-outlined text-[10px] leading-none">arrow_drop_up</span>
            +3.4%
          </span>
        </div>

        {/* Metric 2: 24h Vol & BTC Dominance */}
        <div className="flex flex-col bg-[#272a32]/60 rounded-lg p-2 sm:p-2.5 border border-[#32353d]/40">
          <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-mono">
            <span className="text-[#b9cacb]">24h Vol</span>
            <span className="text-[#e1e2ec] font-semibold">${totalVol}B</span>
          </div>
          <div className="flex justify-between items-center mt-1 text-[10px] sm:text-[11px] font-mono">
            <span className="text-[#b9cacb]">BTC Dom</span>
            <span className="text-[#00dce6] font-semibold">{btcDom}%</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-[#32353d] h-1 rounded-full overflow-hidden mt-1.5">
            <div
              className="bg-[#00f2fe] h-full rounded-full transition-all duration-500 shadow-[0_0_6px_rgba(0,242,254,0.5)]"
              style={{ width: `${Math.min(parseFloat(btcDom), 100)}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Fear & Greed Radial Dial */}
        <div className="flex items-center gap-2.5 bg-[#272a32]/60 rounded-lg p-2 sm:p-2.5 border border-[#32353d]/40">
          <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
            <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-[#32353d] stroke-current"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeWidth="3.5"
              />
              <path
                className="text-[#7dffa2] stroke-current"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeDasharray={`${fearGreedScore}, 100`}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-bold text-[#7dffa2]">
              {fearGreedScore}
            </span>
          </div>

          <div className="flex flex-col min-w-0">
            <span className="text-[10px] leading-tight text-[#b9cacb] font-medium">Sentiment</span>
            <span className="text-[11px] font-bold text-[#7dffa2] truncate font-sans">
              {sentimentLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
