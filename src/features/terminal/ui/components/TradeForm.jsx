// ============================================================
// LAYER 4 — UI: TradeForm Component
// Exact match to screenshot's derivatives order execution panel:
// Open Long / Open Short, Limit/Market selector, Leverage pill (10x CROSS),
// Order Price with USE LAST, Contract Size with Max, Percentage pills,
// and Margin / Liq calculations with a bold primary action button.
// ============================================================
import { useState, useEffect } from 'react';
import { useOrder } from '../../../order/hooks/useOrder';
import { useAuth } from '../../../auth/hooks/useAuth';
import { DEFAULT_TERMINAL_DATA } from '../../api/terminalService';

export default function TradeForm({ currentPrice, selectedOrderPrice, selectedCoin, onOrderSuccess }) {
  const { placeOrder, placing, error, clearError } = useOrder();
  const { user } = useAuth();

  const activePrice = currentPrice || DEFAULT_TERMINAL_DATA.price;

  // Form State
  const [side, setSide] = useState('long'); // 'long' | 'short'
  const [orderType, setOrderType] = useState('limit'); // 'limit' | 'market' | 'stop'
  const [leverage, setLeverage] = useState(10);
  const [marginMode, setMarginMode] = useState('CROSS'); // 'CROSS' | 'ISOLATED'
  const [priceInput, setPriceInput] = useState(activePrice.toFixed(2));
  const [sizeInput, setSizeInput] = useState('0.100');
  const [selectedPct, setSelectedPct] = useState(100);
  const [showLeverageModal, setShowLeverageModal] = useState(false);
  const [showOrderTypeDropdown, setShowOrderTypeDropdown] = useState(false);
  const [notification, setNotification] = useState(null);

  // Keep price updated in market mode, or when user clicks an OrderBook price in limit/stop mode
  useEffect(() => {
    if (orderType === 'market') {
      const decimals = activePrice >= 100 ? 2 : activePrice >= 1 ? 3 : 4;
      setPriceInput(activePrice.toFixed(decimals));
    }
  }, [activePrice, orderType]);

  useEffect(() => {
    if (selectedOrderPrice?.price && orderType !== 'market') {
      const decimals = selectedOrderPrice.price >= 100 ? 2 : selectedOrderPrice.price >= 1 ? 3 : 4;
      setPriceInput(selectedOrderPrice.price.toFixed(decimals));
    }
  }, [selectedOrderPrice, orderType]);

  const parsedPriceInput = parseFloat(priceInput);
  const numPrice = orderType === 'market' ? activePrice : (Number.isFinite(parsedPriceInput) ? parsedPriceInput : 0);
  const parsedSizeInput = parseFloat(sizeInput);
  const numSize = Number.isFinite(parsedSizeInput) ? parsedSizeInput : 0;

  // Position value = Size * Price
  const positionValue = numSize * numPrice;
  // Required margin = Position Value / Leverage
  const requiredMargin = leverage > 0 ? positionValue / leverage : positionValue;
  // Estimated liquidation price
  const estLiqPrice = side === 'long'
    ? numPrice * (1 - 1 / leverage + 0.005)
    : numPrice * (1 + 1 / leverage - 0.005);

  const maxBtc = user?.balance ? ((user.balance * leverage) / numPrice).toFixed(2) : '1.48';

  const handlePctClick = (pct) => {
    setSelectedPct(pct);
    const maxVal = parseFloat(maxBtc) || 1.48;
    const computed = (maxVal * (pct / 100)).toFixed(3);
    setSizeInput(computed);
  };

  const handlePriceStep = (delta) => {
    const cur = parseFloat(priceInput) || activePrice;
    const next = Math.max(cur + delta, 0.1).toFixed(2);
    setPriceInput(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setNotification(null);

    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setNotification({ type: 'error', msg: 'Order price must be greater than 0.' });
      return;
    }
    if (!Number.isFinite(numSize) || numSize <= 0) {
      setNotification({ type: 'error', msg: 'Order quantity must be greater than 0.' });
      return;
    }

    const coin = selectedCoin || {
      coinId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
    };

    try {
      await placeOrder(
        {
          coinId: coin.coinId,
          symbol: coin.symbol,
          name: coin.name,
          type: side === 'long' ? 'buy' : 'sell',
          orderType,
          quantity: numSize,
          price: numPrice,
          leverage: `${leverage}x ${marginMode === 'ISOLATED' ? 'Isolated' : 'Cross'}`,
          leverageValue: leverage,
        },
        activePrice
      );

      setNotification({
        type: 'success',
        msg: `Order placed: Open ${side.toUpperCase()} ${numSize} ${coin.symbol} at $${numPrice.toLocaleString()}!`,
      });

      if (onOrderSuccess) onOrderSuccess();
      setTimeout(() => setNotification(null), 4000);
    } catch (err) {
      setNotification({
        type: 'error',
        msg: err.message || 'Order failed',
      });
    }
  };

  return (
    <div className="flex flex-col bg-[#0B0E14] rounded-lg border border-[#161B26] p-3 gap-2.5 text-xs select-none relative">
      {/* ── Open Long / Open Short Switch ─────────────────────── */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSide('long')}
          className={`py-2 rounded-md font-bold text-xs tracking-wide transition-all shadow-sm
            ${side === 'long'
              ? 'bg-[#25F497] text-[#0B0E14] shadow-[#25F497]/20 shadow-md'
              : 'bg-[#141A24] text-[#94A3B8] hover:text-white hover:bg-[#1A2230]'
            }`}
        >
          Open Long
        </button>

        <button
          type="button"
          onClick={() => setSide('short')}
          className={`py-2 rounded-md font-bold text-xs tracking-wide transition-all shadow-sm
            ${side === 'short'
              ? 'bg-[#FF6871] text-white shadow-[#FF6871]/20 shadow-md'
              : 'bg-[#141A24] text-[#94A3B8] hover:text-white hover:bg-[#1A2230]'
            }`}
        >
          Open Short
        </button>
      </div>

      {/* ── Order Type & Leverage Selector Row ─────────────────── */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        {/* Order Type Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowOrderTypeDropdown(!showOrderTypeDropdown)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#131824] hover:bg-[#182030] text-[#CBD5E1] font-medium border border-[#1C2436] transition-colors"
          >
            <span className="capitalize">{orderType === 'limit' ? 'Limit Order' : orderType === 'market' ? 'Market Order' : 'Stop Limit'}</span>
            <svg className="w-3.5 h-3.5 text-[#64748B]" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>

          {showOrderTypeDropdown && (
            <div className="absolute left-0 mt-1 w-32 bg-[#121622] border border-[#222B3D] rounded-lg shadow-xl z-30 py-1">
              {['limit', 'market', 'stop'].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setOrderType(t); setShowOrderTypeDropdown(false); }}
                  className="w-full text-left px-3 py-1.5 text-xs text-[#CBD5E1] hover:bg-[#1C2538] hover:text-white capitalize"
                >
                  {t === 'limit' ? 'Limit Order' : t === 'market' ? 'Market Order' : 'Stop Limit'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Leverage Pill */}
        <button
          type="button"
          onClick={() => setShowLeverageModal(true)}
          className="px-2.5 py-1.5 rounded-md bg-[#131824] hover:bg-[#182030] text-[#00E5FF] font-mono font-bold border border-[#1C2436] flex items-center gap-1"
        >
          <span>{leverage}x</span>
          <span className="text-[#94A3B8] font-sans font-semibold text-[11px]">{marginMode}</span>
        </button>
      </div>

      {/* ── Order Price Input ─────────────────────────────────── */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#64748B] font-medium">Order Price</span>
          <button
            type="button"
            onClick={() => setPriceInput(activePrice.toFixed(2))}
            className="text-[#00E5FF] hover:underline font-bold text-[10px] uppercase tracking-wider"
          >
            USE LAST
          </button>
        </div>

        <div className="flex items-center bg-[#10141E] border border-[#1C2333] rounded-md px-1 py-1 focus-within:border-[#00E5FF] transition-colors">
          <button
            type="button"
            onClick={() => handlePriceStep(-0.5)}
            className="w-7 h-7 flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-[#1A2234] rounded text-sm font-bold"
          >
            −
          </button>
          <input
            type="number"
            step="any"
            value={orderType === 'market' ? 'Market' : priceInput}
            disabled={orderType === 'market'}
            onChange={e => setPriceInput(e.target.value)}
            className="flex-1 bg-transparent text-center font-mono font-bold text-white text-xs sm:text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handlePriceStep(0.5)}
            className="w-7 h-7 flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-[#1A2234] rounded text-sm font-bold"
          >
            +
          </button>
        </div>
      </div>

      {/* ── Contract Size Input ───────────────────────────────── */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#64748B] font-medium">Contract Size</span>
          <span className="text-[#64748B]">Max: <strong className="text-[#94A3B8] font-mono">{maxBtc} {selectedCoin?.symbol || 'BTC'}</strong></span>
        </div>

        <div className="flex items-center justify-between bg-[#10141E] border border-[#1C2333] rounded-md px-3 py-1.5 focus-within:border-[#00E5FF] transition-colors">
          <input
            type="number"
            step="any"
            value={sizeInput}
            onChange={e => setSizeInput(e.target.value)}
            placeholder="0.100"
            className="flex-1 bg-transparent font-mono font-bold text-white text-xs sm:text-sm focus:outline-none"
          />
          <span className="text-[#94A3B8] font-bold text-xs font-mono ml-2">{selectedCoin?.symbol || 'BTC'}</span>
        </div>
      </div>

      {/* ── Percentage Preset Buttons ─────────────────────────── */}
      <div className="grid grid-cols-4 gap-1.5 pt-1">
        {[25, 50, 75, 100].map(pct => {
          const active = selectedPct === pct;
          return (
            <button
              key={pct}
              type="button"
              onClick={() => handlePctClick(pct)}
              className={`py-1 rounded text-[11px] font-mono font-semibold transition-all
                ${active
                  ? 'bg-[#18283C] text-[#00E5FF] border border-[#00E5FF]/40 shadow-sm'
                  : 'bg-[#10141E] text-[#64748B] hover:text-[#94A3B8] border border-[#1A2234]'
                }`}
            >
              {pct}%
            </button>
          );
        })}
      </div>

      {/* ── Margin & Position Calculations ────────────────────── */}
      <div className="flex flex-col gap-1.5 pt-2 border-t border-[#161B26] text-[11px]">
        <div className="flex justify-between">
          <span className="text-[#64748B]">Est. Liq Price</span>
          <span className="font-mono font-semibold text-[#FF6871]">
            ${estLiqPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-[#64748B]">Required Margin</span>
          <span className="font-mono font-semibold text-[#E2E8F0]">
            ${requiredMargin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-[#64748B]">Position Value</span>
          <span className="font-mono font-semibold text-[#E2E8F0]">
            ${positionValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
          </span>
        </div>
      </div>

      {/* ── Error or Success Notification ─────────────────────── */}
      {notification && (
        <div className={`p-2 rounded text-[11px] font-medium border
          ${notification.type === 'success'
            ? 'bg-[#25F497]/10 text-[#25F497] border-[#25F497]/30'
            : 'bg-[#FF6871]/10 text-[#FF6871] border-[#FF6871]/30'
          }`}
        >
          {notification.msg}
        </div>
      )}

      {error && !notification && (
        <div className="bg-[#FF6871]/10 text-[#FF6871] border border-[#FF6871]/30 p-2 rounded text-[11px]">
          {error}
        </div>
      )}

      {/* ── Primary Action Button ─────────────────────────────── */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={placing}
        className={`w-full py-3 px-4 rounded-lg font-bold text-sm tracking-wide flex items-center justify-center gap-1.5 transition-all transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-md mt-1
          ${side === 'long'
            ? 'bg-[#25F497] hover:bg-[#34F8A3] text-[#0A0D14] shadow-[#25F497]/25'
            : 'bg-[#FF6871] hover:bg-[#FF7A82] text-white shadow-[#FF6871]/25'
          }`}
      >
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
        <span>
          {placing
            ? 'PLACING ORDER...'
            : side === 'long'
            ? 'OPEN LONG (BUY)'
            : 'OPEN SHORT (SELL)'
          }
        </span>
      </button>

      {/* ── Leverage & Margin Modal ───────────────────────────── */}
      {showLeverageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#10141E] border border-[#222B3D] rounded-xl p-5 max-w-xs w-full shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#1C2436]">
              <h4 className="text-white font-bold text-sm">Adjust Leverage</h4>
              <button onClick={() => setShowLeverageModal(false)} className="text-[#64748B] hover:text-white">✕</button>
            </div>

            {/* Mode: Cross vs Isolated */}
            <div className="grid grid-cols-2 gap-2">
              {['CROSS', 'ISOLATED'].map(m => (
                <button
                  key={m}
                  onClick={() => setMarginMode(m)}
                  className={`py-1.5 rounded font-bold text-xs transition-colors
                    ${marginMode === m ? 'bg-[#00E5FF] text-black' : 'bg-[#182030] text-[#94A3B8]'}`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Leverage buttons */}
            <div className="grid grid-cols-4 gap-2">
              {[2, 5, 10, 20, 25, 50, 75, 100].map(l => (
                <button
                  key={l}
                  onClick={() => setLeverage(l)}
                  className={`py-2 rounded font-mono font-bold text-xs border transition-all
                    ${leverage === l
                      ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF]'
                      : 'border-[#1C2436] bg-[#141A26] text-[#94A3B8] hover:text-white'
                    }`}
                >
                  {l}x
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowLeverageModal(false)}
              className="w-full py-2.5 rounded-lg bg-[#25F497] text-black font-bold text-xs mt-1"
            >
              Confirm {leverage}x {marginMode}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
