import { useMarketStore } from '../../store/marketStore'

function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function RecentTrades() {
  const recentTrades = useMarketStore((s) => s.recentTrades)

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] overflow-hidden">
      <div className="px-4 py-2 border-b border-[#1E2D4A]">
        <h3 className="text-white font-semibold text-sm">Recent Trades</h3>
      </div>
      <div className="grid grid-cols-3 px-4 py-1 text-slate-500 text-xs border-b border-[#1E2D4A]">
        <span>Time</span>
        <span className="text-center">Price</span>
        <span className="text-right">Size</span>
      </div>
      <div className="overflow-y-auto max-h-48">
        {recentTrades.map((trade) => (
          <div key={trade.id} className="grid grid-cols-3 px-4 py-1 text-xs hover:bg-[#1E2D4A]/40">
            <span className="text-slate-500">{formatTime(trade.time)}</span>
            <span
              className={`font-mono text-center ${
                trade.side === 'buy' ? 'text-[#10B981]' : 'text-[#EF4444]'
              }`}
            >
              {trade.price >= 1000
                ? trade.price.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                : trade.price.toFixed(3)}
            </span>
            <span className="text-slate-300 font-mono text-right">{trade.size.toFixed(4)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
