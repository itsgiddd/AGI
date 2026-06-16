import { usePortfolioStore } from '../../store/portfolioStore'
import { useMarketStore } from '../../store/marketStore'

export default function Holdings() {
  const holdings = usePortfolioStore((s) => s.holdings)
  const assets = useMarketStore((s) => s.assets)

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#1E2D4A]">
        <h3 className="text-white font-semibold text-sm">Holdings</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-500 text-xs border-b border-[#1E2D4A]">
              <th className="text-left px-4 py-2">Asset</th>
              <th className="text-right px-4 py-2">Qty</th>
              <th className="text-right px-4 py-2">Avg Cost</th>
              <th className="text-right px-4 py-2">Current Price</th>
              <th className="text-right px-4 py-2">Market Value</th>
              <th className="text-right px-4 py-2">P&amp;L</th>
              <th className="text-right px-4 py-2">P&amp;L %</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => {
              const currentPrice = assets[h.symbol]?.price ?? h.avgCost
              const marketValue = h.quantity * currentPrice
              const costBasis = h.quantity * h.avgCost
              const pnl = marketValue - costBasis
              const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0
              const isPositive = pnl >= 0

              return (
                <tr key={h.symbol} className="border-b border-[#1E2D4A]/50 hover:bg-[#1E2D4A]/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-white font-medium">{h.symbol}</div>
                    <div className="text-slate-500 text-xs">{h.name}</div>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-300 font-mono text-xs">
                    {h.quantity >= 1 ? h.quantity.toFixed(2) : h.quantity.toFixed(4)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-400 font-mono text-xs">
                    ${h.avgCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-right text-white font-mono text-xs">
                    ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-right text-white font-mono text-xs">
                    ${marketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono text-xs ${isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                    {isPositive ? '+' : ''}${pnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono text-xs ${isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                    {isPositive ? '+' : ''}{pnlPct.toFixed(2)}%
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
