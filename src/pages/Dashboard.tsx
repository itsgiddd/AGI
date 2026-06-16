import MarketOverview from '../components/dashboard/MarketOverview'
import WatchList from '../components/dashboard/WatchList'
import PortfolioCard from '../components/dashboard/PortfolioCard'
import PerformanceChart from '../components/portfolio/PerformanceChart'

export default function Dashboard() {
  return (
    <div className="space-y-4">
      <h1 className="text-white text-xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <MarketOverview />
          <PerformanceChart />
        </div>
        <div className="space-y-4">
          <PortfolioCard />
          <WatchList />
        </div>
      </div>
    </div>
  )
}
