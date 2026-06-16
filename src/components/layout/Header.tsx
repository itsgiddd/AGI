import { useMarketStore } from '../../store/marketStore'
import { Bell, Search, Wifi, WifiOff } from 'lucide-react'
import { formatFx } from '../../services/oanda'

const STATUS_META: Record<
  string,
  { label: string; color: string; live: boolean }
> = {
  live: { label: 'LIVE', color: '#10B981', live: true },
  connecting: { label: 'CONNECTING', color: '#F59E0B', live: false },
  sim: { label: 'SIMULATED', color: '#F59E0B', live: false },
  error: { label: 'OFFLINE', color: '#EF4444', live: false },
  idle: { label: '…', color: '#64748B', live: false },
}

export default function Header() {
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol)
  const assets = useMarketStore((s) => s.assets)
  const dataStatus = useMarketStore((s) => s.dataStatus)
  const asset = assets[selectedSymbol]
  const meta = STATUS_META[dataStatus] ?? STATUS_META.idle

  return (
    <header className="h-14 bg-[#0F1629] border-b border-[#1E2D4A] flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm" title={`Data: ${meta.label}`}>
          {meta.live ? (
            <Wifi className="w-4 h-4" style={{ color: meta.color }} />
          ) : (
            <WifiOff className="w-4 h-4" style={{ color: meta.color }} />
          )}
          <span className="text-xs font-medium" style={{ color: meta.color }}>
            {meta.label}
          </span>
        </div>
        {asset && (
          <div className="hidden sm:flex items-center gap-4 ml-4">
            <span className="text-white font-semibold">{selectedSymbol}</span>
            <span className="text-white font-mono text-sm">
              {formatFx(selectedSymbol, asset.price)}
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
