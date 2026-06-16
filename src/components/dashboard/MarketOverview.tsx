import { useMarketStore } from '../../store/marketStore'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function MarketOverview() {
  const assets = useMarketStore((s) => s.assets)
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol)
  const navigate = useNavigate()

  const assetList = Object.values(assets)

  const handleAssetClick = (symbol: string) => {
    setSelectedSymbol(symbol)
    navigate('/trading')
  }

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-4">
      <h2 className="text-white font-semibold text-sm mb-4">Market Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {assetList.map((asset) => {
          const isPositive = asset.changePercent24h >= 0
          return (
            <button
              key={asset.symbol}
              onClick={() => handleAssetClick(asset.symbol)}
              className="bg-[#0A0E1A] rounded-lg p-3 border border-[#1E2D4A] hover:border-[#3B82F6]/50 transition-colors text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-xs font-medium">{asset.symbol}</span>
                {isPositive ? (
                  <TrendingUp className="w-3 h-3 text-[#10B981]" />
                ) : (
                  <TrendingDown className="w-3 h-3 text-[#EF4444]" />
                )}
              </div>
              <div className="text-white font-mono text-sm font-semibold">
                ${asset.price >= 1000
                  ? asset.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                  : asset.price.toFixed(2)}
              </div>
              <div
                className={`text-xs mt-1 font-medium ${
                  isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'
                }`}
              >
                {isPositive ? '+' : ''}
                {asset.changePercent24h.toFixed(2)}%
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
