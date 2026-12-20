// ============================================================
// LAYER 4 — UI: BookTelemetryHud Component
// Displays Level 2 matching engine sub-header: Mark Price,
// Index Price, and 24h Spread matrix.
// ============================================================

export default function BookTelemetryHud({
  symbol = 'BTC/USDT',
  type = 'PERP',
  markPrice = 67420.50,
  indexPrice = 67418.10,
  spread24h = '0.01 (0.001%)',
}) {
  return (
    <section className="flex flex-col gap-1.5 bg-[#191b23] p-3 sm:p-3.5 rounded-xl shadow-sm border border-[#272a32]/60 select-none">
      {/* ── Top Row: Symbol + Badge + Match Engine Indicator ──── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm sm:text-base text-[#e1e2ec] tracking-tight">
            {symbol}
          </span>
          <span className="bg-[#1d1f27] px-1.5 py-0.5 rounded font-mono text-[9px] sm:text-[10px] text-[#00f2fe] font-bold tracking-wider border border-[#00f2fe]/20">
            {type}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2] shadow-[0_0_6px_rgba(125,255,162,0.8)] animate-pulse" />
          <span className="font-mono text-[9px] sm:text-[10px] text-[#7dffa2] font-semibold tracking-wider uppercase">
            Match Engine L2
          </span>
        </div>
      </div>

      {/* ── Ticker Metrics Matrix (3 Columns) ─────────────────── */}
      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#272a32]/40">
        <div className="flex flex-col">
          <span className="text-[10px] font-semibold text-[#b9cacb] uppercase tracking-wider">
            Mark Price
          </span>
          <span className="font-mono text-xs sm:text-sm font-bold text-[#e1e2ec] mt-0.5">
            ${markPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] font-semibold text-[#b9cacb] uppercase tracking-wider">
            Index Price
          </span>
          <span className="font-mono text-xs sm:text-sm font-semibold text-[#b9cacb] mt-0.5">
            ${indexPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-[10px] font-semibold text-[#b9cacb] uppercase tracking-wider">
            24h Spread
          </span>
          <span className="font-mono text-xs sm:text-sm font-bold text-[#7dffa2] mt-0.5">
            {spread24h}
          </span>
        </div>
      </div>
    </section>
  );
}
