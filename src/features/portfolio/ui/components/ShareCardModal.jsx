// ============================================================
// LAYER 4 — UI: ShareCardModal Component
// High-tech Crypto PnL Card generator
// ============================================================

export default function ShareCardModal({ position, isOpen, onClose }) {
  if (!isOpen || !position) return null;

  const isProfit = position.pnl >= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 select-none">
      <div className="bg-[#191b23] border border-[#272a32] rounded-2xl max-w-sm w-full p-5 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#272a32]">
          <h3 className="text-white font-bold text-sm">Position Performance Card</h3>
          <button onClick={onClose} className="text-[#b9cacb] hover:text-white p-1">✕</button>
        </div>

        {/* The Visual Card */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#10131a] to-[#1d1f27] border border-[#272a32] p-5 shadow-inner flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[#00f2fe] font-black tracking-tight text-sm">⚡ CMT</span>
              <span className="text-[#b9cacb] text-[10px]">DERIVATIVES</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#272a32] text-xs font-mono font-bold text-[#e1e2ec]">
              {position.leverage}
            </span>
          </div>

          <div className="flex items-center justify-between mt-1">
            <span className="text-base font-extrabold text-white">{position.symbol}</span>
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded
              ${position.side === 'LONG' ? 'bg-[#7dffa2]/15 text-[#7dffa2]' : 'bg-[#ffb4ab]/15 text-[#ffb4ab]'}`}>
              {position.side}
            </span>
          </div>

          <div className="flex flex-col my-2">
            <span className="text-[10px] text-[#b9cacb] uppercase font-semibold">Unrealized ROI</span>
            <div className={`text-3xl font-extrabold font-mono tracking-tight flex items-center
              ${isProfit ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'}`}>
              <span>{isProfit ? '+' : ''}{position.roi.toFixed(2)}%</span>
            </div>
            <span className={`text-xs font-mono font-semibold ${isProfit ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'}`}>
              {isProfit ? '+' : ''}${Math.abs(position.pnl).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-[#272a32] pt-2 text-[#b9cacb]">
            <div>
              <span>Entry: </span>
              <strong className="text-white">${position.entryPrice.toLocaleString()}</strong>
            </div>
            <div className="text-right">
              <span>Mark: </span>
              <strong className="text-white">${position.markPrice.toLocaleString()}</strong>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#00f2fe] text-[#002022] font-bold text-xs shadow-md transition-all active:scale-[0.99]"
        >
          Close & Save
        </button>
      </div>
    </div>
  );
}
