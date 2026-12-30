// ============================================================
// LAYER 4 — UI: TerminalPage (Simple & Complete Paper Trading UI)
// Clean 2-tab layout:
// - Trade: Live Chart, Active Positions (Real-time PnL), Buy/Sell,
//          Mini Order Book (click to fill limit price), Trade History + CSV
// - Markets: Simple searchable list of top live coins to trade
// ============================================================
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth';
import { useTerminal } from '../hooks/useTerminal';
import { useOrder } from '../../order/hooks/useOrder';
import { usePortfolio } from '../../portfolio/hooks/usePortfolio';
import { useMarket } from '../../market/hooks/useMarket';
import { getBasePriceForSymbol } from '../api/terminalService';
import CandlestickChart from './components/CandlestickChart';
import OrderBook from './components/OrderBook';
import DepositModal from '../../portfolio/ui/components/DepositModal';

export default function TerminalPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    watchlist,
    selectedCoin,
    selectCoin,
    selectedLivePrice,
    livePrices,
  } = useTerminal();
  const {
    placeOrder,
    cancelOrder,
    exportCSV,
    processOpenOrders,
    openOrders,
    executionHistory,
    telemetry,
    placing,
    error,
    clearError,
  } = useOrder();
  const { holdings } = usePortfolio();
  const { coins, loadingCoins } = useMarket();

  // Navigation & Modal state
  const [pageTab, setPageTab] = useState('trade'); // 'trade' | 'markets'
  const [isDepositOpen, setIsDepositOpen] = useState(false);

  // Simple Buy/Sell form state
  const [side, setSide] = useState('buy'); // 'buy' | 'sell'
  const [orderType, setOrderType] = useState('market'); // 'market' | 'limit' | 'stop'
  const [quantity, setQuantity] = useState('0.1');
  const [limitPrice, setLimitPrice] = useState('');
  const [showBook, setShowBook] = useState(false);
  const [toast, setToast] = useState(null);
  const [historyTab, setHistoryTab] = useState('history'); // 'history' | 'open'
  const [closingCoinId, setClosingCoinId] = useState(null);

  // Simple Markets search/filter state
  const [marketSearch, setMarketSearch] = useState('');
  const [marketFilter, setMarketFilter] = useState('all'); // 'all' | 'gainers' | 'losers'

  // Auto-execute open limit/stop orders when live price hits target
  useEffect(() => {
    processOpenOrders(livePrices);
  }, [livePrices, processOpenOrders]);

  const coinSymbol = selectedCoin?.symbol || 'BTC';
  const coinId = selectedCoin?.coinId || 'bitcoin';
  const coinName = selectedCoin?.name || 'Bitcoin';

  // Prefer live WS price, then selectedCoin's market price, then base fallback
  const curPrice =
    selectedLivePrice?.price ||
    selectedCoin?.price ||
    getBasePriceForSymbol(coinSymbol);
  const curChange = selectedLivePrice?.change ?? selectedCoin?.change ?? 0;
  const decimals = curPrice >= 100 ? 2 : curPrice >= 1 ? 3 : 4;

  // Sync limit/stop price input when coin or orderType changes
  useEffect(() => {
    if (orderType !== 'market') {
      setLimitPrice(curPrice.toFixed(decimals));
    }
  }, [coinSymbol, decimals, orderType]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real-time enriched holdings using livePrices
  const liveHoldings = useMemo(() => {
    if (!holdings || !holdings.length) return [];
    return holdings.map((h) => {
      const baseSym = h.symbol?.split('/')[0]?.toUpperCase();
      const liveTick = baseSym ? livePrices?.[baseSym]?.price : null;
      const markPrice = Number.isFinite(liveTick) && liveTick > 0 ? liveTick : h.currentPrice;
      const currentValue = markPrice * h.quantity;
      const pnl = currentValue - h.totalCost;
      const pnlPct = h.totalCost > 0 ? (pnl / h.totalCost) * 100 : 0;
      return {
        ...h,
        markPrice,
        currentValue,
        pnl,
        pnlPct,
      };
    });
  }, [holdings, livePrices]);

  const holdingsValue = useMemo(
    () => liveHoldings.reduce((sum, h) => sum + (h.currentValue || 0), 0),
    [liveHoldings]
  );
  const unrealizedPnl = useMemo(
    () => liveHoldings.reduce((sum, h) => sum + (h.pnl || 0), 0),
    [liveHoldings]
  );
  const realizedPnl = telemetry?.totalRealizedPnl ?? 0;
  const totalPnl = unrealizedPnl + realizedPnl;

  const heldForSelected = useMemo(() => {
    const found = liveHoldings.find((h) => h.coinId === coinId);
    return found ? found.quantity : 0;
  }, [liveHoldings, coinId]);

  const balance = user?.balance ?? 0;
  const netWorth = balance + holdingsValue;
  const parsedQty = parseFloat(quantity);
  const parsedLimit = parseFloat(limitPrice);
  const execPrice = orderType === 'market' ? curPrice : (Number.isFinite(parsedLimit) ? parsedLimit : 0);
  const estTotal = (Number.isFinite(parsedQty) ? parsedQty : 0) * execPrice;

  // Filtered coins for simple Markets tab
  const filteredMarkets = useMemo(() => {
    let list = coins || [];
    if (marketSearch.trim()) {
      const q = marketSearch.toLowerCase().trim();
      list = list.filter(
        (c) => c.symbol?.toLowerCase().includes(q) || c.name?.toLowerCase().includes(q)
      );
    }
    if (marketFilter === 'gainers') {
      list = [...list].filter((c) => (c.price_change_percentage_24h || 0) > 0)
        .sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0));
    } else if (marketFilter === 'losers') {
      list = [...list].filter((c) => (c.price_change_percentage_24h || 0) < 0)
        .sort((a, b) => (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0));
    }
    return list;
  }, [coins, marketSearch, marketFilter]);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    clearError();

    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      showToast('error', 'Please enter a valid quantity greater than 0.');
      return;
    }
    if (orderType !== 'market' && (!Number.isFinite(parsedLimit) || parsedLimit <= 0)) {
      showToast('error', 'Please enter a valid price greater than 0.');
      return;
    }

    try {
      const order = await placeOrder(
        {
          coinId,
          symbol: `${coinSymbol}/USDT`,
          name: coinName,
          type: side,
          orderType,
          quantity: parsedQty,
          price: execPrice,
          leverage: '1x Spot',
          leverageValue: 1,
        },
        curPrice
      );

      showToast(
        'success',
        `${order.status === 'filled' ? 'Executed' : 'Placed'} ${side.toUpperCase()} ${parsedQty} ${coinSymbol} @ $${execPrice.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
      );
    } catch (err) {
      showToast('error', err.message || 'Order failed');
    }
  };

  const handleQuickSellPosition = async (holding) => {
    if (closingCoinId === holding.coinId) return;
    setClosingCoinId(holding.coinId);
    try {
      await placeOrder(
        {
          coinId: holding.coinId,
          symbol: holding.symbol,
          name: holding.name || holding.symbol,
          type: 'sell',
          orderType: 'market',
          quantity: holding.quantity,
          price: holding.markPrice,
          leverage: '1x Spot',
          leverageValue: 1,
        },
        holding.markPrice
      );
      const pnlText = `${holding.pnl >= 0 ? '+' : '-'}$${Math.abs(holding.pnl).toFixed(2)}`;
      showToast('success', `Sold ${holding.quantity.toFixed(4)} ${holding.symbol.split('/')[0]} (PnL: ${pnlText})`);
    } catch (err) {
      showToast('error', err.message || 'Sell failed');
    } finally {
      setClosingCoinId(null);
    }
  };

  const handlePctClick = (pct) => {
    if (side === 'buy') {
      if (execPrice <= 0) return;
      const maxQty = (balance * (pct / 100)) / execPrice;
      setQuantity(maxQty > 0 ? maxQty.toFixed(4) : '0');
    } else {
      const sellQty = heldForSelected * (pct / 100);
      setQuantity(sellQty > 0 ? sellQty.toFixed(4) : '0');
    }
  };

  const handleSelectOrderBookPrice = (price) => {
    if (orderType === 'market') setOrderType('limit');
    setLimitPrice(price.toFixed(decimals));
  };

  const handleTradeFromMarket = (c) => {
    const sym = c.symbol.toUpperCase();
    selectCoin({
      coinId: c.id,
      symbol: sym,
      pair: `${sym}/USDT`,
      name: c.name,
      price: c.current_price,
      change: c.price_change_percentage_24h || 0,
    });
    setPageTab('trade');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  // Show watchlist pills + currently selected coin if not in watchlist
  const headerCoins = useMemo(() => {
    const inWatchlist = watchlist.some((w) => w.symbol === coinSymbol);
    if (inWatchlist || !selectedCoin) return watchlist;
    return [
      ...watchlist,
      { symbol: coinSymbol, coinId, name: coinName, price: curPrice },
    ];
  }, [watchlist, selectedCoin, coinSymbol, coinId, coinName, curPrice]);

  return (
    <div className="min-h-screen bg-[#090B10] text-[#E2E8F0] flex flex-col font-sans">
      {/* ── Top Navigation & Account Summary ─────────────────── */}
      <header className="bg-[#0E1118] border-b border-[#1C2230] px-4 py-3 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand + 2 Simple Tabs + Quick Coin Pills */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-white font-bold text-base tracking-tight">
              CMT <span className="text-[#00E5FF] text-xs font-semibold">Paper Trade</span>
            </span>

            {/* Simple 2-tab switch: Trade | Markets */}
            <div className="flex items-center bg-[#141923] p-0.5 rounded-lg border border-[#1F2737]">
              <button
                type="button"
                onClick={() => setPageTab('trade')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  pageTab === 'trade' ? 'bg-[#00E5FF] text-[#090B10]' : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Trade
              </button>
              <button
                type="button"
                onClick={() => setPageTab('markets')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  pageTab === 'markets' ? 'bg-[#00E5FF] text-[#090B10]' : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Markets
              </button>
            </div>

            {pageTab === 'trade' && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {headerCoins.map((w) => {
                  const active = w.symbol === coinSymbol;
                  const tickPrice = livePrices?.[w.symbol]?.price ?? w.price;
                  return (
                    <button
                      key={w.symbol}
                      type="button"
                      onClick={() =>
                        selectCoin({
                          coinId: w.coinId,
                          symbol: w.symbol,
                          pair: `${w.symbol}/USDT`,
                          name: w.name,
                          price: tickPrice,
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                        active
                          ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-white'
                          : 'bg-[#141923] border-[#1F2737] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      <span>{w.symbol}</span>
                      <span className="font-mono text-[11px] opacity-80">
                        ${tickPrice.toLocaleString('en-US', { maximumFractionDigits: tickPrice < 10 ? 3 : 0 })}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cash Balance, Net Worth, Total PnL, Add Funds & Logout */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="text-right">
              <div className="text-[10px] uppercase text-[#64748B] font-semibold">Cash Balance</div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-mono font-bold text-white">
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <button
                  type="button"
                  onClick={() => setIsDepositOpen(true)}
                  title="Add Paper Funds"
                  className="px-1.5 py-0.5 rounded bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25 text-[#00E5FF] text-[10px] font-bold"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="text-right hidden sm:block">
              <div className="text-[10px] uppercase text-[#64748B] font-semibold">Net Worth</div>
              <div className="text-sm font-mono font-bold text-[#E2E8F0]">
                ${netWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] uppercase text-[#64748B] font-semibold">Total PnL</div>
              <div className={`text-sm font-mono font-bold ${totalPnl >= 0 ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                {totalPnl >= 0 ? '+' : '-'}${Math.abs(totalPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-[#1C2230]">
              <span className="text-xs text-[#94A3B8] hidden md:inline">{user?.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-[#1A202C] hover:bg-[#FF6871]/20 text-xs font-semibold text-[#FF6871] border border-[#2D3748] transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Toast Banner ──────────────────────────────────────── */}
      {(toast || error) && (
        <div className="max-w-7xl mx-auto w-full px-4 pt-3">
          <div
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold border ${
              toast?.type === 'success'
                ? 'bg-[#25F497]/15 border-[#25F497]/40 text-[#25F497]'
                : 'bg-[#FF6871]/15 border-[#FF6871]/40 text-[#FF6871]'
            }`}
          >
            {toast?.msg || error}
          </div>
        </div>
      )}

      {/* ── PAGE 1: TRADE WORKSPACE ───────────────────────────── */}
      {pageTab === 'trade' && (
        <main className="max-w-7xl mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4 flex-1">
          {/* LEFT COLUMN: Live Price Chart + Active Positions (Real-time PnL) */}
          <div className="flex flex-col gap-4">
            {/* Selected Coin Header + Chart */}
            <div className="bg-[#0E1118] border border-[#1C2230] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#1C2230] flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="text-xs text-[#64748B] font-semibold">{coinName} ({coinSymbol}/USDT)</div>
                  <div className="flex items-center gap-2.5 mt-0.5">
                    <span className="text-2xl font-mono font-extrabold text-white">
                      ${curPrice.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
                    </span>
                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                        curChange >= 0 ? 'bg-[#25F497]/15 text-[#25F497]' : 'bg-[#FF6871]/15 text-[#FF6871]'
                      }`}
                    >
                      {curChange >= 0 ? '+' : ''}{curChange.toFixed(2)}%
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBook((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    showBook
                      ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#141923] border-[#1F2737] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {showBook ? 'Hide Order Book' : 'Show Order Book'}
                </button>
              </div>

              <CandlestickChart currentPrice={curPrice} selectedCoin={selectedCoin} />
            </div>

            {/* Optional Compact Order Book */}
            {showBook && (
              <div className="bg-[#0E1118] border border-[#1C2230] rounded-xl p-3">
                <div className="text-xs text-[#64748B] mb-2">
                  Click any price to auto-fill Limit Order price
                </div>
                <OrderBook currentPrice={curPrice} onSelectPrice={handleSelectOrderBookPrice} />
              </div>
            )}

            {/* Active Positions — Live Unrealized PnL */}
            <div className="bg-[#0E1118] border border-[#1C2230] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-white">
                  Your Active Positions ({liveHoldings.length})
                </h2>
                <div className="text-xs font-mono">
                  <span className="text-[#64748B] mr-1.5">Live PnL:</span>
                  <span className={unrealizedPnl >= 0 ? 'text-[#25F497] font-bold' : 'text-[#FF6871] font-bold'}>
                    {unrealizedPnl >= 0 ? '+' : '-'}${Math.abs(unrealizedPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {liveHoldings.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#64748B] bg-[#090B10] rounded-lg border border-[#161B26]">
                  Abhi koi active position nahi hai. Right side se BUY karke trading start karo!
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {liveHoldings.map((h) => {
                    const sym = h.symbol?.split('/')[0]?.toUpperCase();
                    const isProfit = h.pnl >= 0;
                    return (
                      <div
                        key={h.coinId}
                        className="p-3 rounded-lg bg-[#141923] border border-[#1F2737] flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{sym}</span>
                            <span className="text-xs font-mono text-[#94A3B8]">
                              Qty: {h.quantity.toFixed(4)}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[#64748B] mt-0.5">
                            Buy Avg: ${h.avgCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} → Live: ${h.markPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right font-mono">
                            <div className={`text-sm font-bold ${isProfit ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                              {isProfit ? '+' : '-'}${Math.abs(h.pnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <div className={`text-[11px] ${isProfit ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                              ({isProfit ? '+' : ''}{h.pnlPct.toFixed(2)}%)
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={closingCoinId === h.coinId}
                            onClick={() => handleQuickSellPosition(h)}
                            className="px-3 py-1.5 rounded-lg bg-[#FF6871] hover:bg-[#ff7f87] text-white text-xs font-bold transition-colors disabled:opacity-50"
                          >
                            {closingCoinId === h.coinId ? 'Selling...' : 'Sell All'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Simple Buy/Sell Panel + Order History */}
          <div className="flex flex-col gap-4">
            {/* Buy / Sell Box */}
            <form onSubmit={handlePlaceOrder} className="bg-[#0E1118] border border-[#1C2230] rounded-xl p-4 flex flex-col gap-3">
              {/* BUY / SELL Toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSide('buy')}
                  className={`py-2.5 rounded-lg font-bold text-sm transition-colors ${
                    side === 'buy'
                      ? 'bg-[#25F497] text-[#090B10]'
                      : 'bg-[#141923] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setSide('sell')}
                  className={`py-2.5 rounded-lg font-bold text-sm transition-colors ${
                    side === 'sell'
                      ? 'bg-[#FF6871] text-white'
                      : 'bg-[#141923] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  SELL
                </button>
              </div>

              {/* Order Type: Market vs Limit vs Stop */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {['market', 'limit', 'stop'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={`py-1.5 rounded-md font-semibold capitalize border transition-colors ${
                      orderType === t
                        ? 'bg-[#1A2232] border-[#00E5FF] text-white'
                        : 'bg-[#090B10] border-[#1C2230] text-[#64748B] hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Target Price (Limit or Stop) */}
              {orderType !== 'market' && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-[#94A3B8] font-medium">
                    {orderType === 'stop' ? 'Stop Trigger Price (USD)' : 'Limit Price (USD)'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={limitPrice}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    className="w-full bg-[#141923] border border-[#1F2737] focus:border-[#00E5FF] rounded-lg px-3 py-2 text-sm font-mono text-white outline-none"
                  />
                </div>
              )}

              {/* Quantity Input */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="text-[#94A3B8] font-medium">Quantity ({coinSymbol})</label>
                  <span className="text-[#64748B] font-mono">
                    {side === 'buy'
                      ? `Avail: $${balance.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
                      : `Held: ${heldForSelected.toFixed(4)} ${coinSymbol}`}
                  </span>
                </div>
                <input
                  type="number"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0.1"
                  className="w-full bg-[#141923] border border-[#1F2737] focus:border-[#00E5FF] rounded-lg px-3 py-2 text-sm font-mono text-white outline-none"
                />
              </div>

              {/* Quick % Buttons */}
              <div className="grid grid-cols-4 gap-1.5">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handlePctClick(pct)}
                    className="py-1 rounded bg-[#141923] hover:bg-[#1F2737] text-[#94A3B8] hover:text-white text-xs font-mono border border-[#1F2737]"
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              {/* Order Total */}
              <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-[#090B10] border border-[#161B26]">
                <span className="text-[#64748B]">Estimated Total</span>
                <span className="font-mono font-bold text-white">
                  ${estTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={placing}
                className={`w-full py-3 rounded-lg font-bold text-sm transition-all disabled:opacity-50 ${
                  side === 'buy'
                    ? 'bg-[#25F497] hover:bg-[#34f8a3] text-[#090B10]'
                    : 'bg-[#FF6871] hover:bg-[#ff7f87] text-white'
                }`}
              >
                {placing
                  ? 'Processing...'
                  : `${side === 'buy' ? 'BUY' : 'SELL'} ${coinSymbol}`}
              </button>
            </form>

            {/* Trade History & Open Orders */}
            <div className="bg-[#0E1118] border border-[#1C2230] rounded-xl p-4 flex flex-col gap-3 flex-1">
              <div className="flex items-center justify-between border-b border-[#1C2230] pb-2 gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setHistoryTab('history')}
                    className={`text-xs font-bold pb-1 border-b-2 transition-colors ${
                      historyTab === 'history'
                        ? 'text-white border-[#00E5FF]'
                        : 'text-[#64748B] border-transparent hover:text-white'
                    }`}
                  >
                    Trade History ({executionHistory.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryTab('open')}
                    className={`text-xs font-bold pb-1 border-b-2 transition-colors ${
                      historyTab === 'open'
                        ? 'text-white border-[#00E5FF]'
                        : 'text-[#64748B] border-transparent hover:text-white'
                    }`}
                  >
                    Open Orders ({openOrders.length})
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-[11px] font-mono">
                    <span className="text-[#64748B] mr-1">Realized:</span>
                    <span className={realizedPnl >= 0 ? 'text-[#25F497] font-bold' : 'text-[#FF6871] font-bold'}>
                      {realizedPnl >= 0 ? '+' : '-'}${Math.abs(realizedPnl).toFixed(2)}
                    </span>
                  </div>
                  {executionHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={exportCSV}
                      className="px-2 py-0.5 rounded bg-[#141923] hover:bg-[#1F2737] text-[#00E5FF] text-[10px] font-semibold border border-[#1F2737]"
                    >
                      CSV
                    </button>
                  )}
                </div>
              </div>

              {historyTab === 'history' ? (
                executionHistory.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#64748B]">
                    Koi trade history nahi hai.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
                    {executionHistory.map((o) => {
                      const hasPnl = o.realizedPnl !== null && o.realizedPnl !== undefined;
                      const isWin = (o.realizedPnl ?? 0) >= 0;
                      return (
                        <div
                          key={o.id}
                          className="p-2.5 rounded-lg bg-[#141923] border border-[#1F2737] flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`font-bold uppercase text-[10px] px-1.5 py-0.5 rounded ${
                                  o.type === 'buy'
                                    ? 'bg-[#25F497]/15 text-[#25F497]'
                                    : 'bg-[#FF6871]/15 text-[#FF6871]'
                                }`}
                              >
                                {o.type}
                              </span>
                              <span className="font-bold text-white">{o.symbol}</span>
                              <span className="text-[#64748B] text-[10px] uppercase">{o.status}</span>
                            </div>
                            <div className="text-[11px] font-mono text-[#94A3B8] mt-1">
                              {o.quantity} @ ${(o.price || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            <div className="text-white font-semibold">
                              ${(o.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            {hasPnl ? (
                              <div className={`text-[11px] font-bold ${isWin ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                                PnL: {isWin ? '+' : '-'}${Math.abs(o.realizedPnl).toFixed(2)}
                              </div>
                            ) : (
                              <div className="text-[10px] text-[#64748B]">
                                {o.type === 'buy' ? 'Entry' : 'Canceled'}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : openOrders.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#64748B]">
                  Koi open limit/stop order nahi hai.
                </div>
              ) : (
                <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
                  {openOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-2.5 rounded-lg bg-[#141923] border border-[#1F2737] flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold uppercase text-[10px] ${o.type === 'buy' ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                            {o.type}
                          </span>
                          <span className="font-bold text-white">{o.symbol}</span>
                          <span className="text-[#64748B] text-[10px] uppercase">{o.orderType}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#94A3B8] mt-0.5">
                          {o.quantity} @ ${(o.price || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => cancelOrder(o.id)}
                        className="px-2.5 py-1 rounded bg-[#FF6871]/15 hover:bg-[#FF6871]/25 text-[#FF6871] text-[11px] font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ── PAGE 2: SIMPLE MARKETS LIST ───────────────────────── */}
      {pageTab === 'markets' && (
        <main className="max-w-5xl mx-auto w-full p-4 flex flex-col gap-4 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={marketSearch}
              onChange={(e) => setMarketSearch(e.target.value)}
              placeholder="Search coin (e.g. BTC, Ethereum, Solana)..."
              className="flex-1 min-w-[220px] bg-[#0E1118] border border-[#1C2230] focus:border-[#00E5FF] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
            />
            <div className="flex items-center gap-1.5">
              {['all', 'gainers', 'losers'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setMarketFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border ${
                    marketFilter === f
                      ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#0E1118] border-[#1C2230] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#0E1118] border border-[#1C2230] rounded-xl overflow-hidden">
            {loadingCoins && filteredMarkets.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B]">Loading live coins...</div>
            ) : filteredMarkets.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B]">No coins found.</div>
            ) : (
              <div className="divide-y divide-[#1C2230]">
                {filteredMarkets.map((c) => {
                  const chg = c.price_change_percentage_24h || 0;
                  const isUp = chg >= 0;
                  return (
                    <div
                      key={c.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#141923] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {c.image && (
                          <img src={c.image} alt={c.name} className="w-7 h-7 rounded-full" />
                        )}
                        <div>
                          <div className="text-sm font-bold text-white">{c.symbol.toUpperCase()}</div>
                          <div className="text-xs text-[#64748B]">{c.name}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right font-mono">
                          <div className="text-sm font-bold text-white">
                            ${(c.current_price || 0).toLocaleString('en-US', { maximumFractionDigits: c.current_price < 1 ? 4 : 2 })}
                          </div>
                          <div className={`text-xs font-semibold ${isUp ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
                            {isUp ? '+' : ''}{chg.toFixed(2)}%
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTradeFromMarket(c)}
                          className="px-3 py-1.5 rounded-lg bg-[#00E5FF] hover:bg-[#33ebff] text-[#090B10] text-xs font-bold transition-colors"
                        >
                          Trade →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      )}

      {/* ── Deposit Paper Funds Modal ─────────────────────────── */}
      <DepositModal isOpen={isDepositOpen} onClose={() => setIsDepositOpen(false)} />
    </div>
  );
}
