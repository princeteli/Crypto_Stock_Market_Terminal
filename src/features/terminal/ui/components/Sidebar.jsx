// ============================================================
// LAYER 4 — UI: Sidebar component
// ============================================================
import { useAuth } from '../../../auth/hooks/useAuth';
import { useTerminal } from '../../hooks/useTerminal';

const NAV_ITEMS = [
  { key: 'market',    icon: '📈', label: 'Market'    },
  { key: 'orders',    icon: '📋', label: 'Orders'    },
  { key: 'portfolio', icon: '💼', label: 'Portfolio' },
];

export default function Sidebar() {
  const { activePanel, setActivePanel, sidebarOpen, toggleSidebar } = useTerminal();
  const { user, logout } = useAuth();

  return (
    <aside className={`flex flex-col bg-[#0d1017] border-r border-slate-800 transition-all duration-300
      ${sidebarOpen ? 'w-56' : 'w-16'}`}>

      {/* Logo / Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 h-14">
        {sidebarOpen && (
          <span className="text-blue-400 font-bold text-sm tracking-tight">
            ⚡ CMT
          </span>
        )}
        <button onClick={toggleSidebar} className="text-slate-500 hover:text-slate-300 transition-colors ml-auto">
          {sidebarOpen ? '◀' : '▶'}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 flex flex-col gap-1">
        {NAV_ITEMS.map(item => (
          <button
            key={item.key}
            onClick={() => setActivePanel(item.key)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all w-full text-left
              ${activePanel === item.key
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'}`}
          >
            <span className="text-lg flex-shrink-0">{item.icon}</span>
            {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-slate-800">
        <div className={`flex items-center gap-2 ${!sidebarOpen ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() ?? '?'}
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-slate-200 truncate">{user?.name}</div>
              <div className="text-xs text-slate-500 font-mono truncate">
                ${user?.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          )}
        </div>
        {sidebarOpen && (
          <button
            onClick={logout}
            className="mt-2 w-full text-xs text-slate-600 hover:text-red-400 transition-colors text-left px-1">
            Sign out →
          </button>
        )}
      </div>
    </aside>
  );
}
