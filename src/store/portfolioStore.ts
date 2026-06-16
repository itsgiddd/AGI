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
  'EUR/USD': 'Euro / US Dollar',
  'GBP/USD': 'British Pound / US Dollar',
  'USD/JPY': 'US Dollar / Japanese Yen',
  'AUD/USD': 'Australian Dollar / US Dollar',
  'USD/CHF': 'US Dollar / Swiss Franc',
  'USD/CAD': 'US Dollar / Canadian Dollar',
  'NZD/USD': 'New Zealand Dollar / US Dollar',
  'EUR/GBP': 'Euro / British Pound',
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
  // Illustrative demo positions (units of base currency). This app is read-only
  // for live data; the portfolio is a local sample, not real OANDA positions.
  holdings: [
    { symbol: 'EUR/USD', name: 'Euro / US Dollar', quantity: 10000, avgCost: 1.08 },
    { symbol: 'GBP/USD', name: 'British Pound / US Dollar', quantity: 5000, avgCost: 1.265 },
    { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', quantity: 8000, avgCost: 156.8 },
    { symbol: 'AUD/USD', name: 'Australian Dollar / US Dollar', quantity: 12000, avgCost: 0.66 },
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
