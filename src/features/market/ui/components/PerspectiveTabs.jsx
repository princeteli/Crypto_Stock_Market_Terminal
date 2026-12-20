// ============================================================
// LAYER 4 — UI: PerspectiveTabs Component
// 4 Perspective Tabs: Gainers, Losers, Vol 24h, New List
// ============================================================

const TABS = [
  { key: 'gainers', label: 'Gainers' },
  { key: 'losers',  label: 'Losers'  },
  { key: 'volume',  label: 'Vol 24h' },
  { key: 'new',     label: 'New List'},
];

export default function PerspectiveTabs({ activeTab = 'gainers', onSelectTab }) {
  return (
    <div className="w-full select-none">
      <div className="grid grid-cols-4 bg-[#0b0e15] p-1 rounded-lg gap-1 border border-[#272a32]/40">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onSelectTab(tab.key)}
              className={`flex items-center justify-center py-1.5 rounded-md text-[11px] font-semibold transition-all
                ${active
                  ? 'bg-[#272a32] text-[#e1e2ec] shadow-sm'
                  : 'text-[#b9cacb] hover:text-[#e1e2ec] hover:bg-[#191b23]'
                }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
