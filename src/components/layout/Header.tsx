import { useMarketStore } from '../../store/marketStore'
import { Bell, Search, Wifi } from 'lucide-react'

export default function Header() {
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol)
  const assets = useMarketStore((s) => s.assets)
  const asset = assets[selectedSymbol]

  return (
    <header className="h-14 bg-[#0F1629] border-b border-[#1E2D4A] flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <Wifi className="w-4 h-4 text-[#10B981]" />
          <span className="text-[#10B981] text-xs font-medium">LIVE</span>
        </div>
        {asset && (
          <div className="hidden sm:flex items-center gap-4 ml-4">
            <span className="text-white font-semibold">{selectedSymbol}</span>
            <span className="text-white font-mono text-sm">
              ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span
              className={`text-xs font-medium ${
                asset.changePercent24h >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'
              }`}
            >
              {asset.changePercent24h >= 0 ? '+' : ''}
              {asset.changePercent24h.toFixed(2)}%
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-lg hover:bg-[#1E2D4A] text-slate-400 hover:text-white transition-colors">
          <Search className="w-4 h-4" />
        </button>
        <button className="p-2 rounded-lg hover:bg-[#1E2D4A] text-slate-400 hover:text-white transition-colors">
          <Bell className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
