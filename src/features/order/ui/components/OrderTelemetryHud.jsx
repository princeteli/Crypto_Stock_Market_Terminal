import React, { useState, useEffect } from 'react';

export default function OrderTelemetryHud() {
  const [syncedTime, setSyncedTime] = useState('14:18:02Z');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const utc = now.toTimeString().split(' ')[0] + 'Z';
      setSyncedTime(utc);
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="px-3 sm:px-4 pt-2 pb-2.5 bg-[#0b0e15] border-b border-[#1d1f27]">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7dffa2] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7dffa2] shadow-[0_0_8px_rgba(125,255,162,0.8)]"></span>
          </span>
          <span className="font-['Geist'] text-[11px] font-semibold uppercase tracking-wider text-[#b9cacb]">
            Execution Telemetry HUD
          </span>
        </div>
        <span className="font-['JetBrains_Mono'] text-[10px] text-[#b9cacb] flex items-center gap-1">
          <span className="material-symbols-outlined text-[13px] text-[#00f2fe]">sync</span>
          SYNCED {syncedTime}
        </span>
      </div>

      {/* 3 Metrics Micro Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        {/* Metric 1: 30D Realized PnL */}
        <div className="bg-[#191b23] p-2.5 rounded flex flex-col justify-between relative overflow-hidden border border-[#272a32]/60 hover:border-[#32353d] transition-colors">
          <div className="flex items-center justify-between mb-1">
            <span className="font-['Geist'] text-[10px] text-[#b9cacb] leading-none">30D Realized</span>
            <span className="font-['JetBrains_Mono'] text-[9px] px-1 py-0.5 rounded bg-[#7dffa2]/15 text-[#7dffa2] font-bold">
              +18.4%
            </span>
          </div>
          <div className="font-['JetBrains_Mono'] text-[15px] sm:text-[16px] text-[#7dffa2] font-bold truncate">
            +$14,320.80
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] text-[#b9cacb] font-['JetBrains_Mono']">
            <span>Win: 71.4%</span>
            <span className="text-[#32353d]">•</span>
            <span>Sharpe: 2.84</span>
          </div>
          <div className="absolute -right-3 -bottom-3 w-10 h-10 rounded-full bg-[#7dffa2]/5 blur-sm pointer-events-none"></div>
        </div>

        {/* Metric 2: Volume Traded */}
        <div className="bg-[#191b23] p-2.5 rounded flex flex-col justify-between border border-[#272a32]/60 hover:border-[#32353d] transition-colors">
          <div className="flex items-center justify-between mb-1">
            <span className="font-['Geist'] text-[10px] text-[#b9cacb] leading-none">Volume Traded</span>
            <span className="font-['JetBrains_Mono'] text-[9px] text-[#00f2fe] font-mono px-1 py-0.5 rounded bg-[#00f2fe]/10">
              142 ORDS
            </span>
          </div>
          <div className="font-['JetBrains_Mono'] text-[15px] sm:text-[16px] text-[#e0fdff] font-bold truncate">
            $1.84M
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] text-[#b9cacb] font-['JetBrains_Mono'] truncate">
            <span>Avg: $12.9k/fill</span>
            <span className="text-[#32353d]">•</span>
            <span>Speed: 1.2ms</span>
          </div>
        </div>

        {/* Metric 3: Maker / Taker */}
        <div className="bg-[#191b23] p-2.5 rounded flex flex-col justify-between border border-[#272a32]/60 hover:border-[#32353d] transition-colors">
          <div className="flex items-center justify-between mb-1">
            <span className="font-['Geist'] text-[10px] text-[#b9cacb] leading-none">Maker / Taker</span>
            <span className="material-symbols-outlined text-[13px] text-[#7dffa2]" title="Verified Liquidity Provider">
              verified
            </span>
          </div>
          <div className="font-['JetBrains_Mono'] text-[15px] sm:text-[16px] text-[#e1e2ec] font-semibold">
            <span className="text-[#7dffa2]">68%</span>
            <span className="text-[#b9cacb] text-[11px]"> / 32%</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] text-[#7dffa2] font-['JetBrains_Mono'] truncate">
            <span>-$412.50 Fees (Tier 1 Rebate)</span>
          </div>
        </div>
      </div>
    </section>
  );
}
