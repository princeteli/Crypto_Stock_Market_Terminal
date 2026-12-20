// ============================================================
// LAYER 4 — UI: BookControls Component
// Precision micro-pills (0.1, 0.5, 1.0, 5.0) & Layout View Toggles
// ============================================================

const PRECISIONS = ['0.1', '0.5', '1.0', '5.0'];

export default function BookControls({
  precision = '0.1',
  onPrecisionChange,
  viewMode = 'both',
  onViewModeChange,
}) {
  return (
    <section className="flex items-center justify-between gap-2 bg-[#0b0e15] p-1 rounded-lg border border-[#272a32]/40 select-none">
      {/* ── Precision Mode Micro-Pills ────────────────────────── */}
      <div className="flex items-center gap-1 bg-[#191b23] p-0.5 rounded-md">
        {PRECISIONS.map((prec) => {
          const active = precision === prec;
          return (
            <button
              key={prec}
              onClick={() => onPrecisionChange(prec)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-all
                ${active
                  ? 'bg-[#363941] text-[#00f2fe] shadow-[0_0_8px_rgba(0,242,254,0.35)]'
                  : 'text-[#b9cacb] hover:text-[#e1e2ec]'
                }`}
            >
              {prec}
            </button>
          );
        })}
      </div>

      {/* ── Layout Filters (Both / Bids / Asks) ────────────────── */}
      <div className="flex items-center gap-0.5 bg-[#191b23] p-0.5 rounded-md">
        {/* Dual View (Bids & Asks) */}
        <button
          onClick={() => onViewModeChange('both')}
          className={`px-2 py-1 rounded flex items-center justify-center transition-colors
            ${viewMode === 'both'
              ? 'bg-[#363941] text-[#6ff6ff]'
              : 'text-[#b9cacb] hover:text-[#e1e2ec]'
            }`}
          title="Bids & Asks"
        >
          <span className="material-symbols-outlined text-[15px] leading-none">splitscreen</span>
        </button>

        {/* Bids Only */}
        <button
          onClick={() => onViewModeChange('bids')}
          className={`px-2 py-1 rounded flex items-center justify-center transition-colors
            ${viewMode === 'bids'
              ? 'bg-[#363941] text-[#7dffa2]'
              : 'text-[#b9cacb] hover:text-[#7dffa2]'
            }`}
          title="Bids Only"
        >
          <span className="material-symbols-outlined text-[15px] leading-none">expand_less</span>
        </button>

        {/* Asks Only */}
        <button
          onClick={() => onViewModeChange('asks')}
          className={`px-2 py-1 rounded flex items-center justify-center transition-colors
            ${viewMode === 'asks'
              ? 'bg-[#363941] text-[#ffb4ab]'
              : 'text-[#b9cacb] hover:text-[#ffb4ab]'
            }`}
          title="Asks Only"
        >
          <span className="material-symbols-outlined text-[15px] leading-none">expand_more</span>
        </button>
      </div>
    </section>
  );
}
