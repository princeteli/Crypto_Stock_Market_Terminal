// ============================================================
// LAYER 4 — UI: PairSelectorModal Component
// Fast modal to select any cryptocurrency trading pair with search
// ============================================================
import { useState } from 'react';

const POPULAR_PAIRS = [
  { symbol: 'BTC', pair: 'BTC/USDT', name: 'Bitcoin', price: 67420.50, change: 5.18, vol: '2.41B' },
  { symbol: 'ETH', pair: 'ETH/USDT', name: 'Ethereum', price: 3480.20, change: 3.42, vol: '1.25B' },
  { symbol: 'SOL', pair: 'SOL/USDT', name: 'Solana', price: 184.60, change: 7.85, vol: '640M' },
  { symbol: 'BNB', pair: 'BNB/USDT', name: 'BNB', price: 592.10, change: -1.12, vol: '380M' },
  { symbol: 'DOGE', pair: 'DOGE/USDT', name: 'Dogecoin', price: 0.162, change: 12.40, vol: '420M' },
  { symbol: 'XRP', pair: 'XRP/USDT', name: 'Ripple', price: 0.584, change: 2.15, vol: '310M' },
  { symbol: 'AVAX', pair: 'AVAX/USDT', name: 'Avalanche', price: 34.20, change: -2.40, vol: '190M' },
];

export default function PairSelectorModal({ isOpen, onClose, onSelectPair }) {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filtered = POPULAR_PAIRS.filter(p =>
    p.pair.toLowerCase().includes(search.toLowerCase()) ||
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 select-none">
      <div className="bg-[#10141E] border border-[#222B3D] rounded-xl max-w-sm w-full p-4 shadow-2xl flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#1C2436]">
          <h3 className="text-white font-bold text-sm">Select Trading Pair</h3>
          <button onClick={onClose} className="text-[#64748B] hover:text-white p-1">✕</button>
        </div>

        {/* Search */}
        <input
          autoFocus
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search coin or pair (e.g. BTC, ETH)..."
          className="w-full bg-[#161B26] border border-[#222B3D] rounded-lg px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#00E5FF]"
        />

        {/* Pair List */}
        <div className="flex flex-col gap-1 max-h-64 overflow-y-auto pr-1">
          {filtered.map(p => {
            const up = p.change >= 0;
            return (
              <button
                key={p.pair}
                onClick={() => { onSelectPair(p); onClose(); }}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[#182030] transition-colors text-left group"
              >
                <div>
                  <div className="text-white font-bold text-xs group-hover:text-[#25F497] transition-colors">{p.pair}</div>
                  <div className="text-[#64748B] text-[10px]">{p.name} · Vol {p.vol}</div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-white text-xs font-semibold">${p.price.toLocaleString()}</div>
                  <div className={`text-[10px] font-bold ${up ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                    {up ? '+' : ''}{p.change.toFixed(2)}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
