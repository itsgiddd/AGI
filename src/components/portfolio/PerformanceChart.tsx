import { usePortfolioStore } from '../../store/portfolioStore'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function formatDate(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatValue(value: number): string {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

export default function PerformanceChart() {
  const performanceHistory = usePortfolioStore((s) => s.performanceHistory)

  const data = performanceHistory.map((p) => ({
    date: formatDate(p.time),
    value: Math.round(p.value),
  }))

  const minValue = Math.min(...data.map((d) => d.value)) * 0.98
  const maxValue = Math.max(...data.map((d) => d.value)) * 1.02

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-4">
      <h3 className="text-white font-semibold text-sm mb-4">Portfolio Performance (30 Days)</h3>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#64748B', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#1E2D4A' }}
            interval={4}
          />
          <YAxis
            tick={{ fill: '#64748B', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#1E2D4A' }}
            tickFormatter={formatValue}
            domain={[minValue, maxValue]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0F1629',
              border: '1px solid #1E2D4A',
              borderRadius: '8px',
              color: '#E2E8F0',
              fontSize: '12px',
            }}
            formatter={(value: number) => [formatValue(value), 'Portfolio Value']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#3B82F6"
            strokeWidth={2}
            fill="url(#colorValue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
