import React, { useState, useEffect } from 'react';

export default function OrderTelemetryHud({ telemetry }) {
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

  const pnl = telemetry?.totalRealizedPnl ?? 0;
  const pnlPct = telemetry?.realizedRoiPct ?? 0;
  const isProfit = pnl >= 0;
  const formattedPnl = `${isProfit ? '+' : '-'}$${Math.abs(pnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedPct = `${isProfit ? '+' : ''}${pnlPct.toFixed(2)}%`;

  const vol = telemetry?.totalVolume ?? 0;
  const formattedVol = vol >= 1e6
    ? `$${(vol / 1e6).toFixed(2)}M`
    : vol >= 1e3
      ? `$${(vol / 1e3).toFixed(1)}k`
      : `$${vol.toFixed(2)}`;
  const avgFill = telemetry?.avgFill ?? 0;
  const formattedAvg = avgFill >= 1e3
    ? `$${(avgFill / 1e3).toFixed(1)}k/fill`
    : `$${avgFill.toFixed(2)}/fill`;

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
        {/* Metric 1: Realized PnL */}
        <div className="bg-[#191b23] p-2.5 rounded flex flex-col justify-between relative overflow-hidden border border-[#272a32]/60 hover:border-[#32353d] transition-colors">
          <div className="flex items-center justify-between mb-1">
            <span className="font-['Geist'] text-[10px] text-[#b9cacb] leading-none">Realized PnL</span>
            <span className={`font-['JetBrains_Mono'] text-[9px] px-1 py-0.5 rounded font-bold ${
              isProfit ? 'bg-[#7dffa2]/15 text-[#7dffa2]' : 'bg-[#ffb4ab]/15 text-[#ffb4ab]'
            }`}>
              {formattedPct}
            </span>
          </div>
          <div className={`font-['JetBrains_Mono'] text-[15px] sm:text-[16px] font-bold truncate ${
            isProfit ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'
          }`}>
            {formattedPnl}
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] text-[#b9cacb] font-['JetBrains_Mono']">
            <span>Win: {(telemetry?.winRate ?? 0).toFixed(1)}%</span>
            <span className="text-[#32353d]">•</span>
            <span>Fills: {telemetry?.filledCount ?? 0}</span>
          </div>
          <div className={`absolute -right-3 -bottom-3 w-10 h-10 rounded-full blur-sm pointer-events-none ${
            isProfit ? 'bg-[#7dffa2]/5' : 'bg-[#ffb4ab]/5'
          }`}></div>
        </div>

        {/* Metric 2: Volume Traded */}
        <div className="bg-[#191b23] p-2.5 rounded flex flex-col justify-between border border-[#272a32]/60 hover:border-[#32353d] transition-colors">
          <div className="flex items-center justify-between mb-1">
            <span className="font-['Geist'] text-[10px] text-[#b9cacb] leading-none">Volume Traded</span>
            <span className="font-['JetBrains_Mono'] text-[9px] text-[#00f2fe] font-mono px-1 py-0.5 rounded bg-[#00f2fe]/10">
              {telemetry?.filledCount ?? 0} ORDS
            </span>
          </div>
          <div className="font-['JetBrains_Mono'] text-[15px] sm:text-[16px] text-[#e0fdff] font-bold truncate">
            {formattedVol}
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] text-[#b9cacb] font-['JetBrains_Mono'] truncate">
            <span>Avg: {formattedAvg}</span>
          </div>
        </div>

        {/* Metric 3: Maker / Taker */}
        <div className="bg-[#191b23] p-2.5 rounded flex flex-col justify-between border border-[#272a32]/60 hover:border-[#32353d] transition-colors">
          <div className="flex items-center justify-between mb-1">
            <span className="font-['Geist'] text-[10px] text-[#b9cacb] leading-none">Maker / Taker</span>
            <span className="material-symbols-outlined text-[13px] text-[#7dffa2]" title="Order Type Split">
              verified
            </span>
          </div>
          <div className="font-['JetBrains_Mono'] text-[15px] sm:text-[16px] text-[#e1e2ec] font-semibold">
            <span className="text-[#7dffa2]">{telemetry?.makerPct ?? 0}%</span>
            <span className="text-[#b9cacb] text-[11px]"> / {telemetry?.takerPct ?? 0}%</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] text-[#b9cacb] font-['JetBrains_Mono'] truncate">
            <span>Paper Trading Mode (0% Fee)</span>
          </div>
        </div>
      </div>
    </section>
  );
}
