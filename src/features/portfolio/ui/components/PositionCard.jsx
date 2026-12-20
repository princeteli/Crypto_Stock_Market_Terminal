// ============================================================
// LAYER 4 — UI: PositionCard Component
// Exact match to Position 1 (BTC/USDT 10x Cross) & Position 2 (NVDA Synth 5x):
// LONG badge, Size, Hero PnL + ROI %, Entry, Mark, Liq, Alloc Margin,
// TP/SL targets, and action pills (Leverage, Close Position, Card).
// ============================================================

export default function PositionCard({ position, onLeverage, onClose, onShare }) {
  const isLong = position.side === 'LONG';
  const isProfit = position.pnl >= 0;

  return (
    <div className="flex flex-col rounded-xl bg-[#191b23] p-3.5 sm:p-4 shadow-sm gap-2.5 border border-[#272a32]/60 select-none hover:border-[#32353d] transition-colors">
      {/* ── Header: Badges + Size + Hero PnL & ROI ────────────── */}
      <div className="flex items-start justify-between flex-wrap gap-2">
        {/* Left: Badges & Size */}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`px-1.5 py-0.5 rounded font-bold text-[10px] tracking-wider
                ${isLong ? 'bg-[#7dffa2]/15 text-[#7dffa2]' : 'bg-[#ffb4ab]/15 text-[#ffb4ab]'}`}
            >
              {position.side}
            </span>

            <span className="font-bold text-xs sm:text-sm text-[#e1e2ec]">
              {position.symbol}
            </span>

            <span className="text-[#b9cacb] text-[10px] font-mono">
              {position.type}
            </span>

            <span className="px-1.5 py-0.5 rounded bg-[#272a32] text-[#e1e2ec] text-[10px] font-mono font-semibold">
              {position.leverage}
            </span>
          </div>

          <span className="text-[#b9cacb] text-[11px] mt-1 font-mono">
            {position.sizeLabel}
          </span>
        </div>

        {/* Right: Hero PnL & ROI */}
        <div className="flex flex-col items-end">
          <span
            className={`text-base sm:text-lg font-bold font-mono tracking-tight
              ${isProfit ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'}`}
          >
            {isProfit ? '+' : ''}${Math.abs(position.pnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>

          <div
            className={`flex items-center gap-0.5 text-[10px] sm:text-[11px] font-mono font-bold
              ${isProfit ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'}`}
          >
            <span className="material-symbols-outlined text-[13px]">
              {isProfit ? 'arrow_drop_up' : 'arrow_drop_down'}
            </span>
            <span>{isProfit ? '+' : ''}{position.roi.toFixed(2)}% ROI</span>
          </div>
        </div>
      </div>

      {/* ── Data Matrix (Entry, Mark, Liq, Margin, TP/SL) ──────── */}
      <div className="grid grid-cols-3 gap-2 bg-[#1d1f27]/70 rounded-lg p-2.5 border border-[#272a32]/30 text-[10px] sm:text-[11px] font-mono">
        <div className="flex flex-col">
          <span className="text-[#b9cacb] uppercase text-[9px] sm:text-[10px]">Entry Price</span>
          <span className="text-[#e1e2ec] font-semibold">${position.entryPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>

        <div className="flex flex-col">
          <span className="text-[#b9cacb] uppercase text-[9px] sm:text-[10px]">Mark Price</span>
          <span className="text-[#e1e2ec] font-semibold">${position.markPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>

        <div className="flex flex-col">
          <span className="text-[#b9cacb] uppercase text-[9px] sm:text-[10px]">Est. Liq Price</span>
          <span className="text-[#ffb4ab] font-semibold">${position.liqPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>

        {position.margin && (
          <div className="flex flex-col">
            <span className="text-[#b9cacb] uppercase text-[9px] sm:text-[10px]">Alloc. Margin</span>
            <span className="text-[#e1e2ec] font-semibold">${position.margin.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>
        )}

        {position.tpSl && (
          <div className="flex flex-col col-span-2">
            <div className="flex justify-between items-center">
              <span className="text-[#b9cacb] uppercase text-[9px] sm:text-[10px]">TP / SL Targets</span>
              <button className="text-[#00f2fe] text-[9px] sm:text-[10px] font-semibold hover:underline">Edit</button>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium">
              <span className="text-[#7dffa2] font-semibold">TP: ${position.tpSl.tp}</span>
              <span className="text-[#b9cacb]">/</span>
              <span className="text-[#ffb4ab] font-semibold">SL: ${position.tpSl.sl}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Quick Action Control Pills ─────────────────────────── */}
      <div className="flex items-center gap-2 pt-1">
        {onLeverage && (
          <button
            onClick={() => onLeverage(position)}
            className="flex-1 py-1.5 px-2 rounded-lg bg-[#1d1f27] hover:bg-[#272a32] text-[#e1e2ec] text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all border border-[#272a32]/60"
          >
            <span className="material-symbols-outlined text-[14px]">tune</span>
            <span>Leverage</span>
          </button>
        )}

        {onClose && (
          <button
            onClick={() => onClose(position)}
            className="flex-1 py-1.5 px-2 rounded-lg bg-[#32353d] hover:bg-[#363941] text-[#e1e2ec] text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[14px]">close</span>
            <span>Close Position</span>
          </button>
        )}

        {onShare && (
          <button
            onClick={() => onShare(position)}
            className="py-1.5 px-3 rounded-lg bg-[#00f2fe] hover:bg-[#00dce6] text-[#002022] text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm"
            title="Share PnL Card"
          >
            <span className="material-symbols-outlined text-[15px]">share</span>
            <span>Card</span>
          </button>
        )}
      </div>
    </div>
  );
}
