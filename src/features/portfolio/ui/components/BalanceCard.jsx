// ============================================================
// LAYER 4 — UI: BalanceCard Component
// Exact match to the template's Top Portfolio Balance Card:
// Equity visibility toggle, MoM badge, Available/Maintenance margin,
// Margin usage progress bar with 80% liquidation alert marker,
// and Cumulative PnL sparkline with timeframe selector.
// ============================================================
import { useState } from 'react';

const TIMEFRAMES = ['24H', '7D', '30D', 'YTD', 'ALL'];

// Sparkline points for different timeframes
const SPARKLINE_DATA = {
  '24H': {
    d: 'M0,40 Q30,35 60,38 T120,30 T180,32 T240,20 T280,15 L320,12',
    fillD: 'M0,40 Q30,35 60,38 T120,30 T180,32 T240,20 T280,15 L320,12 L320,60 L0,60 Z',
    endY: 12,
  },
  '7D': {
    d: 'M0,48 Q40,42 80,45 T160,28 T220,30 T270,18 L320,8',
    fillD: 'M0,48 Q40,42 80,45 T160,28 T220,30 T270,18 L320,8 L320,60 L0,60 Z',
    endY: 8,
  },
  '30D': {
    d: 'M0,45 Q25,48 50,42 T100,35 T150,38 T200,22 T250,18 T290,8 L320,6',
    fillD: 'M0,45 Q25,48 50,42 T100,35 T150,38 T200,22 T250,18 T290,8 L320,6 L320,60 L0,60 Z',
    endY: 6,
  },
  'YTD': {
    d: 'M0,52 Q50,46 100,48 T180,32 T250,22 L320,10',
    fillD: 'M0,52 Q50,46 100,48 T180,32 T250,22 L320,10 L320,60 L0,60 Z',
    endY: 10,
  },
  'ALL': {
    d: 'M0,55 Q60,50 120,40 T220,25 T280,14 L320,4',
    fillD: 'M0,55 Q60,50 120,40 T220,25 T280,14 L320,4 L320,60 L0,60 Z',
    endY: 4,
  },
};

export default function BalanceCard({ summary, userBalance }) {
  const [isMasked, setIsMasked] = useState(false);
  const [activeTf, setActiveTf] = useState('30D');

  // Use values from template or dynamic user values
  const totalEquity = summary?.netWorth
    ? summary.netWorth + 48920.40 // blend demo portfolio baseline
    : 148920.40;
  const pnlAmount = summary?.totalPnl
    ? summary.totalPnl + 16940.10
    : 16940.10;
  const availMargin = userBalance || 42180.00;
  const maintenance = 11840.00;
  const marginUsage = 48.2;

  const sparkline = SPARKLINE_DATA[activeTf] || SPARKLINE_DATA['30D'];

  return (
    <div className="relative overflow-hidden rounded-xl bg-[#191b23] p-3.5 sm:p-4 shadow-md flex flex-col gap-2.5 border border-[#272a32]/60 select-none">
      {/* ── Card Header: Title + Visibility toggle + MoM badge ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#b9cacb] uppercase tracking-wider">
            Total Equity (USD)
          </span>
          <button
            onClick={() => setIsMasked(!isMasked)}
            className="text-[#b9cacb] hover:text-[#e1e2ec] flex items-center p-0.5 rounded transition-colors"
            title={isMasked ? 'Show Balance' : 'Hide Balance'}
          >
            <span className="material-symbols-outlined text-[16px]">
              {isMasked ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        </div>

        {/* Trending badge */}
        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#1d1f27] text-[#7dffa2] text-[9px] sm:text-[10px] font-mono font-semibold">
          <span className="material-symbols-outlined text-[12px]">trending_up</span>
          <span>+12.84% MoM</span>
        </div>
      </div>

      {/* ── Balance & PnL Numbers ─────────────────────────────── */}
      <div className="flex flex-col">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#e1e2ec] tracking-tight">
            {isMasked
              ? '•••••••• USD'
              : `$${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            }
          </span>
          {!isMasked && (
            <span className="text-xs sm:text-sm font-semibold font-mono text-[#7dffa2]">
              +${pnlAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} PnL
            </span>
          )}
        </div>

        {/* Sub-stats: Available & Maintenance margin */}
        <div className="flex items-center justify-between mt-1 text-[#b9cacb] text-[10px] sm:text-[11px] font-mono">
          <span>
            Avail. Margin: <strong className="text-[#e1e2ec] font-semibold">${availMargin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
          </span>
          <span>
            Maintenance: <strong className="text-[#e1e2ec] font-semibold">${maintenance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
          </span>
        </div>
      </div>

      {/* ── Margin Utilization Progress Bar ───────────────────── */}
      <div className="flex flex-col gap-1 mt-1">
        <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-mono">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2]" />
            <span className="text-[#b9cacb]">
              Margin Usage: <span className="text-[#e1e2ec] font-semibold">{marginUsage}%</span>
            </span>
          </div>
          <span className="text-[#7dffa2] font-semibold uppercase tracking-wider text-[10px]">
            Safe Tier
          </span>
        </div>

        {/* Bar with 80% liquidation alert marker */}
        <div className="w-full h-1.5 rounded bg-[#32353d] overflow-hidden relative">
          <div
            className="h-full bg-[#7dffa2] rounded transition-all duration-500"
            style={{ width: `${marginUsage}%` }}
          />
          {/* 80% Liquidation Alert Marker */}
          <div
            className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-[#ffb4ab]"
            title="80% Liquidation Buffer Warning"
          />
        </div>
      </div>

      {/* ── Mini Performance Chart & Timeframe Toggles ────────── */}
      <div className="flex flex-col gap-1.5 mt-2 pt-2.5 bg-[#1d1f27]/70 -mx-3.5 sm:-mx-4 px-3.5 sm:px-4 -mb-3.5 sm:-mb-4 pb-3 sm:pb-3.5 rounded-b-xl border-t border-[#272a32]/40">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[#b9cacb] uppercase tracking-wider">
            Cumulative PnL
          </span>
          <div className="flex items-center bg-[#32353d] rounded p-0.5">
            {TIMEFRAMES.map(tf => {
              const active = activeTf === tf;
              return (
                <button
                  key={tf}
                  onClick={() => setActiveTf(tf)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all
                    ${active
                      ? 'bg-[#191b23] text-[#00f2fe] font-bold shadow-sm'
                      : 'text-[#b9cacb] hover:text-[#e1e2ec]'
                    }`}
                >
                  {tf}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sparkline Graphic */}
        <div className="relative w-full h-14 sm:h-16">
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 320 60">
            <defs>
              <linearGradient id="pnlGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#05e777" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#05e777" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gradient Area Fill */}
            <path d={sparkline.fillD} fill="url(#pnlGrad)" />

            {/* Glow stroke */}
            <path
              d={sparkline.d}
              fill="none"
              stroke="#7dffa2"
              strokeLinecap="round"
              strokeWidth="2"
            />

            {/* Pulsing latest point */}
            <circle
              cx="320"
              cy={sparkline.endY}
              r="3.5"
              fill="#7dffa2"
              className="animate-pulse"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
