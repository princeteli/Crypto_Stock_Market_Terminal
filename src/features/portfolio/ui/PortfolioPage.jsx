// ============================================================
// LAYER 4 — UI: PortfolioPage Component
// Recreated from the provided HTML template, fully responsive for
// Mobile, Tablet, and Desktop with interactive state & modals.
// ============================================================
import { useState } from 'react';
import { usePortfolio } from '../hooks/usePortfolio';
import { useAuth } from '../../auth/hooks/useAuth';
import { useOrder } from '../../order/hooks/useOrder';
import BalanceCard from './components/BalanceCard';
import QuickActions from './components/QuickActions';
import RiskHealthAccordion from './components/RiskHealthAccordion';
import PositionCard from './components/PositionCard';
import DepositModal from './components/DepositModal';
import ShareCardModal from './components/ShareCardModal';
import AdjustLeverageModal from './components/AdjustLeverageModal';

// Initial Positions from HTML Template
const INITIAL_POSITIONS = [
  {
    id: 'pos-btc',
    side: 'LONG',
    symbol: 'BTC/USDT',
    type: 'Perp',
    leverage: '10x Cross',
    sizeLabel: 'Size: 1.048 BTC ($70,656.68)',
    pnl: 4820.50,
    roi: 71.40,
    entryPrice: 64200.00,
    markPrice: 67420.50,
    liqPrice: 58100.00,
    margin: 6742.00,
    tpSl: { tp: '70,000.00', sl: '62,500.00' },
  },
  {
    id: 'pos-nvda',
    side: 'LONG',
    symbol: 'NVDA-PERP',
    type: 'Synthetic',
    leverage: '5x',
    sizeLabel: 'Size: 40 Shares ($5,136.00)',
    pnl: 1240.20,
    roi: 34.20,
    entryPrice: 120.10,
    markPrice: 128.40,
    liqPrice: 96.08,
  },
];

