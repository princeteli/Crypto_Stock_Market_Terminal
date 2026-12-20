import React from 'react';

export default function OrderNavFilters({
  activeTab,
  onSelectTab,
  openCount = 3,
  filterPair,
  onChangePair,
  filterProduct,
  onChangeProduct,
  filterDateRange,
  onChangeDateRange,
  onExportCSV,
}) {
  const tabs = [
    { id: 'open', label: 'Open Orders', count: openCount },
    { id: 'history', label: 'Order History' },
    { id: 'fills', label: 'Trade Fills' },
    { id: 'logs', label: 'Position Logs' },
  ];

  const pairs = ['all', 'BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'NVDA-PERP'];
  const dateRanges = ['24H', '7D', '30D', 'ALL'];

  return (
    <section className="px-3 sm:px-4 pt-2.5 pb-2 bg-[#10131a] sticky top-0 z-20 border-b border-[#1d1f27]">
      {/* Primary Tab Bar */}
      <div className="flex items-center gap-1 p-0.5 rounded bg-[#191b23] overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded font-['Geist'] text-[11px] whitespace-nowrap transition-all relative ${
                isActive
                  ? 'bg-[#272a32] text-[#00f2fe] font-bold shadow-sm'
                  : 'text-[#b9cacb] hover:text-[#e1e2ec] hover:bg-[#1d1f27]/50'
              }`}
            >
              <span className="relative z-10">{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-['JetBrains_Mono'] ${
                    isActive
                      ? 'bg-[#00f2fe]/20 text-[#00f2fe]'
                      : 'bg-[#32353d] text-[#e1e2ec]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {isActive && (
                <span className="absolute bottom-0 inset-x-2 h-[2px] bg-[#00f2fe] rounded-full shadow-[0_0_6px_rgba(0,242,254,0.6)]"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filters & Query Bar */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 mt-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
          {/* Market Dropdown Chip */}
          <div className="relative shrink-0">
            <select
              value={filterPair}
              onChange={(e) => onChangePair(e.target.value)}
              className="appearance-none bg-[#1d1f27] text-[#e1e2ec] text-[11px] font-['Geist'] pl-2.5 pr-6 py-1 rounded border border-[#272a32] hover:border-[#32353d] focus:outline-none focus:border-[#00f2fe] cursor-pointer"
            >
              <option value="all">All Pairs</option>
              {pairs.filter(p => p !== 'all').map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[14px] text-[#b9cacb] absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none">
              keyboard_arrow_down
            </span>
          </div>

          {/* Product Type Chip */}
          <button
            onClick={() => {
              const types = ['perps', 'synthetics', 'spot', 'all'];
              const next = types[(types.indexOf(filterProduct) + 1) % types.length];
              onChangeProduct(next);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#1d1f27] hover:bg-[#272a32] text-[#e1e2ec] text-[11px] font-['Geist'] shrink-0 border border-[#272a32] transition-colors"
          >
            <span>{filterProduct === 'all' ? 'All Products' : filterProduct === 'perps' ? 'Perps & Synthetics' : filterProduct.toUpperCase()}</span>
            <span className="material-symbols-outlined text-[13px] text-[#b9cacb]">tune</span>
          </button>

          {/* Date Range Filter */}
          <div className="flex items-center rounded bg-[#1d1f27] border border-[#272a32] p-0.5 shrink-0">
            <span className="material-symbols-outlined text-[12px] text-[#00f2fe] px-1">calendar_today</span>
            {dateRanges.map((range) => (
              <button
                key={range}
                onClick={() => onChangeDateRange(range)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-['JetBrains_Mono'] transition-colors ${
                  filterDateRange === range
                    ? 'bg-[#272a32] text-[#00f2fe] font-bold'
                    : 'text-[#b9cacb] hover:text-[#e1e2ec]'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Right CTAs: Export & Search */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <button
            onClick={() => onChangePair('all')}
            className="w-7 h-7 rounded bg-[#1d1f27] hover:bg-[#272a32] flex items-center justify-center text-[#b9cacb] hover:text-[#e1e2ec] border border-[#272a32] transition-colors"
            title="Reset Filters"
          >
            <span className="material-symbols-outlined text-[15px]">filter_list</span>
          </button>
          <button
            onClick={onExportCSV}
            className="flex items-center gap-1 px-2.5 h-7 rounded bg-[#00f2fe] text-[#002022] font-['Geist'] text-[11px] font-bold active:opacity-90 shadow-[0_0_8px_rgba(0,242,254,0.3)] hover:bg-[#6ff6ff] transition-all"
            title="Export Statement CSV"
          >
            <span className="material-symbols-outlined text-[14px]">download</span>
            <span>CSV</span>
          </button>
        </div>
      </div>
    </section>
  );
}
