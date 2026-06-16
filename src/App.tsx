import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Trading from './pages/Trading'
import Portfolio from './pages/Portfolio'
import Settings from './pages/Settings'
import { useMarketStore } from './store/marketStore'
import { useConfigStore } from './store/configStore'

function App() {
  const start = useMarketStore((s) => s.start)
  const stop = useMarketStore((s) => s.stop)
  const loadConfig = useConfigStore((s) => s.load)

  useEffect(() => {
    let cancelled = false
    // Load saved OANDA credentials first, then start the feed (live or simulated).
    loadConfig().finally(() => {
      if (!cancelled) start()
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [start, stop, loadConfig])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="trading" element={<Trading />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
