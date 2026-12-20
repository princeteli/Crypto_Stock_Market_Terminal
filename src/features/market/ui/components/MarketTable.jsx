// ============================================================
// LAYER 4 — UI: MarketTable component
// ============================================================
const fmt = (n, dec = 2) =>
  n == null ? '—' : new Intl.NumberFormat('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);

const fmtUSD = (n) =>
  n == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(n);

const Chg = ({ val }) => {
  const up = val >= 0;
  return (
    <span className={`text-sm font-medium ${up ? 'text-green-400' : 'text-red-400'}`}>
      {up ? '▲' : '▼'} {Math.abs(fmt(val))}%
    </span>
  );
};

export default function MarketTable({ coins, selectedCoin, onSelect, loading }) {
  if (loading && !coins.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-800">
            <th className="text-left pb-3 pl-2">#</th>
            <th className="text-left pb-3">Name</th>
            <th className="text-right pb-3">Price</th>
            <th className="text-right pb-3">1h%</th>
            <th className="text-right pb-3">24h%</th>
            <th className="text-right pb-3">7d%</th>
            <th className="text-right pb-3">Market Cap</th>
            <th className="text-right pb-3 pr-2">Volume (24h)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {coins.map((coin) => (
            <tr
              key={coin.id}
              onClick={() => onSelect(coin)}
              className={`cursor-pointer transition-colors hover:bg-slate-800/40
                ${selectedCoin?.id === coin.id ? 'bg-blue-500/5 border-l-2 border-l-blue-500' : ''}`}
            >
              <td className="py-3 pl-2 text-slate-500">{coin.market_cap_rank}</td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <img src={coin.image} alt={coin.symbol} className="w-6 h-6 rounded-full" loading="lazy" />
                  <div>
                    <span className="text-white font-medium">{coin.name}</span>
                    <span className="text-slate-500 ml-2">{coin.symbol?.toUpperCase()}</span>
                  </div>
                </div>
              </td>
              <td className="py-3 text-right font-mono text-slate-100">${fmt(coin.current_price)}</td>
              <td className="py-3 text-right"><Chg val={coin.price_change_percentage_1h_in_currency} /></td>
              <td className="py-3 text-right"><Chg val={coin.price_change_percentage_24h} /></td>
              <td className="py-3 text-right"><Chg val={coin.price_change_percentage_7d_in_currency} /></td>
              <td className="py-3 text-right text-slate-400 font-mono">{fmtUSD(coin.market_cap)}</td>
              <td className="py-3 pr-2 text-right text-slate-400 font-mono">{fmtUSD(coin.total_volume)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
