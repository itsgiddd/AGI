import { useMarketStore } from '../store/marketStore'
import TradingChart from '../components/trading/TradingChart'
import OrderBook from '../components/trading/OrderBook'
import OrderForm from '../components/trading/OrderForm'
import RecentTrades from '../components/trading/RecentTrades'

export default function Trading() {
  const assets = useMarketStore((s) => s.assets)
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol)
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol)

  const assetList = Object.values(assets)

  return (
    <div className="h-full flex gap-3" style={{ height: 'calc(100vh - 7rem)' }}>
      {/* Left: Symbol selector + Order Form */}
      <div className="w-56 flex-shrink-0 flex flex-col gap-3 overflow-y-auto">
        <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] overflow-hidden">
          <div className="px-3 py-2 border-b border-[#1E2D4A]">
            <span className="text-white text-xs font-semibold">Symbols</span>
          </div>
          {assetList.map((asset) => {
            const isPositive = asset.changePercent24h >= 0
            const isSelected = asset.symbol === selectedSymbol
            return (
              <button
                key={asset.symbol}
                onClick={() => setSelectedSymbol(asset.symbol)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-xs transition-colors hover:bg-[#1E2D4A] ${
                  isSelected ? 'bg-[#3B82F6]/10 border-l-2 border-[#3B82F6]' : 'border-l-2 border-transparent'
                }`}
              >
                <div>
                  <div className="text-white font-medium text-left">{asset.symbol}</div>
                  <div className="text-slate-500">{asset.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-white font-mono">
                    ${asset.price >= 1000
                      ? asset.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                      : asset.price.toFixed(2)}
                  </div>
                  <div className={isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}>
                    {isPositive ? '+' : ''}{asset.changePercent24h.toFixed(2)}%
                  </div>
                </div>
              </button>
            )
          })}
        </div>
        <OrderForm />
      </div>

      {/* Center: Chart + Recent Trades */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <div className="flex-1 min-h-0">
          <TradingChart />
        </div>
        <div className="h-64 flex-shrink-0">
          <RecentTrades />
        </div>
      </div>

      {/* Right: Order Book */}
      <div className="w-56 flex-shrink-0">
        <OrderBook />
      </div>
    </div>
  )
}
