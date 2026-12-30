// ============================================================
// LAYER 4 — UI: TacticalExecutionBar Component
// Sticky bottom instant execution controls: MARKET BUY / MARKET SELL
// ============================================================

export default function TacticalExecutionBar({ onBuy, onSell, disabled = false }) {
  return (
    <section className="sticky bottom-1 sm:bottom-2 z-30 pt-1 select-none">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 p-1.5 bg-[#0b0e15]/95 backdrop-blur-md rounded-xl shadow-2xl border border-[#272a32]/60">
        {/* Instant Buy */}
        <button
          onClick={onBuy}
          disabled={disabled}
          className="h-10 sm:h-11 flex items-center justify-center gap-1.5 rounded-lg bg-[#05e777] active:bg-[#7dffa2] text-[#0b0e15] font-bold text-xs sm:text-sm tracking-wide shadow-[0_0_14px_rgba(5,231,119,0.35)] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[18px]">bolt</span>
          <span>{disabled ? 'PROCESSING...' : 'MARKET BUY'}</span>
        </button>

        {/* Instant Sell */}
        <button
          onClick={onSell}
          disabled={disabled}
          className="h-10 sm:h-11 flex items-center justify-center gap-1.5 rounded-lg bg-[#93000a] active:bg-[#ffb4ab] text-[#ffdad6] font-bold text-xs sm:text-sm tracking-wide shadow-[0_0_14px_rgba(147,0,10,0.45)] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[18px]">electric_bolt</span>
          <span>{disabled ? 'PROCESSING...' : 'MARKET SELL'}</span>
        </button>
      </div>
    </section>
  );
}
