// ============================================================
// LAYER 4 — UI: OrderBook Component
// Matching the screenshot's dual-tier order book (Asks, Mid-price, Bids)
// with visual horizontal depth bars and Book Spread sentiment gauge.
// ============================================================
import { useMemo } from 'react';
import { DEFAULT_TERMINAL_DATA } from '../../api/terminalService';

export default function OrderBook({ currentPrice, onSelectPrice }) {
  const midPrice = currentPrice || DEFAULT_TERMINAL_DATA.price;
  const decimals = midPrice >= 100 ? 2 : midPrice >= 1 ? 3 : 4;

  // Generate realistic asks and bids centered around midPrice (scaled to asset price)
  const { asks, bids, maxTotal } = useMemo(() => {
    const tick =
      midPrice >= 1000
        ? 0.5
        : midPrice >= 10
          ? 0.05
          : midPrice >= 1
            ? 0.005
            : Math.max(midPrice * 0.001, 0.0001);

    const rawAsks = [
      { price: midPrice + tick * 4, qty: 0.842 },
      { price: midPrice + tick * 3, qty: 0.510 },
      { price: midPrice + tick * 1, qty: 0.245 },
    ];

    const rawBids = [
      { price: Math.max(0.0001, midPrice - tick * 1), qty: 0.380 },
      { price: Math.max(0.0001, midPrice - tick * 2), qty: 0.712 },
      { price: Math.max(0.0001, midPrice - tick * 4), qty: 1.194 },
    ];

    let askSum = 0;
    const asksWithTotal = rawAsks.map(a => {
      askSum += a.qty;
      return { ...a, total: askSum };
    });

    let bidSum = 0;
    const bidsWithTotal = rawBids.map(b => {
      bidSum += b.qty;
      return { ...b, total: bidSum };
    });

    const maxTotal = Math.max(askSum, bidSum, 2.5);

    return {
      asks: asksWithTotal,
      bids: bidsWithTotal,
      maxTotal,
    };
  }, [midPrice]);

  return (
    <div className="flex flex-col bg-[#0B0E14] rounded-lg border border-[#161B26] p-2.5 h-full select-none">
      {/* ── Table Header ──────────────────────────────────────── */}
      <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B] uppercase tracking-wider pb-1.5 border-b border-[#161B26]">
        <span>Price</span>
        <span>Qty</span>
      </div>

      {/* ── Asks (Sells in Red) ────────────────────────────────── */}
      <div className="flex flex-col gap-1 py-1.5">
        {asks.map((ask, idx) => {
          const depthPct = Math.min((ask.total / maxTotal) * 100, 100);
          return (
            <div
              key={`ask-${idx}`}
              onClick={() => onSelectPrice && onSelectPrice(ask.price)}
              className="relative flex items-center justify-between text-xs py-1 px-1 rounded cursor-pointer hover:bg-[#1E1418] transition-colors overflow-hidden group"
            >
              {/* Red Depth Bar */}
              <div
                className="absolute right-0 top-0 bottom-0 bg-[#FF6871]/15 group-hover:bg-[#FF6871]/25 transition-all"
                style={{ width: `${depthPct}%` }}
              />
              <span className="relative z-10 font-mono font-medium text-[#FF6871]">
                {ask.price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
              </span>
              <span className="relative z-10 font-mono text-[#94A3B8]">
                {ask.qty.toFixed(3)}
              </span>
            </div>
          );
        })}
      </div>

      {/* ── Mid Market Price ──────────────────────────────────── */}
      <div
        onClick={() => onSelectPrice && onSelectPrice(midPrice)}
        className="my-1 py-1.5 px-1 flex items-center justify-between cursor-pointer border-y border-[#161B26] bg-[#0E131C] rounded"
      >
        <span className="text-sm sm:text-base font-bold font-mono text-[#25F497] tracking-tight">
          {midPrice.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
        </span>
        <span className="text-[#25F497] text-sm font-bold flex items-center">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M7 17L17 7M17 7H7M17 7V17" />
          </svg>
        </span>
      </div>

      {/* ── Bids (Buys in Green) ───────────────────────────────── */}
      <div className="flex flex-col gap-1 py-1.5">
        {bids.map((bid, idx) => {
          const depthPct = Math.min((bid.total / maxTotal) * 100, 100);
          return (
            <div
              key={`bid-${idx}`}
              onClick={() => onSelectPrice && onSelectPrice(bid.price)}
              className="relative flex items-center justify-between text-xs py-1 px-1 rounded cursor-pointer hover:bg-[#11231D] transition-colors overflow-hidden group"
            >
              {/* Green Depth Bar */}
              <div
                className="absolute right-0 top-0 bottom-0 bg-[#25F497]/15 group-hover:bg-[#25F497]/25 transition-all"
                style={{ width: `${depthPct}%` }}
              />
              <span className="relative z-10 font-mono font-medium text-[#25F497]">
                {bid.price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
              </span>
              <span className="relative z-10 font-mono text-[#94A3B8]">
                {bid.qty.toFixed(3)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
