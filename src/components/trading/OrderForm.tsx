import { useState } from 'react'
import { useMarketStore } from '../../store/marketStore'
import { usePortfolioStore } from '../../store/portfolioStore'

export default function OrderForm() {
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market')
  const [quantity, setQuantity] = useState('')
  const [limitPrice, setLimitPrice] = useState('')

  const selectedSymbol = useMarketStore((s) => s.selectedSymbol)
  const assets = useMarketStore((s) => s.assets)
  const placeOrder = usePortfolioStore((s) => s.placeOrder)
  const cash = usePortfolioStore((s) => s.cash)
  const holdings = usePortfolioStore((s) => s.holdings)

  const asset = assets[selectedSymbol]
  const currentPrice = asset?.price ?? 0
  const execPrice = orderType === 'market' ? currentPrice : parseFloat(limitPrice) || currentPrice
  const qty = parseFloat(quantity) || 0
  const total = qty * execPrice

  const holding = holdings.find((h) => h.symbol === selectedSymbol)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (qty <= 0) return
    placeOrder(selectedSymbol, side, orderType, qty, execPrice)
    setQuantity('')
    setLimitPrice('')
  }

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-4">
      <h3 className="text-white font-semibold text-sm mb-3">Place Order</h3>

      {/* Buy/Sell Toggle */}
      <div className="flex rounded-lg overflow-hidden border border-[#1E2D4A] mb-3">
        <button
          onClick={() => setSide('buy')}
          className={`flex-1 py-2 text-sm font-semibold transition-colors ${
            side === 'buy' ? 'bg-[#10B981] text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide('sell')}
          className={`flex-1 py-2 text-sm font-semibold transition-colors ${
            side === 'sell' ? 'bg-[#EF4444] text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Sell
        </button>
      </div>

      {/* Order Type */}
      <div className="flex gap-2 mb-3">
        {(['market', 'limit'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setOrderType(t)}
            className={`px-3 py-1 text-xs rounded border transition-colors ${
              orderType === t
                ? 'border-[#3B82F6] text-[#3B82F6] bg-[#3B82F6]/10'
                : 'border-[#1E2D4A] text-slate-400 hover:text-white'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {orderType === 'limit' && (
          <div>
            <label className="text-slate-400 text-xs mb-1 block">Limit Price</label>
            <input
              type="number"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              placeholder={currentPrice.toFixed(2)}
              className="w-full bg-[#0A0E1A] border border-[#1E2D4A] rounded-lg px-3 py-2 text-white text-sm focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="text-slate-400 text-xs mb-1 block">Quantity</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0.00"
            step="any"
            className="w-full bg-[#0A0E1A] border border-[#1E2D4A] rounded-lg px-3 py-2 text-white text-sm focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div className="bg-[#0A0E1A] rounded-lg p-3 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Price</span>
            <span className="text-white font-mono">${execPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Est. Total</span>
            <span className="text-white font-mono font-semibold">${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-xs border-t border-[#1E2D4A] pt-1.5">
            <span className="text-slate-500">{side === 'buy' ? 'Available Cash' : 'Holdings'}</span>
            <span className="text-slate-300 font-mono">
              {side === 'buy'
                ? `$${cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : `${holding?.quantity.toFixed(4) ?? '0'} ${selectedSymbol}`}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className={`w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-colors ${
            side === 'buy'
              ? 'bg-[#10B981] hover:bg-[#059669]'
              : 'bg-[#EF4444] hover:bg-[#DC2626]'
          }`}
        >
          {side === 'buy' ? 'Buy' : 'Sell'} {selectedSymbol}
        </button>
      </form>
    </div>
  )
}
