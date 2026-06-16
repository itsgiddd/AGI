import { create } from 'zustand'
import type { Asset, Candle, OrderBookLevel, Trade, Timeframe } from '../types/trading'
import { ASSET_CONFIGS, generateCandles, generateInitialAssets } from '../utils/mockData'
import { generateOrderBook, generateTrade } from '../utils/simulator'
import { useConfigStore } from './configStore'
import {
  fetchCandles,
  fetchPricing,
  FX_PAIRS,
  GRANULARITY,
  isTauri,
  TF_SECONDS,
  toInstrument,
  toSymbol,
  type PriceTick,
} from '../services/oanda'

type DataStatus = 'idle' | 'connecting' | 'live' | 'sim' | 'error'

interface MarketState {
  assets: Record<string, Asset>
  candles: Record<string, Candle[]>
  orderBook: { bids: OrderBookLevel[]; asks: OrderBookLevel[] }
  recentTrades: Trade[]
  selectedSymbol: string
  selectedTimeframe: Timeframe
  mode: 'sim' | 'live'
  dataStatus: DataStatus
  dataError?: string
  setSelectedSymbol: (symbol: string) => void
  setSelectedTimeframe: (tf: Timeframe) => void
  loadCandles: (symbol: string, tf: Timeframe) => Promise<void>
  /** Start data flow (live if credentials work, otherwise simulated). */
  start: () => void
  /** Tear everything down (call on unmount). */
  stop: () => void
  /** Re-evaluate connection after settings change. */
  restart: () => void
}

const DEFAULT_SYMBOL = 'EUR/USD'

const initialAssets = generateInitialAssets()
const initialCandles: Record<string, Candle[]> = {}
for (const config of ASSET_CONFIGS) {
  initialCandles[config.symbol] = generateCandles(config.basePrice, 200)
}

// Module-scoped timers and per-symbol day-open prices (for % change in live mode).
let timers: ReturnType<typeof setInterval>[] = []
const dayOpen: Record<string, number> = {}

function clearTimers() {
  timers.forEach(clearInterval)
  timers = []
}

export const useMarketStore = create<MarketState>((set, get) => ({
  assets: initialAssets,
  candles: initialCandles,
  orderBook: generateOrderBook(initialAssets[DEFAULT_SYMBOL].price),
  recentTrades: [],
  selectedSymbol: DEFAULT_SYMBOL,
  selectedTimeframe: '1m',
  mode: 'sim',
  dataStatus: 'idle',

  setSelectedSymbol: (symbol) => {
    set({ selectedSymbol: symbol })
    if (get().mode === 'live') {
      void get().loadCandles(symbol, get().selectedTimeframe)
    }
  },

  setSelectedTimeframe: (tf) => {
    set({ selectedTimeframe: tf })
    if (get().mode === 'live') {
      void get().loadCandles(get().selectedSymbol, tf)
    }
  },

  loadCandles: async (symbol, tf) => {
    if (get().mode !== 'live') return
    const cfg = useConfigStore.getState().toConfig()
    try {
      const oc = await fetchCandles(cfg, toInstrument(symbol), GRANULARITY[tf], 300)
      const candles: Candle[] = oc.map((c) => ({
        time: c.time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume,
      }))
      set((state) => ({ candles: { ...state.candles, [symbol]: candles } }))
    } catch (e) {
      set({ dataError: e instanceof Error ? e.message : String(e) })
    }
  },

  start: () => {
    clearTimers()
    const cfg = useConfigStore.getState()
    const canGoLive = isTauri() && cfg.hasCreds()
    if (canGoLive) {
      void startLive(set, get)
    } else {
      startSim(set, get)
    }
  },

  stop: () => clearTimers(),

  restart: () => {
    clearTimers()
    get().start()
  },
}))

// ---------------------------------------------------------------------------
// Live mode — real OANDA data via the Rust backend
// ---------------------------------------------------------------------------

async function startLive(
  set: (partial: Partial<MarketState>) => void,
  get: () => MarketState
) {
  set({ dataStatus: 'connecting', dataError: undefined })
  const cfg = useConfigStore.getState().toConfig()
  const instruments = FX_PAIRS.map((p) => p.instrument)

  try {
    // Seed: current prices + today's daily candle (open/high/low/volume).
    const [prices, dailies] = await Promise.all([
      fetchPricing(cfg, instruments),
      Promise.all(
        FX_PAIRS.map((p) => fetchCandles(cfg, p.instrument, 'D', 1).catch(() => []))
      ),
    ])

    const priceBy: Record<string, PriceTick> = {}
    for (const t of prices) priceBy[t.instrument] = t

    const assets: Record<string, Asset> = {}
    FX_PAIRS.forEach((pair, i) => {
      const tick = priceBy[pair.instrument]
      const daily = dailies[i]?.[0]
      const mid = tick?.mid ?? daily?.close ?? 0
      const open = daily?.open ?? mid
      dayOpen[pair.symbol] = open
      const change = mid - open
      assets[pair.symbol] = {
        symbol: pair.symbol,
        name: pair.name,
        price: mid,
        change24h: change,
        changePercent24h: open ? (change / open) * 100 : 0,
        volume24h: daily?.volume ?? 0,
        high24h: Math.max(daily?.high ?? mid, mid),
        low24h: Math.min(daily?.low ?? mid, mid),
      }
    })

    set({
      assets,
      mode: 'live',
      dataStatus: 'live',
      orderBook: generateOrderBook(assets[get().selectedSymbol]?.price ?? 1),
    })

    // Initial candle history for the chart.
    await get().loadCandles(get().selectedSymbol, get().selectedTimeframe)

    // Poll pricing once per second and roll the live candle.
    const priceInterval = setInterval(() => {
      void pollLive(set, get)
    }, 1000)

    // Keep the Trading page's (illustrative) book + tape moving around the live mid.
    const bookInterval = setInterval(() => {
      const { assets: a, selectedSymbol } = get()
      const price = a[selectedSymbol]?.price
      if (price) set({ orderBook: generateOrderBook(price) })
    }, 600)

    const tapeInterval = setInterval(() => {
      const { assets: a, selectedSymbol, recentTrades } = get()
      const price = a[selectedSymbol]?.price
      if (!price) return
      const updated = [generateTrade(price, selectedSymbol), ...recentTrades].slice(0, 30)
      set({ recentTrades: updated })
    }, 900)

    timers.push(priceInterval, bookInterval, tapeInterval)
  } catch (e) {
    // Connection failed — fall back to simulation but surface the reason.
    const msg = e instanceof Error ? e.message : String(e)
    startSim(set, get)
    set({ dataStatus: 'error', dataError: msg })
  }
}

