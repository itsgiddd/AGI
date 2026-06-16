import { useMarketStore } from '../../store/marketStore'

function formatPrice(price: number): string {
  if (price >= 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return price.toFixed(3)
}

function formatSize(size: number, price: number): string {
  if (price >= 1000) return size.toFixed(4)
  return size.toFixed(2)
}

export default function OrderBook() {
  const orderBook = useMarketStore((s) => s.orderBook)
  const assets = useMarketStore((s) => s.assets)
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol)

  const price = assets[selectedSymbol]?.price ?? 0
  const { bids, asks } = orderBook

  const maxBidTotal = bids[bids.length - 1]?.total ?? 1
  const maxAskTotal = asks[asks.length - 1]?.total ?? 1

  const spread = asks[0] && bids[0] ? asks[0].price - bids[0].price : 0
  const spreadPct = bids[0] ? (spread / bids[0].price) * 100 : 0

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] flex flex-col h-full overflow-hidden">
      <div className="px-4 py-2 border-b border-[#1E2D4A]">
        <h3 className="text-white font-semibold text-sm">Order Book</h3>
      </div>
      <div className="grid grid-cols-3 px-4 py-1 text-slate-500 text-xs border-b border-[#1E2D4A]">
        <span>Price</span>
        <span className="text-center">Size</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks */}
      <div className="flex flex-col-reverse overflow-hidden flex-1">
        {asks.slice(0, 10).map((level, i) => (
          <div key={i} className="relative grid grid-cols-3 px-4 py-0.5 text-xs hover:bg-[#1E2D4A]/50">
            <div
              className="absolute inset-y-0 right-0 bg-[#EF4444]/10"
              style={{ width: `${(level.total / maxAskTotal) * 100}%` }}
            />
            <span className="text-[#EF4444] font-mono relative z-10">{formatPrice(level.price)}</span>
            <span className="text-slate-300 font-mono text-center relative z-10">
              {formatSize(level.size, price)}
            </span>
            <span className="text-slate-500 font-mono text-right relative z-10">
              {formatSize(level.total, price)}
            </span>
          </div>
        ))}
      </div>

      {/* Spread */}
      <div className="px-4 py-1.5 border-y border-[#1E2D4A] flex items-center justify-between">
        <span className="text-white font-mono text-sm font-semibold">
          ${formatPrice(price)}
        </span>
        <span className="text-slate-500 text-xs">
          Spread: {spread.toFixed(price >= 100 ? 1 : 3)} ({spreadPct.toFixed(3)}%)
        </span>
      </div>

      {/* Bids */}
      <div className="flex flex-col overflow-hidden flex-1">
        {bids.slice(0, 10).map((level, i) => (
          <div key={i} className="relative grid grid-cols-3 px-4 py-0.5 text-xs hover:bg-[#1E2D4A]/50">
            <div
              className="absolute inset-y-0 right-0 bg-[#10B981]/10"
              style={{ width: `${(level.total / maxBidTotal) * 100}%` }}
            />
            <span className="text-[#10B981] font-mono relative z-10">{formatPrice(level.price)}</span>
            <span className="text-slate-300 font-mono text-center relative z-10">
              {formatSize(level.size, price)}
            </span>
            <span className="text-slate-500 font-mono text-right relative z-10">
              {formatSize(level.total, price)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
