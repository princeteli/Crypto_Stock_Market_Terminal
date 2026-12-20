// ============================================================
// LAYER 4 — UI: QuickTradeDrawer Component
// Swipe-to-Trade Action Modal/Drawer (Tactical Interactive Layer)
// Pops up when user clicks any ticker card in the Markets feed.
// ============================================================

export default function QuickTradeDrawer({ asset, isOpen, onClose, onExecuteTrade }) {
  if (!isOpen || !asset) return null;

  const pairName = asset.pairSuffix ? `${asset.symbol}${asset.pairSuffix}` : `${asset.symbol}/USDT`;

  return (
    <div className="fixed inset-x-0 bottom-14 z-50 px-3 sm:px-4 pb-2 pointer-events-none select-none max-w-lg md:max-w-xl mx-auto">
      <div className="pointer-events-auto bg-[#272a32] border-t-2 border-[#00f2fe]/60 shadow-[0_-8px_30px_rgba(0,0,0,0.8)] rounded-2xl p-3 sm:p-4 backdrop-blur-xl animate-in slide-in-from-bottom-6 duration-200">
        {/* ── Drawer Header ─────────────────────────────────────── */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#32353d]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00f2fe] animate-ping" />
            <span className="font-bold text-xs sm:text-sm text-[#e1e2ec]">
              {pairName} Instant Order
            </span>
            <span className="font-mono text-xs text-[#00f2fe] font-semibold">
              ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center text-[#b9cacb] hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* ── Action Buttons: BUY / LONG vs SELL / SHORT ───────── */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              if (onExecuteTrade) onExecuteTrade(asset, 'BUY');
              onClose();
            }}
            className="h-10 rounded-xl bg-[#05e777] hover:bg-[#34f8a3] text-[#003918] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-[0_0_14px_rgba(5,231,119,0.35)]"
          >
            <span className="material-symbols-outlined text-[18px]">trending_up</span>
            <span>BUY / LONG</span>
          </button>

          <button
            onClick={() => {
              if (onExecuteTrade) onExecuteTrade(asset, 'SELL');
              onClose();
            }}
            className="h-10 rounded-xl bg-[#ffb4ab] hover:bg-[#ffc6bf] text-[#690005] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-[0_0_14px_rgba(255,180,171,0.25)]"
          >
            <span className="material-symbols-outlined text-[18px]">trending_down</span>
            <span>SELL / SHORT</span>
          </button>
        </div>
      </div>
    </div>
  );
}
