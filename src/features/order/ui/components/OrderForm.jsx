// ============================================================
// LAYER 4 — UI: OrderForm component
// ============================================================
import { useOrder } from '../../hooks/useOrder';

const ORDER_TYPES = ['market', 'limit', 'stop'];
const TRADE_TYPES = ['buy', 'sell'];

export default function OrderForm({ currentPrice, selectedCoin, onSuccess }) {
  const { form, setForm, placeOrder, placing, error, clearError } = useOrder();

  // Pre-fill coin from terminal selection
  const coin = selectedCoin ?? { coinId: form.coinId, symbol: form.symbol, name: form.name };

  const total = (() => {
    const qty = parseFloat(form.quantity) || 0;
    const prc = form.orderType === 'market' ? (currentPrice || 0) : (parseFloat(form.price) || 0);
    return qty * prc;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    try {
      await placeOrder(
        { ...form, coinId: coin.coinId, symbol: coin.symbol, name: coin.name },
        currentPrice
      );
      if (onSuccess) onSuccess();
    } catch { /* error shown via context */ }
  };

  const isBuy = form.type === 'buy';

  return (
    <form onSubmit={handleSubmit} className="bg-[#111318] border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
      <h3 className="text-white font-semibold text-sm">Place Order</h3>

      {/* Coin context */}
      {coin.symbol && (
        <div className="bg-slate-800/50 rounded-lg px-3 py-2 text-sm flex justify-between">
          <span className="text-slate-400">{coin.name}</span>
          <span className="text-slate-200 font-mono font-semibold">
            {currentPrice ? `$${currentPrice.toLocaleString()}` : '—'}
          </span>
        </div>
      )}

      {/* Buy / Sell Toggle */}
      <div className="grid grid-cols-2 gap-1 bg-slate-900 rounded-lg p-1">
        {TRADE_TYPES.map(t => (
          <button key={t} type="button" onClick={() => setForm({ type: t })}
            className={`py-2 rounded-md text-sm font-semibold capitalize transition-colors
              ${form.type === t
                ? t === 'buy' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                : 'text-slate-500 hover:text-slate-300'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Order Type */}
      <div className="flex gap-1">
        {ORDER_TYPES.map(t => (
          <button key={t} type="button" onClick={() => setForm({ orderType: t })}
            className={`flex-1 py-1.5 rounded text-xs font-medium capitalize transition-colors
              ${form.orderType === t ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Coin ID (if no coin selected via terminal) */}
      {!selectedCoin && (
        <input
          value={form.coinId} onChange={e => setForm({ coinId: e.target.value, symbol: e.target.value.toUpperCase(), name: e.target.value })}
          placeholder="Coin ID (e.g. bitcoin)"
          className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 placeholder:text-slate-600"
        />
      )}

      {/* Quantity */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-slate-500 uppercase tracking-wider">Quantity</label>
        <input
          type="number" min="0" step="any" required
          value={form.quantity} onChange={e => setForm({ quantity: e.target.value })}
          placeholder="0.00"
          className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-blue-500 placeholder:text-slate-600"
        />
      </div>

      {/* Limit / Stop Price */}
      {form.orderType !== 'market' && (
        <div className="flex flex-col gap-1">
          <label className="text-xs text-slate-500 uppercase tracking-wider">
            {form.orderType === 'limit' ? 'Limit Price' : 'Stop Price'} (USD)
          </label>
          <input
            type="number" min="0" step="any" required
            value={form.price} onChange={e => setForm({ price: e.target.value })}
            placeholder={currentPrice?.toString() || '0.00'}
            className="bg-[#1a1f2e] border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-blue-500 placeholder:text-slate-600"
          />
        </div>
      )}

      {/* Order total */}
      <div className="flex justify-between text-sm border-t border-slate-800 pt-3">
        <span className="text-slate-500">Estimated Total</span>
        <span className="text-white font-bold font-mono">${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>
      )}

      {/* Submit */}
      <button type="submit" disabled={placing || !coin.coinId}
        className={`w-full py-3 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed
          ${isBuy ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'} text-white`}>
        {placing ? 'Placing…' : `${isBuy ? 'Buy' : 'Sell'} ${coin.symbol || '—'}`}
      </button>
    </form>
  );
}
