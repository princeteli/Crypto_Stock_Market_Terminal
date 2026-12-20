// ============================================================
// LAYER 4 — UI: PortfolioSummary component
// ============================================================
const fmt2 = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n ?? 0);
const fmtPct = (n) => `${n >= 0 ? '+' : ''}${(n ?? 0).toFixed(2)}%`;

export default function PortfolioSummary({ summary }) {
  if (!summary) return null;
  const up = summary.totalPnl >= 0;

  const cards = [
    { label: 'Net Worth',      value: fmt2(summary.netWorth),      color: 'text-blue-400',   bg: 'bg-blue-500/5  border-blue-500/20' },
    { label: 'Portfolio Value',value: fmt2(summary.totalValue),     color: 'text-white',      bg: 'bg-slate-800/50 border-slate-700' },
    { label: 'Cash Balance',   value: fmt2(summary.cashBalance),    color: 'text-slate-200',  bg: 'bg-slate-800/50 border-slate-700' },
    { label: 'Total P&L',      value: `${up ? '+' : ''}${fmt2(summary.totalPnl)} (${fmtPct(summary.totalPnlPct)})`,
      color: up ? 'text-green-400' : 'text-red-400',
      bg:    up ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20' },
    { label: 'Total Invested', value: fmt2(summary.totalInvested),  color: 'text-slate-200',  bg: 'bg-slate-800/50 border-slate-700' },
  ];

  return (
    <div className="grid grid-cols-5 gap-3">
      {cards.map(c => (
        <div key={c.label} className={`rounded-xl border p-4 ${c.bg}`}>
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{c.label}</div>
          <div className={`font-bold font-mono text-sm ${c.color}`}>{c.value}</div>
        </div>
      ))}
    </div>
  );
}
