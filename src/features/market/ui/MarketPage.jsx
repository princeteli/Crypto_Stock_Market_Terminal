// ============================================================
// LAYER 4 — UI: MarketPage Component
// Recreated from the provided HTML template, fully responsive for
// Mobile, Tablet, and Desktop with real-time filters & trade execution.
// ============================================================
import { useState, useMemo } from 'react';
import { useMarket } from '../hooks/useMarket';
import { useTerminal } from '../../terminal/hooks/useTerminal';
import { useOrder } from '../../order/hooks/useOrder';
import GlobalTelemetryHud from './components/GlobalTelemetryHud';
import SectorFilterRibbon from './components/SectorFilterRibbon';
import PerspectiveTabs from './components/PerspectiveTabs';
import AssetCard from './components/AssetCard';
import QuickTradeDrawer from './components/QuickTradeDrawer';
import PriceChart from './components/PriceChart';

// Baseline Tickers matching HTML Template exactly
const BASELINE_ASSETS = [
  {
    id: 'bitcoin',
    symbol: 'BTC',
    pairSuffix: '/USDT',
    name: 'Bitcoin',
    sector: 'l1',
    tag: 'L1',
    iconText: '₿',
    badgeColor: 'text-[#7dffa2]',
    volume: '2.4B',
    price: 67420.50,
    change: 5.18,
    sparklinePoints: '0,20 12,18 22,14 34,16 48,9 60,11 80,3',
  },
  {
    id: 'ethereum',
    symbol: 'ETH',
    pairSuffix: '/USDT',
    name: 'Ethereum',
    sector: 'l1',
    tag: 'L1',
    iconText: 'Ξ',
    badgeColor: 'text-[#00dce6]',
    volume: '1.1B',
    price: 3580.20,
    change: 4.12,
    sparklinePoints: '0,18 15,16 28,19 42,12 55,10 68,6 80,4',
  },
  {
    id: 'nvda',
    symbol: 'NVDA',
    pairSuffix: '',
    name: 'Nvidia Corp',
    sector: 'stocks ai',
    tag: 'STOCK',
    iconText: 'NV',
    badgeColor: 'text-[#7dffa2]',
    volume: '890M',
    price: 128.40,
    change: 6.85,
    sparklinePoints: '0,22 14,21 30,13 46,14 62,5 80,2',
  },
  {
    id: 'solana',
    symbol: 'SOL',
    pairSuffix: '/USDT',
    name: 'Solana',
    sector: 'l1',
    tag: 'HOT',
    iconText: '◎',
    badgeColor: 'text-[#00dce6]',
    volume: '950M',
    price: 184.90,
    change: 8.40,
    sparklinePoints: '0,21 18,17 32,18 48,10 65,4 80,1',
  },
  {
    id: 'aapl',
    symbol: 'AAPL',
    pairSuffix: '',
    name: 'Apple Inc',
    sector: 'stocks',
    tag: 'STOCK',
    iconText: 'AP',
    badgeColor: 'text-[#b9cacb]',
    volume: '420M',
    price: 218.25,
    change: -0.45,
    sparklinePoints: '0,4 20,6 35,13 52,11 68,19 80,21',
  },
  {
    id: 'tsla',
    symbol: 'TSLA',
    pairSuffix: '',
    name: 'Tesla Inc',
    sector: 'stocks ai',
    tag: 'STOCK',
    iconText: 'TS',
    badgeColor: 'text-[#7dffa2]',
    volume: '680M',
    price: 242.10,
    change: 3.90,
    sparklinePoints: '0,17 18,19 36,12 50,14 66,7 80,5',
  },
];

function parseVolumeToNumber(vol) {
  if (typeof vol === 'number') return vol;
  if (!vol) return 0;
  const str = String(vol).trim().toUpperCase();
  const num = parseFloat(str) || 0;
  if (str.endsWith('B')) return num * 1e9;
  if (str.endsWith('M')) return num * 1e6;
  if (str.endsWith('K')) return num * 1e3;
  return num;
}

const AI_SYMBOLS = new Set(['FET', 'RNDR', 'RENDER', 'TAO', 'NEAR', 'ICP', 'GRT', 'AKT', 'AGIX', 'WLD']);
const DEFI_SYMBOLS = new Set(['UNI', 'AAVE', 'MKR', 'LDO', 'LINK', 'CRV', 'SNX', 'COMP', 'JUP', 'RAY', 'PENDLE', 'ENA', 'INJ']);
const CMDTY_SYMBOLS = new Set(['PAXG', 'XAUT']);

function inferSector(symbol = '') {
  const upper = symbol.toUpperCase();
  if (AI_SYMBOLS.has(upper)) return 'ai';
  if (DEFI_SYMBOLS.has(upper)) return 'defi';
  if (CMDTY_SYMBOLS.has(upper)) return 'cmdty';
  return 'l1';
}

