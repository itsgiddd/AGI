import { useMarketStore } from '../../store/marketStore'
import { useEffect, useRef, useState } from 'react'
import { Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function WatchList() {
  const assets = useMarketStore((s) => s.assets)
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol)
  const navigate = useNavigate()
  const prevPrices = useRef<Record<string, number>>({})
  const [blinking, setBlinking] = useState<Record<string, 'up' | 'down' | null>>({})

  useEffect(() => {
    const newBlink: Record<string, 'up' | 'down' | null> = {}
    let changed = false
    for (const [sym, asset] of Object.entries(assets)) {
      const prev = prevPrices.current[sym]
      if (prev !== undefined && prev !== asset.price) {
        newBlink[sym] = asset.price > prev ? 'up' : 'down'
        changed = true
      }
    }
    if (changed) {
      setBlinking(newBlink)
      setTimeout(() => setBlinking({}), 500)
    }
    for (const [sym, asset] of Object.entries(assets)) {
      prevPrices.current[sym] = asset.price
    }
  }, [assets])

  const assetList = Object.values(assets)

  const handleClick = (symbol: string) => {
    setSelectedSymbol(symbol)
    navigate('/trading')
  }

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-semibold text-sm">Watchlist</h2>
        <Star className="w-4 h-4 text-slate-500" />
      </div>
      <div className="space-y-1">
        {assetList.map((asset) => {
          const isPositive = asset.changePercent24h >= 0
          const blink = blinking[asset.symbol]
          return (
            <button
              key={asset.symbol}
              onClick={() => handleClick(asset.symbol)}
              className={`w-full flex items-center justify-between p-2 rounded-lg hover:bg-[#1E2D4A] transition-colors ${
                blink === 'up' ? 'blink-green' : blink === 'down' ? 'blink-red' : ''
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isPositive ? 'bg-[#10B981]' : 'bg-[#EF4444]'
                  }`}
                />
                <span className="text-white text-xs font-medium">{asset.symbol}</span>
              </div>
              <div className="text-right">
                <div className="text-white text-xs font-mono">
                  ${asset.price >= 1000
                    ? asset.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                    : asset.price.toFixed(2)}
                </div>
                <div
                  className={`text-xs ${isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}`}
                >
                  {isPositive ? '+' : ''}
                  {asset.changePercent24h.toFixed(2)}%
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
