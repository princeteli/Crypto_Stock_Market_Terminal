// ============================================================
// LAYER 4 — UI: DepositModal Component
// Fast paper-trading deposit dialog to top up funds
// ============================================================
import { useState } from 'react';
import { useAuth } from '../../../auth/hooks/useAuth';

export default function DepositModal({ isOpen, onClose }) {
  const { user, updateBalance } = useAuth();
  const [amount, setAmount] = useState('10000');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDeposit = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    const cur = user?.balance || 100000;
    await updateBalance(cur + val);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 select-none">
      <div className="bg-[#191b23] border border-[#272a32] rounded-2xl max-w-sm w-full p-5 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#272a32]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#00f2fe]/10 text-[#00f2fe] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
            </div>
            <h3 className="text-white font-bold text-sm">Deposit Paper Funds</h3>
          </div>
          <button onClick={onClose} className="text-[#b9cacb] hover:text-white p-1">✕</button>
        </div>

        <p className="text-xs text-[#b9cacb]">
          Select or enter an amount to top-up your paper-trading balance instantly.
        </p>

        {/* Quick Amount Pills */}
        <div className="grid grid-cols-3 gap-2">
          {['5000', '10000', '50000'].map(amt => (
            <button
              key={amt}
              onClick={() => setAmount(amt)}
              className={`py-2 rounded-lg font-mono font-bold text-xs border transition-all
                ${amount === amt
                  ? 'border-[#00f2fe] bg-[#00f2fe]/10 text-[#00f2fe]'
                  : 'border-[#272a32] bg-[#1d1f27] text-[#e1e2ec] hover:border-[#32353d]'
                }`}
            >
              +${parseInt(amt).toLocaleString()}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex items-center bg-[#10131a] border border-[#272a32] rounded-xl px-3 py-2.5">
          <span className="text-[#b9cacb] font-mono mr-2">$</span>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="flex-1 bg-transparent font-mono font-bold text-white text-sm focus:outline-none"
            placeholder="Custom amount"
          />
          <span className="text-xs text-[#b9cacb] font-mono font-bold">USD</span>
        </div>

        {success ? (
          <div className="p-2.5 rounded-lg bg-[#7dffa2]/15 text-[#7dffa2] font-semibold text-xs text-center border border-[#7dffa2]/30">
            ✓ Deposited +${parseFloat(amount).toLocaleString()} successfully!
          </div>
        ) : (
          <button
            onClick={handleDeposit}
            className="w-full py-2.5 rounded-xl bg-[#00f2fe] hover:bg-[#00dce6] text-[#002022] font-bold text-xs shadow-md transition-all active:scale-[0.99]"
          >
            Confirm Deposit
          </button>
        )}
      </div>
    </div>
  );
}
