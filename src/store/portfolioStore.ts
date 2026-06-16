import { create } from 'zustand'
import type { Order, PerformancePoint } from '../types/trading'

interface HoldingState {
  symbol: string
  name: string
  quantity: number
  avgCost: number
}

interface PortfolioState {
  holdings: HoldingState[]
  cash: number
  orders: Order[]
  performanceHistory: PerformancePoint[]
  placeOrder: (
    symbol: string,
    side: 'buy' | 'sell',
    type: 'market' | 'limit',
    quantity: number,
    price: number
  ) => void
}

const NAMES: Record<string, string> = {
  'BTC/USD': 'Bitcoin',
  'ETH/USD': 'Ethereum',
  'SOL/USD': 'Solana',
  AAPL: 'Apple Inc.',
  TSLA: 'Tesla Inc.',
  NVDA: 'NVIDIA Corp.',
}

function generatePerformanceHistory(): PerformancePoint[] {
  const points: PerformancePoint[] = []
  const now = Date.now()
  let value = 48000
  for (let i = 29; i >= 0; i--) {
    value = value * (1 + (Math.random() - 0.45) * 0.015)
    points.push({ time: now - i * 86400000, value })
  }
  return points
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  holdings: [
    { symbol: 'BTC/USD', name: 'Bitcoin', quantity: 0.5, avgCost: 58000 },
    { symbol: 'ETH/USD', name: 'Ethereum', quantity: 3, avgCost: 3200 },
    { symbol: 'SOL/USD', name: 'Solana', quantity: 25, avgCost: 140 },
    { symbol: 'AAPL', name: 'Apple Inc.', quantity: 10, avgCost: 190 },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', quantity: 5, avgCost: 720 },
  ],
  cash: 15000,
  orders: [],
  performanceHistory: generatePerformanceHistory(),

  placeOrder: (symbol, side, type, quantity, price) => {
    const { holdings, cash, orders, performanceHistory } = get()
    const total = quantity * price
    const name = NAMES[symbol] ?? symbol

    if (side === 'buy') {
      if (cash < total) return
      const existingIdx = holdings.findIndex((h) => h.symbol === symbol)
      const newHoldings = [...holdings]
      if (existingIdx >= 0) {
        const existing = newHoldings[existingIdx]
        const newQty = existing.quantity + quantity
        const newAvg = (existing.quantity * existing.avgCost + total) / newQty
        newHoldings[existingIdx] = { ...existing, quantity: newQty, avgCost: newAvg }
      } else {
        newHoldings.push({ symbol, name, quantity, avgCost: price })
      }
      const order: Order = {
        id: `order-${Date.now()}`,
        symbol,
        side,
        type,
        quantity,
        price,
        status: 'filled',
        time: Date.now(),
      }
      set({
        holdings: newHoldings,
        cash: cash - total,
        orders: [order, ...orders].slice(0, 50),
        performanceHistory: [...performanceHistory, { time: Date.now(), value: cash - total }].slice(-30),
      })
    } else {
      const existingIdx = holdings.findIndex((h) => h.symbol === symbol)
      if (existingIdx < 0) return
      const existing = holdings[existingIdx]
      if (existing.quantity < quantity) return
      const newHoldings = [...holdings]
      if (existing.quantity - quantity < 0.000001) {
        newHoldings.splice(existingIdx, 1)
      } else {
        newHoldings[existingIdx] = { ...existing, quantity: existing.quantity - quantity }
      }
      const order: Order = {
        id: `order-${Date.now()}`,
        symbol,
        side,
        type,
        quantity,
        price,
        status: 'filled',
        time: Date.now(),
      }
      set({
        holdings: newHoldings,
        cash: cash + total,
        orders: [order, ...orders].slice(0, 50),
      })
    }
  },
}))