export default function PortfolioPage() {
  const { summary, holdings, loading, error, refresh } = usePortfolio();
  const { user } = useAuth();
  const { openOrders, cancelOrder, placeOrder } = useOrder();

  const [activeTab, setActiveTab] = useState('positions'); // 'positions' | 'orders'
  const [perpsOnly, setPerpsOnly] = useState(false);
  const [positions, setPositions] = useState(INITIAL_POSITIONS);

  // Modals
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [selectedSharePos, setSelectedSharePos] = useState(null);
  const [selectedLevPos, setSelectedLevPos] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  const handleClosePosition = async (pos) => {
    if (pos.id?.startsWith('holding-') && pos.coinId) {
      try {
        await placeOrder(
          {
            coinId: pos.coinId,
            symbol: pos.symbol,
            name: pos.name || pos.symbol,
            type: 'sell',
            orderType: 'market',
            quantity: pos.rawQuantity,
            price: pos.markPrice,
          },
          pos.markPrice
        );
        setActionNotice(`Sold ${pos.rawQuantity} ${pos.symbol} at market price!`);
      } catch (err) {
        setActionNotice(`Close failed: ${err.message}`);
      }
      setTimeout(() => setActionNotice(null), 3500);
      return;
    }

    setPositions(prev => prev.filter(p => p.id !== pos.id));
    setActionNotice(`Closed position for ${pos.symbol} at market price!`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleSaveLeverage = (pos, newLev) => {
    setPositions(prev =>
      prev.map(p => (p.id === pos.id ? { ...p, leverage: `${newLev}x Cross` } : p))
    );
    setActionNotice(`Updated ${pos.symbol} leverage to ${newLev}x!`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const displayPositions = perpsOnly
    ? positions.filter(p => p.type.includes('Perp'))
    : positions;

  const totalPositionsCount = displayPositions.length + (holdings ? holdings.length : 0);
  const openOrdersCount = openOrders ? openOrders.length : 0;

  return (
    <div className="w-full flex flex-col gap-3.5 sm:gap-4 select-none pb-8 max-w-6xl mx-auto">
      {/* ── Action Notification Toast ─────────────────────────── */}
      {actionNotice && (
        <div className="p-2.5 rounded-xl bg-[#7dffa2]/15 border border-[#7dffa2]/30 text-[#7dffa2] text-xs font-semibold text-center animate-in fade-in duration-200">
          ✓ {actionNotice}
        </div>
      )}

      {/* ── Top Section: Balance Card + Quick Actions & Risk Telemetry ── */}
      {/* Responsive: 1-column on mobile/tablet, 2-column dashboard on PC */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-3.5 sm:gap-4 items-start">
        {/* Left: Top Portfolio Balance Card with Sparkline */}
        <BalanceCard
          summary={summary}
          userBalance={user?.balance}
        />

        {/* Right: Quick Actions & Collapsible Risk Telemetry */}
        <div className="flex flex-col gap-3 sm:gap-3.5">
          {/* Quick Actions Bar */}
          <QuickActions
            onDeposit={() => setIsDepositOpen(true)}
            onWithdraw={() => {
              setActionNotice('Withdrawal request initiated.');
              setTimeout(() => setActionNotice(null), 3000);
            }}
            onTransfer={() => {
              setActionNotice('Transfer between Spot and Futures ready.');
              setTimeout(() => setActionNotice(null), 3000);
            }}
            onBorrow={() => {
              setActionNotice('Margin borrow capacity available.');
              setTimeout(() => setActionNotice(null), 3000);
            }}
          />

          {/* Collapsible Risk & Margin Health Telemetry */}
          <RiskHealthAccordion />
        </div>
      </div>

      {/* ── Sub-Nav Tabs: Active Positions vs Open Orders ──────── */}
      <div className="flex items-center justify-between pt-1 border-b border-[#272a32]/60 pb-1">
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Active Positions Tab */}
          <button
            onClick={() => setActiveTab('positions')}
            className={`relative pb-2 flex items-center gap-1.5 font-bold text-xs sm:text-sm tracking-tight transition-colors
              ${activeTab === 'positions'
                ? 'text-[#e1e2ec]'
                : 'text-[#b9cacb] hover:text-[#e1e2ec]'
              }`}
          >
            <span>Active Positions</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold
                ${activeTab === 'positions'
                  ? 'bg-[#00f2fe] text-[#002022]'
                  : 'bg-[#272a32] text-[#b9cacb]'
                }`}
            >
              {totalPositionsCount}
            </span>
            {activeTab === 'positions' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00f2fe] rounded-full shadow-[0_0_8px_rgba(0,242,254,0.6)]" />
            )}
          </button>

          {/* Open Orders Tab */}
          <button
            onClick={() => setActiveTab('orders')}
            className={`relative pb-2 flex items-center gap-1.5 font-bold text-xs sm:text-sm tracking-tight transition-colors
              ${activeTab === 'orders'
                ? 'text-[#e1e2ec]'
                : 'text-[#b9cacb] hover:text-[#e1e2ec]'
              }`}
          >
            <span>Open Orders</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold
                ${activeTab === 'orders'
                  ? 'bg-[#00f2fe] text-[#002022]'
                  : 'bg-[#272a32] text-[#b9cacb]'
                }`}
            >
              {openOrdersCount}
            </span>
            {activeTab === 'orders' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00f2fe] rounded-full shadow-[0_0_8px_rgba(0,242,254,0.6)]" />
            )}
          </button>
        </div>

        {/* Filter: Perps Only */}
        <button
          onClick={() => setPerpsOnly(!perpsOnly)}
          className={`flex items-center gap-1 text-[11px] font-semibold transition-colors
            ${perpsOnly ? 'text-[#00f2fe]' : 'text-[#b9cacb] hover:text-[#e1e2ec]'}`}
        >
          <span className="material-symbols-outlined text-[16px]">filter_list</span>
          <span>Perps Only</span>
        </button>
      </div>

      {/* ── Content: Positions Grid or Open Orders List ───────── */}
      {activeTab === 'positions' && (
        <div className="flex flex-col gap-3">
          {/* Primary Positions Grid: Responsive 1-col on mobile, 2-col on tablet/PC */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayPositions.map(pos => (
              <PositionCard
                key={pos.id}
                position={pos}
                onLeverage={(p) => setSelectedLevPos(p)}
                onClose={handleClosePosition}
                onShare={(p) => setSelectedSharePos(p)}
              />
            ))}
          </div>

          {/* User's dynamic paper-trading spot holdings (if any) */}
          {holdings && holdings.length > 0 && (
            <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-[#272a32]/50">
              <span className="text-xs font-bold text-[#b9cacb] uppercase tracking-wider">
                Spot Holdings &amp; Real-time Positions ({holdings.length})
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {holdings.map(h => (
                  <PositionCard
                    key={`holding-${h.coinId}`}
                    position={{
                      id: `holding-${h.coinId}`,
                      side: 'LONG',
                      symbol: `${h.symbol.toUpperCase()}/USDT`,
                      type: 'Spot Position',
                      leverage: '1x Spot',
                      sizeLabel: `Size: ${h.quantity.toFixed(4)} ${h.symbol.toUpperCase()} ($${(h.currentValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })})`,
                      pnl: h.pnl || 0,
                      roi: h.pnlPct || 0,
                      entryPrice: h.avgCost || 0,
                      markPrice: h.currentPrice || 0,
                      liqPrice: 0,
                      margin: h.totalCost || 0,
                    }}
                    onClose={() =>
                      handleClosePosition({
                        id: `holding-${h.coinId}`,
                        coinId: h.coinId,
                        symbol: h.symbol,
                        name: h.name,
                        rawQuantity: h.quantity,
                        markPrice: h.currentPrice || h.avgCost || 0,
                      })
                    }
                    onShare={(p) => setSelectedSharePos(p)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Content: Open Orders View ─────────────────────────── */}
      {activeTab === 'orders' && (
        <div className="flex flex-col rounded-xl bg-[#191b23] border border-[#272a32]/60 overflow-hidden shadow-sm">
          {openOrders && openOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#272a32] text-[#b9cacb] text-[10px] uppercase">
                    <th className="py-2.5 px-3 text-left">Symbol</th>
                    <th className="py-2.5 px-3 text-center">Type</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#272a32]/40">
                  {openOrders.map(o => (
                    <tr key={o.id} className="hover:bg-[#1d1f27] transition-colors">
                      <td className="py-2.5 px-3 font-bold text-white">{o.symbol?.toUpperCase()}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold
                          ${o.type === 'buy' ? 'bg-[#7dffa2]/15 text-[#7dffa2]' : 'bg-[#ffb4ab]/15 text-[#ffb4ab]'}`}>
                          {o.type?.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#e1e2ec]">${o.price?.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right text-[#b9cacb]">{o.quantity}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-white">${o.total?.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => cancelOrder(o.id)}
                          className="px-2 py-0.5 rounded bg-[#32353d] hover:bg-[#ffb4ab]/20 hover:text-[#ffb4ab] text-[10px] text-[#b9cacb] transition-colors"
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center flex flex-col items-center justify-center gap-1 text-[#b9cacb]">
              <span className="material-symbols-outlined text-[32px] text-[#32353d]">assignment</span>
              <p className="font-semibold text-xs text-[#e1e2ec] mt-1">No Open Orders</p>
              <p className="text-[11px]">Pending limit and trigger orders will appear here.</p>
            </div>
          )}
        </div>
      )}

      {/* ── Modals ────────────────────────────────────────────── */}
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
      />

      <ShareCardModal
        position={selectedSharePos}
        isOpen={!!selectedSharePos}
        onClose={() => setSelectedSharePos(null)}
      />

      <AdjustLeverageModal
        position={selectedLevPos}
        isOpen={!!selectedLevPos}
        onClose={() => setSelectedLevPos(null)}
        onSave={handleSaveLeverage}
      />
    </div>
  );
}
