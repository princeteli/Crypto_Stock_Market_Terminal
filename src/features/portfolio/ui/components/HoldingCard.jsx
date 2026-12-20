// ============================================================
// LAYER 4 — UI: HoldingCard component
// ============================================================
const fmt2 = (n) =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n ?? 0);

export default function HoldingCard({ holding }) {
  const up = holding.pnl >= 0;
  const allotPct = holding._allocPct ?? 0;

  return (
    <div className="bg-[#111318] border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="text-white font-semibold">{holding.symbol?.toUpperCase()}</span>
          <span className="text-slate-500 text-xs ml-2">{holding.name}</span>
        </div>
        <div className={`text-sm font-bold ${up ? 'text-green-400' : 'text-red-400'}`}>
          {up ? '+' : ''}{fmt2(holding.pnlPct)}%
        </div>
      </div>

      {/* Allocation bar */}
      <div className="mb-3">
        <div className="h-1 bg-slate-800 rounded-full">
          <div
            className="h-1 bg-blue-500 rounded-full transition-all"
            style={{ width: `${Math.min(allotPct, 100)}%` }}
          />
        </div>
        <span className="text-xs text-slate-600 mt-1">{fmt2(allotPct)}% of portfolio</span>
      </div>

      <div className="grid grid-cols-2 gap-y-2 text-sm">
        {[
          ['Quantity',  `${holding.quantity.toLocaleString()} ${holding.symbol?.toUpperCase()}`],
          ['Avg Cost',  `$${fmt2(holding.avgCost)}`],
          ['Cur Price', `$${fmt2(holding.currentPrice)}`],
          ['Value',     `$${fmt2(holding.currentValue)}`],
          ['Cost Basis',`$${fmt2(holding.totalCost)}`],
          ['P&L',       `${up ? '+' : ''}$${fmt2(holding.pnl)}`],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="text-xs text-slate-500">{k}</div>
            <div className={`font-mono ${k === 'P&L' ? (up ? 'text-green-400' : 'text-red-400') : 'text-slate-200'}`}>
              {v}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
