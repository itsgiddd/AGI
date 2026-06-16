import type { OrderBookLevel, Trade } from '../types/trading'

export function generateOrderBook(
  midPrice: number
): { bids: OrderBookLevel[]; asks: OrderBookLevel[] } {
  const bids: OrderBookLevel[] = []
  const asks: OrderBookLevel[] = []

  let bidTotal = 0
  let askTotal = 0

  for (let i = 0; i < 10; i++) {
    const bidPrice = midPrice * (1 - (i + 1) * 0.0005 - Math.random() * 0.0002)
    const bidSize = (Math.random() * 2 + 0.1) * (midPrice > 1000 ? 0.1 : 1)
    bidTotal += bidSize
    bids.push({ price: bidPrice, size: bidSize, total: bidTotal })

    const askPrice = midPrice * (1 + (i + 1) * 0.0005 + Math.random() * 0.0002)
    const askSize = (Math.random() * 2 + 0.1) * (midPrice > 1000 ? 0.1 : 1)
    askTotal += askSize
    asks.push({ price: askPrice, size: askSize, total: askTotal })
  }

  return { bids, asks }
}

export function generateTrade(price: number, symbol: string): Trade {
  return {
    id: `${symbol}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    time: Date.now(),
    price: price * (1 + (Math.random() - 0.5) * 0.001),
    size: (Math.random() * 1.5 + 0.01) * (price > 1000 ? 0.1 : 1),
    side: Math.random() > 0.5 ? 'buy' : 'sell',
  }
}