async function pollLive(
  set: (partial: Partial<MarketState>) => void,
  get: () => MarketState
) {
  const cfg = useConfigStore.getState().toConfig()
  const instruments = FX_PAIRS.map((p) => p.instrument)
  let prices: PriceTick[]
  try {
    prices = await fetchPricing(cfg, instruments)
  } catch (e) {
    set({ dataError: e instanceof Error ? e.message : String(e) })
    return
  }

  const state = get()
  const assets = { ...state.assets }
  const candles = { ...state.candles }
  const { selectedSymbol, selectedTimeframe } = state
  const bucket = TF_SECONDS[selectedTimeframe]

  for (const tick of prices) {
    const symbol = toSymbol(tick.instrument)
    const prev = assets[symbol]
    if (!prev) continue
    const open = dayOpen[symbol] ?? tick.mid
    const change = tick.mid - open
    assets[symbol] = {
      ...prev,
      price: tick.mid,
      change24h: change,
      changePercent24h: open ? (change / open) * 100 : 0,
      high24h: Math.max(prev.high24h, tick.mid),
      low24h: Math.min(prev.low24h || tick.mid, tick.mid),
    }

    // Roll only the selected symbol's chart candle for a live tick feel.
    if (symbol === selectedSymbol) {
      const arr = [...(candles[symbol] ?? [])]
      const t = tick.time || Math.floor(Date.now() / 1000)
      const bucketTime = Math.floor(t / bucket) * bucket
      const last = arr[arr.length - 1]
      if (last && last.time === bucketTime) {
        arr[arr.length - 1] = {
          ...last,
          close: tick.mid,
          high: Math.max(last.high, tick.mid),
          low: Math.min(last.low, tick.mid),
        }
      } else if (last) {
        arr.push({
          time: bucketTime,
          open: last.close,
          high: tick.mid,
          low: tick.mid,
          close: tick.mid,
          volume: 0,
        })
        if (arr.length > 600) arr.shift()
      }
      candles[symbol] = arr
    }
  }

  set({ assets, candles })
}

// ---------------------------------------------------------------------------
// Simulation mode — used in the browser dev preview or when not connected
// ---------------------------------------------------------------------------

function startSim(
  set: (partial: Partial<MarketState>) => void,
  get: () => MarketState
) {
  set({ mode: 'sim', dataStatus: 'sim' })

  const priceInterval = setInterval(() => {
    const state = get()
    const updatedAssets = { ...state.assets }
    const updatedCandles = { ...state.candles }

    for (const config of ASSET_CONFIGS) {
      const asset = updatedAssets[config.symbol]
      if (!asset) continue
      const drift = (Math.random() - 0.5) * 0.0025
      const newPrice = asset.price * (1 + drift)
      const newChange = newPrice - config.basePrice
      updatedAssets[config.symbol] = {
        ...asset,
        price: newPrice,
        change24h: newChange,
        changePercent24h: (newChange / config.basePrice) * 100,
        high24h: Math.max(asset.high24h, newPrice),
        low24h: Math.min(asset.low24h, newPrice),
      }

      const candleArr = [...(updatedCandles[config.symbol] ?? [])]
      if (candleArr.length > 0) {
        const lastCandle = { ...candleArr[candleArr.length - 1] }
        const now = Math.floor(Date.now() / 1000)
        if (now - lastCandle.time < 60) {
          lastCandle.close = newPrice
          lastCandle.high = Math.max(lastCandle.high, newPrice)
          lastCandle.low = Math.min(lastCandle.low, newPrice)
          candleArr[candleArr.length - 1] = lastCandle
        } else {
          candleArr.push({
            time: now,
            open: lastCandle.close,
            high: newPrice,
            low: newPrice,
            close: newPrice,
            volume: config.basePrice * (0.5 + Math.random()) * 10,
          })
          if (candleArr.length > 500) candleArr.shift()
        }
        updatedCandles[config.symbol] = candleArr
      }
    }

    set({ assets: updatedAssets, candles: updatedCandles })
  }, 1000)

  const orderBookInterval = setInterval(() => {
    const { assets, selectedSymbol } = get()
    const price = assets[selectedSymbol]?.price ?? 1
    set({ orderBook: generateOrderBook(price) })
  }, 500)

  const tradesInterval = setInterval(() => {
    const { assets, selectedSymbol, recentTrades } = get()
    const price = assets[selectedSymbol]?.price ?? 1
    const updated = [generateTrade(price, selectedSymbol), ...recentTrades].slice(0, 30)
    set({ recentTrades: updated })
  }, 800)

  timers.push(priceInterval, orderBookInterval, tradesInterval)
}
