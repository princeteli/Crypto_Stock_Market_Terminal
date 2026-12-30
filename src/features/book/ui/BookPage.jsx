// ============================================================
// LAYER 4 — UI: BookPage Component
// Recreated from the provided HTML template, fully responsive for
// Mobile, Tablet, and Desktop with precision aggregation & live tape.
// ============================================================
import { useState } from 'react';
import { useBook } from '../hooks/useBook';
import { useTerminal } from '../../terminal/hooks/useTerminal';
import BookTelemetryHud from './components/BookTelemetryHud';
import BookControls from './components/BookControls';
import OrderBookMatrix from './components/OrderBookMatrix';
import MarketTradeStream from './components/MarketTradeStream';
import TacticalExecutionBar from './components/TacticalExecutionBar';

export default function BookPage({ currentPrice, selectedCoin, onSelectPrice }) {
  const {
    symbol,
    precision,
    setPrecision,
    viewMode,
    setViewMode,
    midPrice,
    indexPrice,
    spread24h,
    spreadAmount,
    spreadPct,
    asks,
    bids,
    trades,
    instantOrder,
  } = useBook(currentPrice, selectedCoin);

  const coinSymbol = selectedCoin?.symbol || 'BTC';
  const { setActivePanel } = useTerminal();
  const [toastMsg, setToastMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleInstantBuy = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await instantOrder('BUY', 0.5);
      setToastMsg(`Executed MARKET BUY for 0.5 ${coinSymbol} at $${midPrice.toLocaleString()}!`);
      setTimeout(() => setToastMsg(null), 3500);
    } catch (err) {
      setToastMsg(`Buy Notice: ${err.message}`);
      setTimeout(() => setToastMsg(null), 3500);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInstantSell = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await instantOrder('SELL', 0.5);
      setToastMsg(`Executed MARKET SELL for 0.5 ${coinSymbol} at $${midPrice.toLocaleString()}!`);
      setTimeout(() => setToastMsg(null), 3500);
    } catch (err) {
      setToastMsg(`Sell Notice: ${err.message}`);
      setTimeout(() => setToastMsg(null), 3500);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectPrice = (p) => {
    if (onSelectPrice) {
      onSelectPrice(p);
      return;
    }
    setToastMsg(`Selected Price: $${p.toLocaleString()}`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="w-full flex flex-col gap-3 select-none pb-8 max-w-6xl mx-auto">
      {/* ── Toast Notification ─────────────────────────────────── */}
      {toastMsg && (
        <div className="p-2.5 rounded-xl bg-[#00f2fe]/15 border border-[#00f2fe]/40 text-[#00f2fe] text-xs font-semibold text-center animate-in fade-in duration-200">
          ⚡ {toastMsg}
        </div>
      )}

      {/* ── Telemetry Sub-Header HUD ──────────────────────────── */}
      <BookTelemetryHud
        symbol={symbol}
        type="PERP"
        markPrice={midPrice}
        indexPrice={indexPrice}
        spread24h={spread24h}
      />

      {/* ── Controls: Precision Micro-Pills & View Mode Buttons ── */}
      <BookControls
        precision={precision}
        onPrecisionChange={setPrecision}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* ── Responsive Layout: Mobile (Vertical) vs Tablet/PC (Multi-Column) ── */}
      <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] lg:grid-cols-[1.4fr_1fr] gap-3.5 items-start">
        {/* Left Column: Interactive Depth & Order Book Matrix */}
        <div className="flex flex-col gap-3">
          <OrderBookMatrix
            asks={asks}
            bids={bids}
            midPrice={midPrice}
            spreadAmount={spreadAmount}
            spreadPct={spreadPct}
            viewMode={viewMode}
            onSelectPrice={handleSelectPrice}
          />
        </div>

        {/* Right Column: Real-Time Market Trade Stream (Tape) + Tactical Controls */}
        <div className="flex flex-col gap-3">
          <MarketTradeStream trades={trades} />

          {/* Sticky Tactical Execution Segmented Controls */}
          <TacticalExecutionBar
            onBuy={handleInstantBuy}
            onSell={handleInstantSell}
            disabled={submitting}
          />
        </div>
      </div>
    </div>
  );
}
