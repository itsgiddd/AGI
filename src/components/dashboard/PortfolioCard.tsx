import { usePortfolioStore } from '../../store/portfolioStore'
import { useMarketStore } from '../../store/marketStore'
import { TrendingUp, DollarSign } from 'lucide-react'

export default function PortfolioCard() {
  const holdings = usePortfolioStore((s) => s.holdings)
  const cash = usePortfolioStore((s) => s.cash)
  const assets = useMarketStore((s) => s.assets)

  let marketValue = 0
  let totalCost = 0
  for (const h of holdings) {
    const price = assets[h.symbol]?.price ?? h.avgCost
    marketValue += h.quantity * price
    totalCost += h.quantity * h.avgCost
  }
  const totalValue = marketValue + cash
  const totalPnl = marketValue - totalCost
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0
  const isPositive = totalPnl >= 0

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-semibold text-sm">Portfolio Summary</h2>
        <DollarSign className="w-4 h-4 text-[#3B82F6]" />
      </div>

      <div className="mb-4">
        <div className="text-slate-400 text-xs mb-1">Total Portfolio Value</div>
        <div className="text-white text-2xl font-bold font-mono">
          ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className={`flex items-center gap-1 mt-1 text-sm ${isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
          <TrendingUp className="w-3 h-3" />
          <span>
            {isPositive ? '+' : ''}${totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            ({isPositive ? '+' : ''}{totalPnlPct.toFixed(2)}%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#0A0E1A] rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Invested</div>
          <div className="text-white text-sm font-mono font-semibold">
            ${marketValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="bg-[#0A0E1A] rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Cash</div>
          <div className="text-white text-sm font-mono font-semibold">
            ${cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>
    </div>
  )
}