export default function MarketPage() {
  const { coins, globalStats, selectedCoin, chartData, loadingChart, selectCoin } = useMarket();
  const { selectCoin: selectTerminalCoin, setActivePanel } = useTerminal();
  const { placeOrder } = useOrder();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSector, setActiveSector] = useState('all');
  const [activeTab, setActiveTab] = useState('gainers');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [isTradeDrawerOpen, setIsTradeDrawerOpen] = useState(false);
  const [chartInterval, setChartInterval] = useState('7');
  const [toastMsg, setToastMsg] = useState(null);

  // Combine baseline template assets with any live coins loaded from CoinGecko
  const allAssets = useMemo(() => {
    const list = [...BASELINE_ASSETS];

    if (coins && coins.length > 0) {
      // Map extra coins that aren't already in baseline
      const existingSymbols = new Set(BASELINE_ASSETS.map(b => b.symbol.toLowerCase()));
      coins.forEach(c => {
        if (!existingSymbols.has(c.symbol.toLowerCase())) {
          const symUpper = c.symbol.toUpperCase();
          list.push({
            id: c.id,
            symbol: symUpper,
            pairSuffix: '/USDT',
            name: c.name,
            sector: inferSector(symUpper),
            tag: c.market_cap_rank <= 10 ? 'L1' : inferSector(symUpper).toUpperCase(),
            marketCapRank: c.market_cap_rank || 999,
            iconImg: c.image,
            volume: c.total_volume ? `${(c.total_volume / 1e6).toFixed(0)}M` : '150M',
            volumeNum: c.total_volume || 150_000_000,
            price: c.current_price,
            change: c.price_change_percentage_24h || 0,
            sparklinePoints: (c.price_change_percentage_24h || 0) >= 0
              ? '0,20 18,16 34,14 48,15 65,8 80,4'
              : '0,6 20,8 38,15 54,14 68,20 80,22',
          });
        }
      });
    }

    return list;
  }, [coins]);

  // Filtered Assets based on Search, Sector, and Perspective Tab
  const filteredAssets = useMemo(() => {
    let result = allAssets;

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(a =>
        a.symbol.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q)
      );
    }

    // 2. Sector Filter
    if (activeSector !== 'all') {
      result = result.filter(a => a.sector.toLowerCase().includes(activeSector));
    }

    // 3. Perspective Tabs (Gainers / Losers / Vol 24h / New)
    if (activeTab === 'gainers') {
      result = [...result].sort((a, b) => b.change - a.change);
    } else if (activeTab === 'losers') {
      result = [...result].sort((a, b) => a.change - b.change);
    } else if (activeTab === 'volume') {
      result = [...result].sort(
        (a, b) =>
          (b.volumeNum ?? parseVolumeToNumber(b.volume)) -
          (a.volumeNum ?? parseVolumeToNumber(a.volume))
      );
    } else if (activeTab === 'new') {
      result = [...result].sort((a, b) => (b.marketCapRank || 0) - (a.marketCapRank || 0));
    }

    return result;
  }, [allAssets, searchQuery, activeSector, activeTab]);

  // Click on Asset Card: Open Quick-Trade Drawer & select for deep-dive
  const handleSelectAsset = (asset) => {
    setSelectedAsset(asset);
    setIsTradeDrawerOpen(true);
    selectCoin(
      {
        id: asset.id,
        symbol: asset.symbol,
        name: asset.name,
        image: asset.iconImg || 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
        current_price: asset.price,
        price_change_percentage_24h: asset.change,
      },
      chartInterval
    );
  };

  // Execute trade from drawer
  const handleExecuteTrade = async (asset, side) => {
    try {
      await placeOrder(
        {
          coinId: asset.id || asset.symbol.toLowerCase(),
          symbol: asset.symbol,
          name: asset.name,
          type: side === 'BUY' ? 'buy' : 'sell',
          orderType: 'market',
          quantity: asset.price > 1000 ? 0.1 : 5,
          price: asset.price,
        },
        asset.price
      );

      // Select in main terminal and inform user
      selectTerminalCoin({
        coinId: asset.id || asset.symbol.toLowerCase(),
        symbol: asset.symbol,
        name: asset.name,
        pair: asset.pairSuffix ? `${asset.symbol}${asset.pairSuffix}` : `${asset.symbol}/USDT`,
      });

      setToastMsg(`Executed ${side} order for ${asset.symbol} at $${asset.price.toLocaleString()}!`);
      setTimeout(() => setToastMsg(null), 3500);
    } catch (err) {
      setToastMsg(`Order notice: ${err.message}`);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  return (
    <div className="w-full flex flex-col gap-3 select-none pb-8 max-w-6xl mx-auto">
      {/* ── Toast Notification ─────────────────────────────────── */}
      {toastMsg && (
        <div className="p-2.5 rounded-xl bg-[#00f2fe]/15 border border-[#00f2fe]/40 text-[#00f2fe] text-xs font-semibold text-center animate-in fade-in duration-200">
          ⚡ {toastMsg}
        </div>
      )}

      {/* ── Macro Market Telemetry Banner (Scrollable Strip) ─── */}
      <GlobalTelemetryHud globalStats={globalStats} />

      {/* ── Search & Sector Filter Ribbon ─────────────────────── */}
      <SectorFilterRibbon
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeSector={activeSector}
        onSelectSector={setActiveSector}
        onTuneClick={() => {
          setSearchQuery('');
          setActiveSector('all');
          setActiveTab('gainers');
        }}
      />

      {/* ── Perspective Tabs: Gainers / Losers / Vol 24h / New ── */}
      <PerspectiveTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* ── Responsive Body: List View (Mobile) or Split View (Desktop) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4 items-start">
        {/* Left Column: Asset Feed List */}
        <div className="flex flex-col gap-1.5">
          {/* Asset Feed List Header */}
          <div className="flex items-center justify-between text-[#b9cacb] text-[10px] sm:text-[11px] font-semibold px-2 pt-1 pb-1 uppercase tracking-wider">
            <div className="flex items-center gap-1">
              <span>Asset / Vol</span>
              <span className="material-symbols-outlined text-[12px]">unfold_more</span>
            </div>
            <div className="flex items-center gap-6 sm:gap-12">
              <span className="hidden sm:inline">Trend (24h)</span>
              <div className="flex items-center gap-1 text-right w-20 justify-end">
                <span>Last Price</span>
              </div>
            </div>
          </div>

          {/* Interactive Asset Ticker List */}
          <div className="flex flex-col gap-1.5">
            {filteredAssets.length > 0 ? (
              filteredAssets.map(asset => (
                <AssetCard
                  key={asset.symbol}
                  asset={asset}
                  onSelect={handleSelectAsset}
                  isSelected={selectedAsset?.symbol === asset.symbol}
                />
              ))
            ) : (
              <div className="p-8 text-center text-[#b9cacb] bg-[#191b23] rounded-xl border border-[#272a32]">
                No assets matching &quot;{searchQuery}&quot; in this sector.
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Desktop / Wide Tablet): Selected Asset Deep-Dive */}
        <div className="hidden lg:flex flex-col gap-3 sticky top-16">
          <div className="bg-[#191b23] rounded-xl border border-[#272a32] p-4 flex flex-col gap-3 shadow-md">
            <div className="flex items-center justify-between pb-2 border-b border-[#272a32]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00f2fe] animate-pulse" />
                <h3 className="text-white font-bold text-sm">
                  {selectedAsset ? `${selectedAsset.symbol} Deep Dive` : 'Asset Technical Chart'}
                </h3>
              </div>
              {selectedAsset && (
                <button
                  onClick={() => {
                    selectTerminalCoin({
                      coinId: selectedAsset.id || selectedAsset.symbol.toLowerCase(),
                      symbol: selectedAsset.symbol,
                      name: selectedAsset.name,
                      pair: selectedAsset.pairSuffix ? `${selectedAsset.symbol}${selectedAsset.pairSuffix}` : `${selectedAsset.symbol}/USDT`,
                    });
                    setActivePanel('terminal');
                  }}
                  className="px-2 py-0.5 rounded bg-[#00f2fe]/10 text-[#00f2fe] hover:bg-[#00f2fe]/20 text-[10px] font-bold font-mono transition-colors"
                >
                  Trade in Terminal ↗
                </button>
              )}
            </div>

            {/* Price Chart */}
            <PriceChart
              coin={selectedCoin || {
                name: selectedAsset?.name || 'Bitcoin',
                symbol: selectedAsset?.symbol || 'BTC',
                image: selectedAsset?.iconImg || 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
              }}
              chartData={chartData}
              loading={loadingChart}
              interval={chartInterval}
              onIntervalChange={(iv) => {
                setChartInterval(iv);
                if (selectedCoin) selectCoin(selectedCoin, iv);
              }}
            />

            {/* Quick One-Click Actions */}
            {selectedAsset && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleExecuteTrade(selectedAsset, 'BUY')}
                  className="py-2.5 rounded-lg bg-[#05e777] hover:bg-[#34f8a3] text-[#003918] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  <span>BUY / LONG {selectedAsset.symbol}</span>
                </button>
                <button
                  onClick={() => handleExecuteTrade(selectedAsset, 'SELL')}
                  className="py-2.5 rounded-lg bg-[#ffb4ab] hover:bg-[#ffc6bf] text-[#690005] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">trending_down</span>
                  <span>SELL / SHORT {selectedAsset.symbol}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Swipe-to-Trade Action Modal/Drawer ─────────────────── */}
      <QuickTradeDrawer
        asset={selectedAsset}
        isOpen={isTradeDrawerOpen}
        onClose={() => setIsTradeDrawerOpen(false)}
        onExecuteTrade={handleExecuteTrade}
      />
    </div>
  );
}
