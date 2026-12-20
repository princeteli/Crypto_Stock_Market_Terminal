// ============================================================
// LAYER 4 — UI: BookSpreadBar Component
// Displays live book spread and buyer/seller ratio sentiment dots
// ============================================================

export default function BookSpreadBar({ spread = 0.10, bullRatio = 54.2, bearRatio = 45.8 }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 bg-[#0B0E14] border-y border-[#161B26] text-xs font-mono select-none">
      {/* Spread */}
      <div className="flex items-center gap-1.5 text-[#94A3B8]">
        <svg className="w-3.5 h-3.5 text-[#64748B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M7 16V4m0 0L3 8m4-4l4 4m6 4v12m0 0l4-4m-4 4l-4-4" />
        </svg>
        <span className="text-[11px] font-bold text-[#64748B] tracking-wider uppercase">Book Spread</span>
        <span className="text-white font-semibold">${spread.toFixed(2)}</span>
      </div>

      {/* Buyer / Seller Sentiment */}
      <div className="flex items-center gap-3 text-[11px]">
        <div className="flex items-center gap-1 text-[#25F497]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#25F497]" />
          <span>{bullRatio.toFixed(1)}%</span>
        </div>
        <div className="flex items-center gap-1 text-[#FF6871]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF6871]" />
          <span>{bearRatio.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}
