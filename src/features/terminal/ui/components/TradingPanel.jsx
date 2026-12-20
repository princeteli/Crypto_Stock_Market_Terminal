// ============================================================
// LAYER 4 — UI: TradingPanel — quick order entry in terminal
// ============================================================
import OrderForm from '../../../order/ui/components/OrderForm';
// path: terminal/ui/components → ../../.. → features/ → order/ui/components ✓
import { useTerminal } from '../../hooks/useTerminal';

export default function TradingPanel() {
  const { selectedCoin, selectedLivePrice } = useTerminal();

  return (
    <div className="w-72 flex-shrink-0 overflow-y-auto bg-[#0a0b0d] border-l border-slate-800">
      <div className="px-4 py-3 border-b border-slate-800">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Trade</span>
      </div>
      <div className="p-3">
        <OrderForm
          selectedCoin={selectedCoin}
          currentPrice={selectedLivePrice?.price ?? null}
        />
      </div>
    </div>
  );
}
