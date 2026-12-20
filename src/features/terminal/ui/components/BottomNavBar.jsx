// ============================================================
// LAYER 4 — UI: BottomNavBar Component
// Responsive 5-tab Navigation Dock (Terminal, Markets, Book, Portfolio, Orders)
// Works smoothly on Mobile, Tablet, and Desktop with glowing active state.
// ============================================================

export default function BottomNavBar({ activePanel, onSelectPanel }) {
  const tabs = [
    {
      key: 'terminal',
      label: 'TERMINAL',
      icon: (active) => (
        <svg className={`w-5 h-5 ${active ? 'text-[#25F497]' : 'text-[#64748B]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {/* Candlestick / Terminal icon matching screenshot */}
          <line x1="9" y1="4" x2="9" y2="8" />
          <line x1="9" y1="16" x2="9" y2="20" />
          <rect x="7" y="8" width="4" height="8" rx="1" fill={active ? '#25F497' : 'none'} stroke="currentColor" />
          <line x1="15" y1="2" x2="15" y2="6" />
          <line x1="15" y1="14" x2="15" y2="18" />
          <rect x="13" y="6" width="4" height="8" rx="1" fill={active ? '#25F497' : 'none'} stroke="currentColor" />
        </svg>
      ),
    },
    {
      key: 'markets',
      label: 'MARKETS',
      icon: (active) => (
        <svg className={`w-5 h-5 ${active ? 'text-[#25F497]' : 'text-[#64748B]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      ),
    },
    {
      key: 'book',
      label: 'BOOK',
      icon: (active) => (
        <svg className={`w-5 h-5 ${active ? 'text-[#25F497]' : 'text-[#64748B]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="14" y2="12" />
          <line x1="4" y1="18" x2="18" y2="18" />
        </svg>
      ),
    },
    {
      key: 'portfolio',
      label: 'PORTFOLIO',
      icon: (active) => (
        <svg className={`w-5 h-5 ${active ? 'text-[#25F497]' : 'text-[#64748B]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="6" width="20" height="14" rx="3" />
          <path d="M16 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
          <path d="M2 10h20" />
        </svg>
      ),
    },
    {
      key: 'orders',
      label: 'ORDERS',
      icon: (active) => (
        <svg className={`w-5 h-5 ${active ? 'text-[#25F497]' : 'text-[#64748B]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M9 14l2 2 4-4" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="fixed sm:sticky bottom-0 left-0 right-0 z-40 bg-[#0A0D14]/95 backdrop-blur-md border-t border-[#161B26] px-2 py-1.5 select-none">
      <div className="max-w-md md:max-w-xl mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const active = activePanel === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onSelectPanel(tab.key)}
              className="flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-all group"
            >
              <div className="transition-transform group-active:scale-90">
                {tab.icon(active)}
              </div>
              <span
                className={`text-[9px] font-bold tracking-wider mt-1 transition-colors
                  ${active
                    ? 'text-[#25F497] drop-shadow-[0_0_8px_rgba(37,244,151,0.5)]'
                    : 'text-[#64748B] group-hover:text-[#94A3B8]'
                  }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
