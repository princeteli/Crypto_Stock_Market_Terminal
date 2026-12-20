// ============================================================
// LAYER 4 — UI: RiskHealthAccordion Component
// Collapsible Risk & Margin Health Telemetry card with
// Health Score 88/100, Est. Shock Buffer, Funding APR, etc.
// ============================================================
import { useState } from 'react';

export default function RiskHealthAccordion() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl bg-[#1d1f27] p-3.5 border border-[#272a32]/70 transition-all duration-200 select-none shadow-sm">
      {/* ── Trigger Bar ───────────────────────────────────────── */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between cursor-pointer group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#7dffa2]/15 flex items-center justify-center text-[#7dffa2] group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[18px]">shield_with_heart</span>
          </div>

          <div className="flex flex-col text-left">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs sm:text-sm text-[#e1e2ec]">Account Health Score</span>
              <span className="font-mono text-xs sm:text-sm text-[#7dffa2] font-bold">88 / 100</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-[#b9cacb]">
              Low Margin Call Risk • Multi-Asset Collateralized
            </span>
          </div>
        </div>

        <span
          className={`material-symbols-outlined text-[#b9cacb] transition-transform duration-200 text-[20px]
            ${isOpen ? 'rotate-180 text-white' : ''}`}
        >
          expand_more
        </span>
      </div>

      {/* ── Expandable Telemetry Drawer ───────────────────────── */}
      {isOpen && (
        <div className="flex flex-col gap-2 mt-3 pt-3 bg-[#191b23] rounded-lg p-3 border border-[#272a32]/50 animate-in fade-in duration-150">
          <div className="grid grid-cols-2 gap-2.5 text-[10px] sm:text-[11px] font-mono">
            <div className="flex flex-col">
              <span className="text-[#b9cacb]">Est. Shock Buffer:</span>
              <span className="text-[#e1e2ec] font-semibold text-xs">-24.6% to 1st Liq</span>
            </div>

            <div className="flex flex-col">
              <span className="text-[#b9cacb]">Active Collateral:</span>
              <span className="text-[#e1e2ec] font-semibold text-xs">USDT + stETH + USDC</span>
            </div>

            <div className="flex flex-col">
              <span className="text-[#b9cacb]">Funding APR:</span>
              <span className="text-[#7dffa2] font-semibold text-xs">+8.40% (Net Inflow)</span>
            </div>

            <div className="flex flex-col">
              <span className="text-[#b9cacb]">Liquidation Engine:</span>
              <span className="text-[#00f2fe] font-semibold text-xs">Partial Tiered Active</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
