// ============================================================
// LAYER 4 — UI: OrderHistory component
// ============================================================
import { useState } from 'react';
import { useOrder } from '../../hooks/useOrder';

const TABS = ['open', 'filled', 'cancelled'];

const StatusBadge = ({ status }) => {
  const normalized = status?.toLowerCase();
  const cfg = {
    open:      'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    filled:    'bg-green-500/10  text-green-400  border-green-500/30',
    canceled:  'bg-slate-700     text-slate-400  border-slate-600',
    cancelled: 'bg-slate-700     text-slate-400  border-slate-600',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${cfg[normalized] ?? cfg.cancelled}`}>
      {status}
    </span>
  );
};

export default function OrderHistory() {
  const { openOrders = [], executionHistory = [], cancelOrder, loading } = useOrder();
  const [activeTab, setActiveTab] = useState('open');

  const activeOrders = activeTab === 'open'
    ? openOrders
    : activeTab === 'filled'
      ? executionHistory.filter((o) => o.status?.toLowerCase() === 'filled')
      : executionHistory.filter((o) => {
          const s = o.status?.toLowerCase();
          return s === 'canceled' || s === 'cancelled';
        });

  return (
    <div className="bg-[#111318] border border-slate-800 rounded-xl overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium capitalize transition-colors
              ${activeTab === tab
                ? 'text-white border-b-2 border-blue-500 bg-blue-500/5'
                : 'text-slate-500 hover:text-slate-300'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : activeOrders.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-slate-600 text-sm">
            No {activeTab} orders
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-800">
                <th className="text-left px-4 py-3">Coin</th>
                <th className="text-center px-2 py-3">Side</th>
                <th className="text-center px-2 py-3">Type</th>
                <th className="text-right px-2 py-3">Qty</th>
                <th className="text-right px-2 py-3">Price</th>
                <th className="text-right px-2 py-3">Total</th>
                <th className="text-center px-2 py-3">Status</th>
                <th className="text-right px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {activeOrders.map(order => (
                <tr key={order.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-4 py-3 font-semibold text-slate-200">{order.symbol?.toUpperCase()}</td>
                  <td className="px-2 py-3 text-center">
                    <span className={`text-xs font-bold uppercase ${order.type === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                      {order.type}
                    </span>
                  </td>
                  <td className="px-2 py-3 text-center text-slate-400 capitalize">{order.orderType}</td>
                  <td className="px-2 py-3 text-right font-mono text-slate-300">{order.quantity}</td>
                  <td className="px-2 py-3 text-right font-mono text-slate-300">${order.price?.toLocaleString()}</td>
                  <td className="px-2 py-3 text-right font-mono text-slate-200 font-semibold">
                    ${order.total?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-2 py-3 text-center"><StatusBadge status={order.status} /></td>
                  <td className="px-4 py-3 text-right text-slate-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString()}
                    {order.status === 'open' && (
                      <button onClick={() => cancelOrder(order.id)}
                        className="ml-2 text-red-400 hover:text-red-300 text-xs underline">
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
