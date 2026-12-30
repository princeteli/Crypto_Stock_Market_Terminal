// ============================================================
// LAYER 4 — UI: OrderPage
// High-frequency derivatives execution telemetry & trade history HUD
// Responsive for Mobile, Tablet and Desktop
// ============================================================
import React, { useState } from 'react';
import { useOrder } from '../hooks/useOrder';
import OrderTelemetryHud from './components/OrderTelemetryHud';
import OrderNavFilters from './components/OrderNavFilters';
import ExecutionCard from './components/ExecutionCard';
import AuditTelemetryStrip from './components/AuditTelemetryStrip';
import OrderForm from './components/OrderForm';

export default function OrderPage({ selectedCoin, currentPrice }) {
  const {
    openOrders,
    executionHistory,
    telemetry,
    rawOpenCount,
    activeTab,
    setActiveTab,
    filterPair,
    setFilterPair,
    filterProduct,
    setFilterProduct,
    filterDateRange,
    setFilterDateRange,
    expandedSlices,
    toggleSliceExpand,
    cancelOrder,
    exportCSV,
    generateAuditPack,
    toastMessage,
    clearToast,
    loading,
  } = useOrder();

  const [showOrderModal, setShowOrderModal] = useState(false);

  // Compute feed items according to active tab
  const getFeedItems = () => {
    switch (activeTab) {
      case 'open':
        return openOrders;
      case 'history':
        return executionHistory;
      case 'fills':
        return executionHistory.filter((o) => o.status === 'filled');
      case 'logs':
        return executionHistory.filter((o) => o.status === 'canceled' || o.status === 'cancelled');
      default:
        return executionHistory;
    }
  };

  const feedItems = getFeedItems();

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'open':
        return 'Active Pending Orders';
      case 'history':
        return 'Archived Executions';
      case 'fills':
        return 'Executed Trade Fills';
      case 'logs':
        return 'Audit & Position Logs';
      default:
        return 'Archived Executions';
    }
  };

  return (
    <div className="flex flex-col w-full min-h-full bg-[#10131a] text-[#e1e2ec] font-['Geist'] selection:bg-[#00f2fe] selection:text-[#002022] relative rounded-xl border border-[#1d1f27] overflow-hidden shadow-2xl">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-4 sm:right-8 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#191b23] border border-[#00f2fe]/40 text-[#e0fdff] text-[12px] font-['Geist'] shadow-[0_4px_20px_rgba(0,242,254,0.25)] animate-fade-in">
          <span className="material-symbols-outlined text-[16px] text-[#00f2fe]">check_circle</span>
          <span>{toastMessage}</span>
          <button onClick={clearToast} className="ml-2 text-[#b9cacb] hover:text-white">
            <span className="material-symbols-outlined text-[14px]">close</span>
          </button>
        </div>
      )}

      {/* Main Container */}
      <div className="flex flex-col flex-1 w-full max-w-6xl mx-auto">
        {/* HUD: Telemetry Metrics Strip */}
        <OrderTelemetryHud telemetry={telemetry} />

        {/* Segmented Navigation & Query Bar */}
        <OrderNavFilters
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          openCount={rawOpenCount}
          filterPair={filterPair}
          onChangePair={setFilterPair}
          filterProduct={filterProduct}
          onChangeProduct={setFilterProduct}
          filterDateRange={filterDateRange}
          onChangeDateRange={setFilterDateRange}
          onExportCSV={exportCSV}
        />

        {/* Feed Header Counter & Quick Action */}
        <div className="px-3 sm:px-4 pt-3 pb-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="font-['Geist'] text-[11px] font-bold uppercase tracking-wider text-[#b9cacb]">
              {getHeaderTitle()}
            </span>
            <span className="text-[#b9cacb] font-['JetBrains_Mono'] text-[10px]">
              (Showing {feedItems.length} of {activeTab === 'open' ? rawOpenCount : executionHistory.length})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-['JetBrains_Mono'] text-[10px] text-[#b9cacb] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2] inline-block animate-pulse"></span>
              Feed Live
            </span>
            {/* Quick Order Button */}
            <button
              onClick={() => setShowOrderModal(true)}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded bg-[#1d1f27] hover:bg-[#272a32] text-[#00f2fe] text-[11px] font-['Geist'] border border-[#00f2fe]/30 transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">add</span>
              <span>New Order</span>
            </button>
          </div>
        </div>

        {/* ORDER & FILL FEED */}
        <div className="px-3 sm:px-4 flex flex-col gap-2.5 pb-6 pt-1 flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-7 h-7 border-2 border-[#00f2fe] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : feedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-[#b9cacb] bg-[#191b23]/40 rounded-lg border border-[#272a32]/40 p-6">
              <span className="material-symbols-outlined text-[36px] text-[#32353d] mb-2">inbox</span>
              <p className="text-[13px] font-medium text-[#e1e2ec]">No {activeTab} orders found</p>
              <p className="text-[11px] text-[#b9cacb] mt-0.5">Try resetting the pair filter or date range.</p>
              <button
                onClick={() => setFilterPair('all')}
                className="mt-3 px-3 py-1 rounded bg-[#272a32] text-[11px] text-[#00f2fe] hover:bg-[#32353d] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
              {feedItems.map((item) => (
                <ExecutionCard
                  key={item.id}
                  order={item}
                  isSliceExpanded={!!expandedSlices[item.id]}
                  onToggleSlice={toggleSliceExpand}
                  onCancel={cancelOrder}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom Institutional Cryptographic Audit Strip */}
        <AuditTelemetryStrip onGenerateAuditPack={generateAuditPack} />
      </div>

      {/* Quick Order Placement Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#10131a] border border-[#272a32] rounded-xl p-4 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between mb-3 border-b border-[#1d1f27] pb-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#00f2fe] text-[18px]">add_circle</span>
                <h3 className="font-['Geist'] text-[14px] font-bold text-[#e1e2ec]">Place Derivatives Order</h3>
              </div>
              <button
                onClick={() => setShowOrderModal(false)}
                className="w-7 h-7 rounded hover:bg-[#1d1f27] text-[#b9cacb] hover:text-white flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
            <OrderForm
              selectedCoin={selectedCoin}
              currentPrice={currentPrice}
              onSuccess={() => setShowOrderModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
