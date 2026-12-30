// ============================================================
// LAYER 4 — UI: TopBarHeader Component
// Exact match to the screenshot's top bar:
// Green ping badge `14ms`, BTC/USDT selector with price subtext,
// Search button, Notification bell with dot, User avatar,
// Big price display ($67,420.50 +5.18%), Funding rate pill, and 24h stats.
// ============================================================

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../../auth/hooks/useAuth';

export default function TopBarHeader({
  currentPrice,
  priceChange = 5.18,
  high24h,
  low24h,
  vol24h,
  selectedCoin,
  onOpenPairSelector,
  onOpenSearch,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/auth');
  };

  const symbol = selectedCoin?.symbol || 'BTC';
  const pair = selectedCoin?.pair || `${symbol}/USDT`;
  const price = currentPrice || 67420.50;
  const decimals = price >= 100 ? 2 : price >= 1 ? 3 : 4;
  const isPositive = priceChange >= 0;
  const formattedChange = `${isPositive ? '+' : ''}${priceChange.toFixed(2)}%`;
  const dispHigh = high24h ?? price * 1.015;
  const dispLow = low24h ?? price * 0.985;
  const dispVol = vol24h
    ? vol24h >= 1e9
      ? `${(vol24h / 1e9).toFixed(2)}B`
      : vol24h >= 1e6
        ? `${(vol24h / 1e6).toFixed(1)}M`
        : vol24h.toLocaleString('en-US', { maximumFractionDigits: 0 })
    : '2.41B';

  return (
    <div className="w-full bg-[#0B0E14] border-b border-[#161B26] select-none">
      {/* ── Top Bar: Ping, Pair Selector, Search, Bell, Profile ── */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2.5">
        {/* Left: Ping badge + Pair selector */}
        <div className="flex items-center gap-2.5">
          {/* Latency indicator */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#25F497]/10 border border-[#25F497]/20 text-[11px] font-mono text-[#25F497]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#25F497] animate-pulse" />
            <span>14ms</span>
          </div>

          {/* Pair Dropdown Selector */}
          <button
            onClick={onOpenPairSelector}
            className="flex flex-col text-left px-2 py-1 rounded-md hover:bg-[#121622] transition-colors border border-transparent hover:border-[#1C2436] group"
          >
            <div className="flex items-center gap-1 text-white font-bold text-xs sm:text-sm tracking-tight">
              <span>{pair}</span>
              <svg className="w-3.5 h-3.5 text-[#64748B] group-hover:text-white transition-colors" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#94A3B8]">
              <span>${dispLow.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</span>
              <span className={`font-semibold ${isPositive ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>{formattedChange}</span>
            </div>
          </button>
        </div>

        {/* Right: Search, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Button */}
          <button
            onClick={onOpenSearch}
            className="p-2 text-[#94A3B8] hover:text-white hover:bg-[#131824] rounded-full transition-colors"
            title="Search Markets"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          {/* Notification Bell with cyan badge dot */}
          <button
            className="relative p-2 text-[#94A3B8] hover:text-white hover:bg-[#131824] rounded-full transition-colors"
            title="Notifications"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00E5FF] shadow-sm shadow-[#00E5FF]" />
          </button>

          {/* User Profile Avatar & Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              title={user?.name || 'Account'}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E2E8F0] text-[#0A0D14] flex items-center justify-center font-bold text-xs shadow-sm cursor-pointer hover:opacity-90"
            >
              {user?.name ? (
                <span>{user.name.charAt(0).toUpperCase()}</span>
              ) : (
                <svg className="w-4 h-4 text-[#0B0E14]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#121622] border border-[#1C2436] shadow-xl py-2 z-50">
                <div className="px-3 py-2 border-b border-[#1C2436]">
                  <div className="text-xs font-bold text-white truncate">{user?.name || 'Trader'}</div>
                  <div className="text-[11px] text-[#64748B] truncate">{user?.email || ''}</div>
                  <div className="mt-1 text-[11px] font-mono text-[#25F497]">
                    Balance: ${(user?.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-xs font-semibold text-[#F6465D] hover:bg-[#1A2030] transition-colors flex items-center justify-between"
                >
                  <span>Sign Out / Switch Account</span>
                  <span>→</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Price & 24h Stats Row ──────────────────────────────── */}
      <div className="px-3 sm:px-4 pt-1 pb-3">
        {/* Main Price & Funding Rate Pill */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          {/* Big Price + Percentage Badge */}
          <div className="flex items-center gap-2.5">
            <h1 className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${isPositive ? 'text-[#25F497]' : 'text-[#FF6871]'}`}>
              ${price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
            </h1>

            <div className={`px-2 py-0.5 rounded-full border text-xs font-mono font-bold ${
              isPositive
                ? 'bg-[#25F497]/15 border-[#25F497]/30 text-[#25F497]'
                : 'bg-[#FF6871]/15 border-[#FF6871]/30 text-[#FF6871]'
            }`}>
              {formattedChange}
            </div>
          </div>

          {/* Funding Rate Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#121622] border border-[#1C2436] text-[11px] font-mono">
            <span className="text-[#64748B] font-bold">FUND</span>
            <span className="text-[#25F497] font-semibold">+0.0105%</span>
            <span className="text-[#475569]">·</span>
            <span className="text-[#00E5FF] font-semibold">03:42:08</span>
          </div>
        </div>

        {/* 24h High, Low, Volume Stats Grid */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <div className="text-[10px] text-[#64748B] uppercase tracking-wider font-medium">24h High</div>
            <div className="text-white font-mono font-semibold text-[11px] sm:text-xs">
              ${dispHigh.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#64748B] uppercase tracking-wider font-medium">24h Low</div>
            <div className="text-white font-mono font-semibold text-[11px] sm:text-xs">
              ${dispLow.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#64748B] uppercase tracking-wider font-medium">24h Vol (USDT)</div>
            <div className="text-white font-mono font-semibold text-[11px] sm:text-xs">{dispVol}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
