import React from 'react';

export default function AuditTelemetryStrip({ onGenerateAuditPack }) {
  return (
    <section className="mt-auto px-3 sm:px-4 pt-3 pb-6 bg-[#0b0e15] border-t border-[#1d1f27]">
      <div className="p-3 sm:p-3.5 rounded-lg bg-[#1d1f27] flex flex-col gap-2.5 border border-[#272a32]">
        {/* Row 1: Icon & Metadata */}
        <div className="flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[#00f2fe] text-[20px] shrink-0 mt-0.5">
            verified_user
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-['Geist'] text-[12px] text-[#e0fdff] tracking-wide font-semibold">
              Match Engine Telemetry &amp; Cryptographic Proof
            </span>
            <p className="font-['JetBrains_Mono'] text-[10px] text-[#b9cacb] leading-relaxed mt-0.5">
              Avg Gateway Latency: <span className="text-[#7dffa2] font-bold">1.2ms</span> • Hardware Timestamping: PTP IEEE-1588v2 • Ed25519 Fill Proof: <span className="text-[#00f2fe] font-mono">0x4c2a...f98e</span>
            </p>
          </div>
        </div>

        {/* Row 2: Status & CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#272a32]">
          <div className="flex items-center gap-1.5 text-[10px] text-[#b9cacb] font-['JetBrains_Mono']">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2] shadow-[0_0_6px_rgba(125,255,162,0.8)]"></span>
            <span>Zero Unsettled Drops</span>
            <span className="text-[#32353d]">•</span>
            <span>SLO: 99.999%</span>
          </div>

          <button
            onClick={onGenerateAuditPack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#272a32] hover:bg-[#32353d] text-[#e1e2ec] text-[11px] font-['Geist'] font-medium transition-all shadow-sm active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[14px] text-[#00f2fe]">
              file_download
            </span>
            <span>Generate Tax &amp; Audit Pack</span>
          </button>
        </div>
      </div>
    </section>
  );
}
