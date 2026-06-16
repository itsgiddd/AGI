import { useEffect, useRef } from 'react'
import { createChart, ColorType } from 'lightweight-charts'
import type { IChartApi, ISeriesApi, UTCTimestamp } from 'lightweight-charts'
import { useMarketStore } from '../../store/marketStore'

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1d'] as const

export default function TradingChart() {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)

  const selectedSymbol = useMarketStore((s) => s.selectedSymbol)
  const selectedTimeframe = useMarketStore((s) => s.selectedTimeframe)
  const candles = useMarketStore((s) => s.candles)
  const setSelectedTimeframe = useMarketStore((s) => s.setSelectedTimeframe)

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0A0E1A' },
        textColor: '#94A3B8',
      },
      grid: {
        vertLines: { color: '#1E2D4A' },
        horzLines: { color: '#1E2D4A' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#1E2D4A',
      },
      timeScale: {
        borderColor: '#1E2D4A',
        timeVisible: true,
        secondsVisible: false,
      },
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
    })
    chartRef.current = chart

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10B981',
      downColor: '#EF4444',
      borderUpColor: '#10B981',
      borderDownColor: '#EF4444',
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444',
    })
    candleSeriesRef.current = candleSeries

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        })
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
    }
  }, [])

  // Render candles. A full setData runs on symbol/timeframe change or when new
  // candles are appended (history may load asynchronously in live mode); a
  // lightweight `update` runs for in-place ticks of the latest candle.
  const renderKeyRef = useRef<string>('')
  const lenRef = useRef<number>(0)
  useEffect(() => {
    const series = candleSeriesRef.current
    if (!series) return
    const symbolCandles = candles[selectedSymbol]
    if (!symbolCandles || symbolCandles.length === 0) return

    const key = `${selectedSymbol}|${selectedTimeframe}`
    const reload = key !== renderKeyRef.current || symbolCandles.length !== lenRef.current

    if (reload) {
      series.setData(
        symbolCandles.map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      )
      if (key !== renderKeyRef.current) chartRef.current?.timeScale().fitContent()
      renderKeyRef.current = key
      lenRef.current = symbolCandles.length
    } else {
      const last = symbolCandles[symbolCandles.length - 1]
      series.update({
        time: last.time as UTCTimestamp,
        open: last.open,
        high: last.high,
        low: last.low,
        close: last.close,
      })
    }
  }, [candles, selectedSymbol, selectedTimeframe])

  return (
    <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E2D4A]">
        <div className="flex items-center gap-2">
          <span className="text-white font-semibold text-sm">{selectedSymbol}</span>
        </div>
        <div className="flex gap-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                selectedTimeframe === tf
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E2D4A]'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      <div ref={containerRef} className="flex-1 min-h-0" />
    </div>
  )
}
