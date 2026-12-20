// ============================================================
// LAYER 4 — UI: Watchlist component
// ============================================================
import { useTerminal } from '../../hooks/useTerminal';

export default function Watchlist() {
  const { watchlist, livePrices, selectedCoin, selectCoin, removeFromWatchlist } = useTerminal();

  return (
    <div className="w-56 flex-shrink-0 flex flex-col bg-[#0d1017] border-l border-slate-800">
      <div className="px-4 py-3 border-b border-slate-800">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Watchlist</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {watchlist.length === 0 && (
          <p className="text-slate-600 text-xs text-center px-4 py-6">No symbols added</p>
        )}
        {watchlist.map(item => {
          const live = livePrices[item.symbol];
          const up   = live?.change >= 0;
          const sel  = selectedCoin?.coinId === item.coinId;

          return (
            <div
              key={item.coinId}
              onClick={() => selectCoin(item)}
              className={`group flex items-center justify-between px-4 py-3 cursor-pointer border-l-2 transition-all
                ${sel ? 'border-l-blue-500 bg-blue-500/5' : 'border-l-transparent hover:bg-slate-800/40'}`}
            >
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-200">{item.symbol}</div>
                <div className={`text-xs font-mono mt-0.5 ${up ? 'text-green-400' : 'text-red-400'}`}>
                  {live ? `$${live.price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
                </div>
              </div>
              <div className="text-right">
                {live ? (
                  <span className={`text-xs font-semibold ${up ? 'text-green-400' : 'text-red-400'}`}>
                    {up ? '+' : ''}{live.change?.toFixed(2)}%
                  </span>
                ) : (
                  <span className="text-xs text-slate-700">waiting</span>
                )}
                <button
                  onClick={e => { e.stopPropagation(); removeFromWatchlist(item.coinId); }}
                  className="hidden group-hover:block text-slate-700 hover:text-red-400 text-xs ml-2 transition-colors"
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
