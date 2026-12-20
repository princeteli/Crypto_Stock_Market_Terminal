// ============================================================
// LAYER 4 — UI: OrderBookMatrix Component
// Full L2 Order Book Depth with Red Asks, Mid Market Spread Ribbon,
// and Green Bids matching the provided HTML template.
// ============================================================

export default function OrderBookMatrix({
  asks = [],
  bids = [],
  midPrice = 67420.50,
  spreadAmount = 0.50,
  spreadPct = '0.001%',
  viewMode = 'both',
  onSelectPrice,
}) {
  const showAsks = viewMode === 'both' || viewMode === 'asks';
  const showBids = viewMode === 'both' || viewMode === 'bids';

  return (
    <section className="flex flex-col bg-[#191b23] rounded-xl overflow-hidden shadow-md border border-[#272a32]/60 select-none">
      {/* ── Matrix Columns Header ─────────────────────────────── */}
      <div className="grid grid-cols-3 px-3 sm:px-4 py-1.5 bg-[#0b0e15] text-[10px] sm:text-[11px] font-semibold text-[#b9cacb] uppercase tracking-wider border-b border-[#272a32]/40">
        <span>Price (USDT)</span>
        <span className="text-right">Size (BTC)</span>
        <span className="text-right">Total (BTC)</span>
      </div>

      {/* ── ASKS (Sell Depth Side) ─────────────────────────────── */}
      {showAsks && (
        <div className="flex flex-col divide-y-0 transition-all duration-200">
          {asks.map((ask, idx) => (
            <div
              key={`ask-${idx}`}
              onClick={() => onSelectPrice && onSelectPrice(ask.price)}
              className="relative grid grid-cols-3 px-3 sm:px-4 py-1 sm:py-1.5 items-center text-xs font-mono hover:bg-[#32353d]/40 transition-colors cursor-pointer group"
            >
              {/* Depth Bar (Red/Error container) */}
              <div
                className="absolute inset-y-0 right-0 bg-[#93000a]/25 rounded-l pointer-events-none transition-all duration-300"
                style={{ width: `${ask.depthPct}%` }}
              />

              <span className="relative z-10 text-[#ffb4ab] font-bold flex items-center gap-1">
                {ask.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                <span className="material-symbols-outlined text-[12px] opacity-0 group-hover:opacity-100 transition-opacity text-[#ffb4ab]">
                  trending_up
                </span>
              </span>

              <span className="relative z-10 text-right text-[#e1e2ec] font-medium">
                {ask.size.toFixed(3)}
              </span>

              <span className="relative z-10 text-right text-[#b9cacb]">
                {ask.total.toFixed(3)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ── Mid Market Spread Banner Ribbon ───────────────────── */}
      <div className="relative flex items-center justify-between px-3 sm:px-4 py-1.5 bg-[#272a32] my-0.5 overflow-hidden border-y border-[#32353d]/50">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-base sm:text-lg font-bold font-mono text-[#7dffa2] tracking-tight">
              {midPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            <span className="material-symbols-outlined text-[18px] text-[#7dffa2] font-bold">
              arrow_upward
            </span>
          </div>

          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#363941] text-[#00f2fe] font-bold tracking-wider uppercase">
            Index Equal
          </span>
        </div>

        <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-[#b9cacb]">
          <span>Spread:</span>
          <span className="text-[#e0fdff] font-semibold">
            {spreadAmount.toFixed(2)} USDT ({spreadPct})
          </span>
        </div>
      </div>

      {/* ── BIDS (Buy Depth Side) ─────────────────────────────── */}
      {showBids && (
        <div className="flex flex-col divide-y-0 transition-all duration-200">
          {bids.map((bid, idx) => (
            <div
              key={`bid-${idx}`}
              onClick={() => onSelectPrice && onSelectPrice(bid.price)}
              className="relative grid grid-cols-3 px-3 sm:px-4 py-1 sm:py-1.5 items-center text-xs font-mono hover:bg-[#32353d]/40 transition-colors cursor-pointer group"
            >
              {/* Depth Bar (Green/Secondary container) */}
              <div
                className="absolute inset-y-0 right-0 bg-[#005226]/35 rounded-l pointer-events-none transition-all duration-300"
                style={{ width: `${bid.depthPct}%` }}
              />

              <span className="relative z-10 text-[#7dffa2] font-bold flex items-center gap-1">
                {bid.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                <span className="material-symbols-outlined text-[12px] opacity-0 group-hover:opacity-100 transition-opacity text-[#7dffa2]">
                  trending_down
                </span>
              </span>

              <span className="relative z-10 text-right text-[#e1e2ec] font-medium">
                {bid.size.toFixed(3)}
              </span>

              <span className="relative z-10 text-right text-[#b9cacb]">
                {bid.total.toFixed(3)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
