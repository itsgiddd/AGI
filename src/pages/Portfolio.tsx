import { usePortfolioStore } from '../store/portfolioStore'
import { useMarketStore } from '../store/marketStore'
import Holdings from '../components/portfolio/Holdings'
import PerformanceChart from '../components/portfolio/PerformanceChart'

export default function Portfolio() {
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
    <div className="space-y-4">
      <h1 className="text-white text-xl font-bold">Portfolio</h1>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Value', value: `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: 'text-white' },
          { label: 'Market Value', value: `$${marketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: 'text-white' },
          { label: 'Cash Balance', value: `$${cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: 'text-white' },
          {
            label: 'Total P&L',
            value: `${isPositive ? '+' : ''}$${totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${isPositive ? '+' : ''}${totalPnlPct.toFixed(2)}%)`,
            color: isPositive ? 'text-[#10B981]' : 'text-[#EF4444]',
          },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-4">
            <div className="text-slate-500 text-xs mb-1">{label}</div>
            <div className={`font-mono font-bold text-sm ${color}`}>{value}</div>
          </div>
        ))}
      </div>

      <PerformanceChart />
      <Holdings />
    </div>
  )
}
