// ============================================================
// LAYER 4 — UI: QuickActions Component
// 4-Button Action Grid: Deposit, Withdraw, Transfer, Borrow
// with micro-interactions and dialog support.
// ============================================================

export default function QuickActions({ onDeposit, onWithdraw, onTransfer, onBorrow }) {
  return (
    <div className="grid grid-cols-4 gap-2 select-none">
      {/* Deposit */}
      <button
        onClick={onDeposit}
        className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-[#1d1f27] hover:bg-[#272a32] active:scale-95 transition-all border border-[#272a32]/60 group shadow-sm"
      >
        <div className="w-8 h-8 rounded-full bg-[#00f2fe]/10 flex items-center justify-center text-[#00f2fe] mb-1 group-hover:scale-105 transition-transform">
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
        </div>
        <span className="text-[11px] font-semibold text-[#e1e2ec]">Deposit</span>
      </button>

      {/* Withdraw */}
      <button
        onClick={onWithdraw}
        className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-[#1d1f27] hover:bg-[#272a32] active:scale-95 transition-all border border-[#272a32]/60 group shadow-sm"
      >
        <div className="w-8 h-8 rounded-full bg-[#32353d] flex items-center justify-center text-[#e1e2ec] mb-1 group-hover:scale-105 transition-transform">
          <span className="material-symbols-outlined text-[18px]">arrow_circle_up</span>
        </div>
        <span className="text-[11px] font-semibold text-[#e1e2ec]">Withdraw</span>
      </button>

      {/* Transfer */}
      <button
        onClick={onTransfer}
        className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-[#1d1f27] hover:bg-[#272a32] active:scale-95 transition-all border border-[#272a32]/60 group shadow-sm"
      >
        <div className="w-8 h-8 rounded-full bg-[#32353d] flex items-center justify-center text-[#e1e2ec] mb-1 group-hover:scale-105 transition-transform">
          <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
        </div>
        <span className="text-[11px] font-semibold text-[#e1e2ec]">Transfer</span>
      </button>

      {/* Borrow */}
      <button
        onClick={onBorrow}
        className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-[#1d1f27] hover:bg-[#272a32] active:scale-95 transition-all border border-[#272a32]/60 group shadow-sm"
      >
        <div className="w-8 h-8 rounded-full bg-[#32353d] flex items-center justify-center text-[#6ff6ff] mb-1 group-hover:scale-105 transition-transform">
          <span className="material-symbols-outlined text-[18px]">account_balance</span>
        </div>
        <span className="text-[11px] font-semibold text-[#e1e2ec]">Borrow</span>
      </button>
    </div>
  );
}
