import { create } from 'zustand'
import type { Asset, Candle, OrderBookLevel, Trade, Timeframe } from '../types/trading'
import { ASSET_CONFIGS, generateCandles, generateInitialAssets } from '../utils/mockData'
import { generateOrderBook, generateTrade } from '../utils/simulator'

interface MarketState {
  assets: Record<string, Asset>
  candles: Record<string, Candle[]>
  orderBook: { bids: OrderBookLevel[]; asks: OrderBookLevel[] }
  recentTrades: Trade[]
  selectedSymbol: string
  selectedTimeframe: Timeframe
  setSelectedSymbol: (symbol: string) => void
  setSelectedTimeframe: (tf: Timeframe) => void
  startSimulation: () => () => void
}

const initialAssets = generateInitialAssets()
const initialCandles: Record<string, Candle[]> = {}
for (const config of ASSET_CONFIGS) {
  initialCandles[config.symbol] = generateCandles(config.basePrice, 200)
}

export const useMarketStore = create<MarketState>((set, get) => ({
  assets: initialAssets,
  candles: initialCandles,
  orderBook: generateOrderBook(initialAssets['BTC/USD'].price),
  recentTrades: [],
  selectedSymbol: 'BTC/USD',
  selectedTimeframe: '1m',

  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
  setSelectedTimeframe: (tf) => set({ selectedTimeframe: tf }),

  startSimulation: () => {
    const priceInterval = setInterval(() => {
      const state = get()
      const updatedAssets = { ...state.assets }
      const updatedCandles = { ...state.candles }

      for (const config of ASSET_CONFIGS) {
        const asset = updatedAssets[config.symbol]
        const drift = (Math.random() - 0.5) * 0.006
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

        // Update candles: update last candle or append new one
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
      const price = assets[selectedSymbol]?.price ?? 67500
      set({ orderBook: generateOrderBook(price) })
    }, 500)

    const tradesInterval = setInterval(() => {
      const { assets, selectedSymbol, recentTrades } = get()
      const price = assets[selectedSymbol]?.price ?? 67500
      const newTrade = generateTrade(price, selectedSymbol)
      const updated = [newTrade, ...recentTrades].slice(0, 30)
      set({ recentTrades: updated })
    }, 800)

    return () => {
      clearInterval(priceInterval)
      clearInterval(orderBookInterval)
      clearInterval(tradesInterval)
    }
  },
}))
