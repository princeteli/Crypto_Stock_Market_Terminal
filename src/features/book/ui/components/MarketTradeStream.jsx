// ============================================================
// LAYER 4 — UI: MarketTradeStream Component
// Real-Time Market Trade Stream (Tape) with live trade feed
// ============================================================

export default function MarketTradeStream({ trades = [] }) {
  return (
    <section className="flex flex-col bg-[#191b23] rounded-xl overflow-hidden shadow-sm border border-[#272a32]/60 select-none">
      {/* ── Tape Header ───────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-[#0b0e15] border-b border-[#272a32]/40">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[#00f2fe] text-[16px]">stream</span>
          <span className="font-bold text-xs sm:text-sm text-[#e1e2ec] tracking-tight">
            Market Stream
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#7dffa2] shadow-[0_0_8px_rgba(125,255,162,0.9)] animate-pulse" />
          <span className="font-mono text-[9px] sm:text-[10px] text-[#b9cacb] font-bold tracking-wider uppercase">
            Tape Live
          </span>
        </div>
      </div>

      {/* ── Tape Columns ──────────────────────────────────────── */}
      <div className="grid grid-cols-4 px-3 sm:px-4 py-1.5 bg-[#0b0e15]/60 text-[10px] sm:text-[11px] font-semibold text-[#b9cacb] uppercase tracking-wider">
        <span>Time</span>
        <span className="text-right">Price</span>
        <span className="text-right">Amount</span>
        <span className="text-right">Side</span>
      </div>

      {/* ── Dynamic Ticker Tape Feed ─────────────────────────── */}
      <div className="flex flex-col divide-y-0 text-xs font-mono max-h-56 overflow-y-auto">
        {trades.map((t, idx) => {
          const isBuy = t.side === 'BUY';
          return (
            <div
              key={t.id || `trade-${idx}`}
              className={`grid grid-cols-4 px-3 sm:px-4 py-1 sm:py-1.5 items-center transition-colors
                ${idx === 0 ? 'bg-[#272a32]/50' : 'hover:bg-[#1d1f27]'}`}
            >
              <span className="text-[#00dce6] drop-shadow-[0_0_6px_rgba(0,220,230,0.4)] text-[11px]">
                {t.time}
              </span>

              <span className={`text-right font-semibold ${isBuy ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'}`}>
                {t.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>

              <span className="text-right text-[#e1e2ec]">
                {t.amount}
              </span>

              <span className={`text-right font-bold ${isBuy ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'}`}>
                {t.side}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
