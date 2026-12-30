// ============================================================
// LAYER 4 — UI: TerminalPage Component
// Recreates the exact crypto terminal UI from the screenshot,
// fully responsive across Mobile, Tablet, and Desktop (PC).
// ============================================================
import { useState, useEffect } from 'react';
import { useTerminal } from '../hooks/useTerminal';
import { useOrder } from '../../order/hooks/useOrder';
import TopBarHeader from './components/TopBarHeader';
import CandlestickChart from './components/CandlestickChart';
import BookSpreadBar from './components/BookSpreadBar';
import OrderBook from './components/OrderBook';
import TradeForm from './components/TradeForm';
import BottomNavBar from './components/BottomNavBar';
import PairSelectorModal from './components/PairSelectorModal';
import MarketPage from '../../market/ui/MarketPage';
import BookPage from '../../book/ui/BookPage';
import OrderPage from '../../order/ui/OrderPage';
import PortfolioPage from '../../portfolio/ui/PortfolioPage';
import { DEFAULT_TERMINAL_DATA, getBasePriceForSymbol } from '../api/terminalService';

export default function TerminalPage() {
  const {
    activePanel,
    setActivePanel,
    selectedCoin,
    selectCoin,
    selectedLivePrice,
    livePrices,
  } = useTerminal();
  const { processOpenOrders } = useOrder();

  useEffect(() => {
    processOpenOrders(livePrices);
  }, [livePrices, processOpenOrders]);

  const [isPairModalOpen, setIsPairModalOpen] = useState(false);
  const [selectedOrderPrice, setSelectedOrderPrice] = useState(null);

  // Reset selected order book price when switching coins
  useEffect(() => {
    setSelectedOrderPrice(null);
  }, [selectedCoin?.symbol]);

  // Live price or fallback to coin's base price
  const curPrice = selectedLivePrice?.price || getBasePriceForSymbol(selectedCoin?.symbol);
  const curChange = selectedLivePrice?.change ?? DEFAULT_TERMINAL_DATA.change;
  const curHigh = selectedLivePrice?.high || curPrice * 1.015;
  const curLow = selectedLivePrice?.low || curPrice * 0.985;

  const handleSelectPair = (pairItem) => {
    selectCoin({
      coinId: pairItem.symbol.toLowerCase(),
      symbol: pairItem.symbol,
      pair: pairItem.pair,
      name: pairItem.name,
    });
  };

  const handleSelectOrderPrice = (p) => {
    setSelectedOrderPrice({ price: p, ts: Date.now() });
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-[#E2E8F0] flex flex-col font-sans select-none overflow-x-hidden">
      {/* ── Top Header Bar (Ping, Pair, Search, Bell, Profile, Stats) ── */}
      <TopBarHeader
        currentPrice={curPrice}
        priceChange={curChange}
        high24h={curHigh}
        low24h={curLow}
        vol24h={selectedLivePrice?.volume}
        selectedCoin={selectedCoin}
        onOpenPairSelector={() => setIsPairModalOpen(true)}
        onOpenSearch={() => setActivePanel('markets')}
      />

      {/* ── Main Body based on Active Panel ───────────────────── */}
      <div className="flex-1 flex flex-col min-h-0 pb-16 sm:pb-14">
        {activePanel === 'terminal' && (
          <div className="flex-1 flex flex-col">
            {/* ── Desktop & Tablet Wide Layout (> 1024px) ────────── */}
            <div className="hidden lg:grid lg:grid-cols-[1fr_320px_340px] xl:grid-cols-[1fr_340px_360px] gap-2.5 p-3 max-w-[1720px] mx-auto w-full flex-1">
              {/* Left Column: Full Candlestick Chart */}
              <div className="flex flex-col bg-[#0B0E14] border border-[#161B26] rounded-xl overflow-hidden shadow-lg">
                <CandlestickChart currentPrice={curPrice} selectedCoin={selectedCoin} />

                {/* Desktop Quick Positions / Live Ticker Bar */}
                <div className="p-3 border-t border-[#161B26] bg-[#090C12] mt-auto">
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-2 font-semibold uppercase">
                    <span>Recent Market Activity</span>
                    <span className="text-[#25F497]">Real-time stream</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                    <div className="bg-[#10141E] p-2 rounded border border-[#182030]">
                      <div className="text-[10px] text-[#64748B]">Last Buy</div>
                      <div className="text-[#25F497] font-bold">${curPrice.toFixed(2)}</div>
                    </div>
                    <div className="bg-[#10141E] p-2 rounded border border-[#182030]">
                      <div className="text-[10px] text-[#64748B]">24h High</div>
                      <div className="text-white font-bold">${curHigh.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                    <div className="bg-[#10141E] p-2 rounded border border-[#182030]">
                      <div className="text-[10px] text-[#64748B]">24h Low</div>
                      <div className="text-white font-bold">${curLow.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                    <div className="bg-[#10141E] p-2 rounded border border-[#182030]">
                      <div className="text-[10px] text-[#64748B]">Index Price</div>
                      <div className="text-[#00E5FF] font-bold">${(curPrice - 1.2).toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Column: Order Book & Book Spread */}
              <div className="flex flex-col gap-2">
                <BookSpreadBar spread={DEFAULT_TERMINAL_DATA.bookSpread} />
                <div className="flex-1">
                  <OrderBook
                    currentPrice={curPrice}
                    onSelectPrice={handleSelectOrderPrice}
                  />
                </div>
              </div>

              {/* Right Column: Derivatives Trade Form */}
              <div className="flex flex-col">
                <TradeForm
                  currentPrice={curPrice}
                  selectedOrderPrice={selectedOrderPrice}
                  selectedCoin={selectedCoin}
                />
              </div>
            </div>

            {/* ── Tablet Layout (768px - 1024px) ────────────────── */}
            <div className="hidden md:flex lg:hidden flex-col gap-3 p-3 max-w-3xl mx-auto w-full">
              {/* Candlestick Chart */}
              <div className="bg-[#0B0E14] border border-[#161B26] rounded-xl overflow-hidden shadow-md">
                <CandlestickChart currentPrice={curPrice} selectedCoin={selectedCoin} />
              </div>

              {/* Spread Bar */}
              <BookSpreadBar spread={DEFAULT_TERMINAL_DATA.bookSpread} />

              {/* Dual Column: Orderbook & Trade Form */}
              <div className="grid grid-cols-[1.1fr_1.3fr] gap-3">
                <OrderBook
                  currentPrice={curPrice}
                  onSelectPrice={handleSelectOrderPrice}
                />
                <TradeForm
                  currentPrice={curPrice}
                  selectedOrderPrice={selectedOrderPrice}
                  selectedCoin={selectedCoin}
                />
              </div>
            </div>

            {/* ── Mobile Layout (< 768px): Exact Match to Screenshot ─ */}
            <div className="flex md:hidden flex-col w-full max-w-md mx-auto">
              {/* 1. Candlestick Chart */}
              <CandlestickChart currentPrice={curPrice} selectedCoin={selectedCoin} />

              {/* 2. Book Spread Bar */}
              <BookSpreadBar spread={DEFAULT_TERMINAL_DATA.bookSpread} />

              {/* 3. Lower Section: Order Book (Left) & Trade Form (Right) */}
              <div className="grid grid-cols-[115px_1fr] sm:grid-cols-[135px_1fr] gap-2 p-2">
                {/* Order Book Column */}
                <OrderBook
                  currentPrice={curPrice}
                  onSelectPrice={handleSelectOrderPrice}
                />

                {/* Trade Form Column */}
                <TradeForm
                  currentPrice={curPrice}
                  selectedOrderPrice={selectedOrderPrice}
                  selectedCoin={selectedCoin}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Other Navigation Panels ─────────────────────────── */}
        {activePanel === 'markets' && (
          <div className="p-3 sm:p-5 max-w-6xl mx-auto w-full flex-1">
            <MarketPage />
          </div>
        )}

        {activePanel === 'book' && (
          <div className="p-3 sm:p-5 max-w-6xl mx-auto w-full flex-1">
            <BookPage
              currentPrice={curPrice}
              selectedCoin={selectedCoin}
              onSelectPrice={(p) => {
                handleSelectOrderPrice(p);
                setActivePanel('terminal');
              }}
            />
          </div>
        )}

        {activePanel === 'portfolio' && (
          <div className="p-3 sm:p-5 max-w-6xl mx-auto w-full flex-1">
            <PortfolioPage />
          </div>
        )}

        {activePanel === 'orders' && (
          <div className="p-3 sm:p-5 max-w-6xl mx-auto w-full flex-1">
            <OrderPage
              selectedCoin={selectedCoin}
              currentPrice={curPrice}
            />
          </div>
        )}
      </div>

      {/* ── Bottom Navigation Dock ────────────────────────────── */}
      <BottomNavBar
        activePanel={activePanel}
        onSelectPanel={(panel) => setActivePanel(panel)}
      />

      {/* ── Pair Selector Modal ───────────────────────────────── */}
      <PairSelectorModal
        isOpen={isPairModalOpen}
        onClose={() => setIsPairModalOpen(false)}
        onSelectPair={handleSelectPair}
      />
    </div>
  );
}
