import type { Asset, Candle } from '../types/trading'

export const ASSET_CONFIGS = [
  { symbol: 'BTC/USD', name: 'Bitcoin', basePrice: 67500 },
  { symbol: 'ETH/USD', name: 'Ethereum', basePrice: 3850 },
  { symbol: 'SOL/USD', name: 'Solana', basePrice: 185 },
  { symbol: 'AAPL', name: 'Apple Inc.', basePrice: 215 },
  { symbol: 'TSLA', name: 'Tesla Inc.', basePrice: 248 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', basePrice: 875 },
]

export function generateCandles(basePrice: number, count: number): Candle[] {
  const candles: Candle[] = []
  let price = basePrice
  const now = Math.floor(Date.now() / 1000)
  for (let i = count; i >= 0; i--) {
    const volatility = 0.002
    const drift = (Math.random() - 0.5) * volatility
    const open = price
    price = price * (1 + drift)
    const high = Math.max(open, price) * (1 + Math.random() * 0.001)
    const low = Math.min(open, price) * (1 - Math.random() * 0.001)
    const close = price
    const volume = basePrice * (0.5 + Math.random()) * 10
    candles.push({ time: now - i * 60, open, high, low, close, volume })
  }
  return candles
}

export function generateInitialAssets(): Record<string, Asset> {
  const assets: Record<string, Asset> = {}
  for (const config of ASSET_CONFIGS) {
    const change = (Math.random() - 0.4) * config.basePrice * 0.03
    assets[config.symbol] = {
      symbol: config.symbol,
      name: config.name,
      price: config.basePrice,
      change24h: change,
      changePercent24h: (change / config.basePrice) * 100,
      volume24h: config.basePrice * 1000 * (0.8 + Math.random() * 0.4),
      high24h: config.basePrice * (1 + Math.random() * 0.02),
      low24h: config.basePrice * (1 - Math.random() * 0.02),
    }
  }
  return assets
}
