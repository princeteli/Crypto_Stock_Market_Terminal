import React from 'react';

export default function ExecutionCard({
  order,
  isSliceExpanded,
  onToggleSlice,
  onCancel,
}) {
  const isBuy = order.type?.toLowerCase() === 'buy';
  const isSell = order.type?.toLowerCase() === 'sell';
  const isTpSl = order.type?.toLowerCase() === 'tp_sl' || order.orderType?.toLowerCase() === 'conditional';
  const isFilled = order.status === 'filled';
  const isCanceled = order.status === 'canceled' || order.status === 'cancelled';
  const isOpen = order.status === 'open';

  // Left accent color
  const accentColor = isBuy
    ? 'bg-[#7dffa2]'
    : isSell
    ? 'bg-[#ffb4ab]'
    : isCanceled
    ? 'bg-[#849495]'
    : 'bg-[#00f2fe]';

  return (
    <article className="bg-[#191b23] rounded-lg p-3 sm:p-3.5 flex flex-col gap-2.5 relative overflow-hidden border border-[#272a32]/60 hover:border-[#32353d] transition-all duration-200">
      {/* Left indicator strip */}
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accentColor}`}></div>

      {/* Row 1: Header / Instrument & Badge */}
      <div className="flex items-center justify-between pl-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Side Badge */}
          {isBuy && (
            <span className="px-1.5 py-0.5 rounded bg-[#7dffa2]/15 text-[#7dffa2] font-['Geist'] text-[10px] font-bold tracking-wider">
              BUY
            </span>
          )}
          {isSell && (
            <span className="px-1.5 py-0.5 rounded bg-[#93000a]/25 text-[#ffb4ab] font-['Geist'] text-[10px] font-bold tracking-wider">
              SELL
            </span>
          )}
          {isTpSl && (
            <span className="px-1.5 py-0.5 rounded bg-[#ffd0ca]/15 text-[#ffb4aa] font-['Geist'] text-[10px] font-bold tracking-wider">
              TP / SL
            </span>
          )}

          {/* Instrument Pair */}
          <span className="font-['Geist'] text-[14px] sm:text-[15px] uppercase text-[#e1e2ec] font-semibold tracking-tight">
            {order.symbol}
          </span>

          {/* Leverage Pill */}
          <span className="font-['JetBrains_Mono'] text-[10px] px-1.5 py-0.5 rounded bg-[#32353d] text-[#b9cacb]">
            {order.leverage || '10x Cross'}
          </span>

          {/* Order Type Pill */}
          <span className="font-['Geist'] text-[10px] text-[#b9cacb] px-1.5 py-0.5 rounded bg-[#1d1f27] uppercase">
            {order.orderType || 'LIMIT'}
          </span>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-1">
          {isFilled && (
            <span className="px-2 py-0.5 rounded bg-[#7dffa2]/20 text-[#7dffa2] font-['JetBrains_Mono'] text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2] shadow-[0_0_6px_rgba(125,255,162,0.8)]"></span>
              FILLED
            </span>
          )}
          {isCanceled && (
            <span className="px-2 py-0.5 rounded bg-[#32353d] text-[#b9cacb] font-['JetBrains_Mono'] text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#849495]"></span>
              CANCELED
            </span>
          )}
          {isOpen && (
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#00f2fe]/20 text-[#00f2fe] font-['JetBrains_Mono'] text-[10px] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00f2fe] animate-pulse"></span>
                OPEN
              </span>
              {onCancel && (
                <button
                  onClick={() => onCancel(order.id)}
                  className="px-2 py-0.5 rounded bg-[#93000a]/20 hover:bg-[#93000a]/40 text-[#ffb4ab] text-[10px] font-['Geist'] font-semibold transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Realized Profit Banner (if present, like NVDA-PERP) */}
      {order.realizedProfit && (
        <div className="pl-1 p-2.5 rounded bg-[#0b0e15]/90 border border-[#272a32] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-['Geist'] text-[#b9cacb] uppercase tracking-wider block">
              Realized Profit
            </span>
            <span className="font-['JetBrains_Mono'] text-[17px] sm:text-[18px] text-[#7dffa2] font-bold">
              {order.realizedProfit}
            </span>
          </div>
          <div className="text-right">
            <span className="px-2 py-0.5 rounded bg-[#7dffa2]/20 text-[#7dffa2] font-['JetBrains_Mono'] text-[11px] font-bold inline-block mb-0.5">
              {order.roi}
            </span>
            <span className="block text-[10px] font-['JetBrains_Mono'] text-[#b9cacb]">
              {order.closedUnits}
            </span>
          </div>
        </div>
      )}

      {/* Metrics Row: 3 columns or Trigger condition */}
      {order.triggerCondition ? (
        <div className="pl-1 p-2.5 rounded bg-[#0b0e15]/70 border border-[#272a32] flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono']">
            <span className="text-[#b9cacb] font-['Geist']">Trigger Condition:</span>
            <span className="text-[#ffb4ab] font-medium">{order.triggerCondition}</span>
          </div>
          <div className="flex items-center justify-between text-[10px] font-['JetBrains_Mono'] text-[#b9cacb]">
            <span>{order.orderSize}</span>
            <span>Reason: {order.cancelReason}</span>
          </div>
        </div>
      ) : order.avgFillPrice && order.slippage ? (
        /* Synthetic/Market close metrics */
        <div className="grid grid-cols-3 gap-2 pl-1 p-2 rounded bg-[#0b0e15]/70 border border-[#272a32] text-[11px] font-['JetBrains_Mono']">
          <div>
            <span className="block text-[10px] text-[#b9cacb] font-['Geist']">Avg Fill</span>
            <span className="text-[12px] text-[#e1e2ec] font-medium">${order.avgFillPrice.toFixed(2)}</span>
            <span className="block text-[9px] text-[#00f2fe]">Trig ${order.triggerPrice?.toFixed(2)}</span>
          </div>
          <div>
            <span className="block text-[10px] text-[#b9cacb] font-['Geist']">Slippage</span>
            <span className="text-[12px] text-[#7dffa2] font-medium">{order.slippage}</span>
            <span className="block text-[9px] text-[#b9cacb]">Engine: {order.engine}</span>
          </div>
          <div className="text-right">
            <span className="block text-[10px] text-[#b9cacb] font-['Geist']">Fee (Taker)</span>
            <span className="text-[12px] text-[#e1e2ec] font-medium">{order.fee}</span>
            <span className="block text-[9px] text-[#b9cacb]">{order.feeTier}</span>
          </div>
        </div>
      ) : (
        /* Standard Filled/Limit metrics */
        <div className="grid grid-cols-3 gap-2 pl-1 p-2 rounded bg-[#0b0e15]/70 border border-[#272a32]">
          <div>
            <span className="block text-[10px] text-[#b9cacb] font-['Geist']">Filled / Amount</span>
            <span className="font-['JetBrains_Mono'] text-[12px] text-[#e1e2ec] font-bold">
              {order.filledQty || `${order.quantity || 1.0} ${order.symbol?.split('/')[0]}`}
            </span>
            <span className="block text-[9px] text-[#7dffa2] font-['JetBrains_Mono']">
              {order.matchPct || (isFilled ? '100% matched' : 'Pending')}
            </span>
          </div>
          <div>
            <span className="block text-[10px] text-[#b9cacb] font-['Geist']">Fill Price</span>
            <span className="font-['JetBrains_Mono'] text-[12px] text-[#e1e2ec] font-medium">
              ${(order.fillPrice || order.avgFillPrice || order.price || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            <span className="block text-[9px] text-[#b9cacb] font-['JetBrains_Mono']">
              Ord: ${(order.orderPrice || order.price || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[10px] text-[#b9cacb] font-['Geist']">Notional Value</span>
            <span className="font-['JetBrains_Mono'] text-[12px] text-[#00f2fe] font-bold">
              ${(order.notionalValue || order.grossTotal || order.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            {order.realizedPnl !== null && order.realizedPnl !== undefined ? (
              <span className={`block text-[9px] font-['JetBrains_Mono'] font-bold ${
                order.realizedPnl >= 0 ? 'text-[#7dffa2]' : 'text-[#ffb4ab]'
              }`}>
                PnL: {order.realizedPnl >= 0 ? '+' : '-'}${Math.abs(order.realizedPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {Number.isFinite(order.realizedPnlPct) ? ` (${order.realizedPnl >= 0 ? '+' : ''}${order.realizedPnlPct.toFixed(2)}%)` : ''}
              </span>
            ) : (
              <span className="block text-[9px] text-[#b9cacb] font-['JetBrains_Mono']">
                {order.feeOrRebate || (order.type === 'buy' ? 'Entry Position' : '0% Fee')}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Timestamp, Latency & Optional Slices Toggle */}
      <div className="flex items-center justify-between pl-1 pt-0.5 text-[#b9cacb]">
        <span className="font-['JetBrains_Mono'] text-[10px] flex items-center gap-1">
          <span className="material-symbols-outlined text-[13px] text-[#b9cacb]">
            {isCanceled ? 'event_busy' : 'schedule'}
          </span>
          {order.timestamp || new Date(order.createdAt || Date.now()).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'}
        </span>

        {order.slices ? (
          <button
            onClick={() => onToggleSlice(order.id)}
            className="flex items-center gap-0.5 text-[11px] font-['Geist'] text-[#00f2fe] hover:underline"
          >
            <span>{order.slices.length} Execution Slices</span>
            <span className="material-symbols-outlined text-[14px]">
              {isSliceExpanded ? 'expand_less' : 'expand_more'}
            </span>
          </button>
        ) : order.txHash ? (
          <span className="text-[#e0fdff] font-['JetBrains_Mono'] text-[10px]">
            ID: {order.txHash}
          </span>
        ) : (
          <span className={`font-['Geist'] text-[10px] font-semibold ${
            order.realizedPnl !== null && order.realizedPnl !== undefined
              ? (order.realizedPnl >= 0 ? 'text-[#7dffa2]' : 'text-[#ffb4ab]')
              : 'text-[#b9cacb]'
          }`}>
            {order.realizedPnl !== null && order.realizedPnl !== undefined
              ? (order.realizedPnl >= 0 ? 'Realized Profit' : 'Realized Loss')
              : (isCanceled ? 'Canceled' : 'Position Opened')}
          </span>
        )}
      </div>

      {/* Expandable Execution Slices (Visible for Pro Quant Inspection) */}
      {order.slices && isSliceExpanded && (
        <div className="pl-1 flex flex-col gap-1.5 pt-1 border-t border-[#272a32]">
          {order.slices.map((slice) => (
            <div
              key={slice.id}
              className="p-2 rounded bg-[#1d1f27] text-[10px] flex items-center justify-between font-['JetBrains_Mono'] border border-[#272a32]"
            >
              <div className="flex items-center gap-2">
                <span className="text-[#00f2fe] font-mono font-bold">{slice.id}</span>
                <span className="text-[#e1e2ec]">{slice.qty}</span>
                <span className="text-[#b9cacb]">@ ${slice.price?.toLocaleString()}</span>
              </div>
              <span className="text-[#7dffa2] font-medium">{slice.rebate}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
