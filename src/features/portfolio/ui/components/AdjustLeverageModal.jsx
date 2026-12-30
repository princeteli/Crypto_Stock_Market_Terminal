// ============================================================
// LAYER 4 — UI: AdjustLeverageModal Component
// Leverage adjuster modal for position
// ============================================================
import { useState, useEffect } from 'react';

export default function AdjustLeverageModal({ position, isOpen, onClose, onSave }) {
  const [lev, setLev] = useState(10);

  useEffect(() => {
    if (position?.leverage) {
      const parsed = parseInt(String(position.leverage), 10);
      if (Number.isFinite(parsed) && parsed > 0) setLev(parsed);
    }
  }, [position]);

  if (!isOpen || !position) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 select-none">
      <div className="bg-[#191b23] border border-[#272a32] rounded-2xl max-w-sm w-full p-5 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#272a32]">
          <h3 className="text-white font-bold text-sm">Adjust {position.symbol} Leverage</h3>
          <button onClick={onClose} className="text-[#b9cacb] hover:text-white p-1">✕</button>
        </div>

        <div className="text-center py-2">
          <span className="text-4xl font-extrabold font-mono text-[#00f2fe]">{lev}x</span>
          <p className="text-xs text-[#b9cacb] mt-1">Cross Margin Mode</p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[2, 5, 10, 20, 25, 50, 75, 100].map(l => (
            <button
              key={l}
              onClick={() => setLev(l)}
              className={`py-2 rounded-lg font-mono font-bold text-xs border transition-all
                ${lev === l
                  ? 'border-[#00f2fe] bg-[#00f2fe]/10 text-[#00f2fe]'
                  : 'border-[#272a32] bg-[#1d1f27] text-[#e1e2ec] hover:border-[#32353d]'
                }`}
            >
              {l}x
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            if (onSave) onSave(position, lev);
            onClose();
          }}
          className="w-full py-2.5 rounded-xl bg-[#00f2fe] text-[#002022] font-bold text-xs shadow-md transition-all active:scale-[0.99] mt-2"
        >
          Confirm {lev}x Leverage
        </button>
      </div>
    </div>
  );
}
