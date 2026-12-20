// ============================================================
// LAYER 4 — UI: SectorFilterRibbon Component
// Search input with tune action + horizontally scrollable sector chips
// ============================================================

const SECTORS = [
  { key: 'all',    label: 'All' },
  { key: 'l1',     label: 'Layer 1' },
  { key: 'ai',     label: 'AI & Big Data' },
  { key: 'stocks', label: 'Tech Stocks' },
  { key: 'defi',   label: 'DeFi' },
  { key: 'cmdty',  label: 'Commodities' },
];

export default function SectorFilterRibbon({
  searchQuery,
  onSearchChange,
  activeSector = 'all',
  onSelectSector,
  onTuneClick,
}) {
  return (
    <div className="flex flex-col gap-2 select-none w-full">
      {/* ── Interactive Search Bar ────────────────────────────── */}
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#b9cacb]">
          <span className="material-symbols-outlined text-[18px]">search</span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search pairs or tickers (BTC, NVDA, SOL...)"
          className="w-full pl-9 pr-9 py-2 bg-[#191b23] text-[#e1e2ec] font-sans text-xs sm:text-sm rounded-lg focus:outline-none focus:bg-[#1d1f27] border border-[#272a32]/60 focus:border-[#00f2fe]/60 transition-all placeholder:text-[#b9cacb]/60"
        />

        {searchQuery ? (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#b9cacb] hover:text-white"
          >
            ✕
          </button>
        ) : (
          <button
            onClick={onTuneClick}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#b9cacb] hover:text-white transition-colors"
            title="Filter Settings"
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
          </button>
        )}
      </div>

      {/* ── Sector Chips ──────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
        {SECTORS.map((sector) => {
          const active = activeSector === sector.key;
          return (
            <button
              key={sector.key}
              onClick={() => onSelectSector(sector.key)}
              className={`px-3 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-all
                ${active
                  ? 'bg-[#00f2fe] text-[#002022] shadow-[0_0_8px_rgba(0,242,254,0.35)]'
                  : 'bg-[#191b23] text-[#b9cacb] hover:bg-[#1d1f27] hover:text-[#e1e2ec] border border-[#272a32]/40'
                }`}
            >
              {sector.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
