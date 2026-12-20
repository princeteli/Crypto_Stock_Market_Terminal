// ============================================================
// LAYER 4 — UI: Topbar component
// ============================================================
import { useState, useEffect } from 'react';
import { useTerminal } from '../../hooks/useTerminal';
import { useAuth } from '../../../auth/hooks/useAuth';

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono text-xs text-slate-400">
      {time.toUTCString().slice(17, 25)} UTC
    </span>
  );
}

const PANEL_TITLES = {
  market:    '📈 Market',
  orders:    '📋 Orders',
  portfolio: '💼 Portfolio',
};

export default function Topbar({ selectedLivePrice }) {
  const { activePanel, selectedCoin } = useTerminal();
  const { user } = useAuth();

  const up      = selectedLivePrice?.change >= 0;
  const hasLive = selectedLivePrice != null;

  return (
    <header className="h-14 bg-[#0d1017] border-b border-slate-800 flex items-center px-5 gap-6 flex-shrink-0">
      {/* Panel Title */}
      <span className="text-white font-semibold text-sm">{PANEL_TITLES[activePanel]}</span>

      {/* Selected coin live price */}
      {hasLive && selectedCoin && (
        <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
          <span className="text-slate-400 text-xs font-semibold">{selectedCoin.symbol}/USD</span>
          <span className="text-white font-bold font-mono text-sm">
            ${selectedLivePrice.price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className={`text-xs font-semibold ${up ? 'text-green-400' : 'text-red-400'}`}>
            {up ? '+' : ''}{selectedLivePrice.change?.toFixed(2)}%
          </span>
          <div className="flex gap-3 text-xs text-slate-500">
            <span>H: <span className="text-slate-400">${selectedLivePrice.high?.toLocaleString()}</span></span>
            <span>L: <span className="text-slate-400">${selectedLivePrice.low?.toLocaleString()}</span></span>
            <span>Vol: <span className="text-slate-400">{selectedLivePrice.volume?.toLocaleString()}</span></span>
          </div>
        </div>
      )}

      <div className="ml-auto flex items-center gap-5">
        {/* Balance */}
        <div className="text-right">
          <div className="text-xs text-slate-500">Cash</div>
          <div className="text-sm font-bold font-mono text-green-400">
            ${user?.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
        </div>
        {/* Clock */}
        <Clock />
        {/* Live indicator */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span>LIVE</span>
        </div>
      </div>
    </header>
  );
}
