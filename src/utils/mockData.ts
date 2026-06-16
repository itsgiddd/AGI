import type { Asset, Candle } from '../types/trading'

// Forex pairs (symbols match FX_PAIRS in services/oanda.ts). The base prices are
// only used to seed the simulated dev-preview when no live OANDA feed is active.
export const ASSET_CONFIGS = [
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', basePrice: 1.085 },
  { symbol: 'GBP/USD', name: 'British Pound / US Dollar', basePrice: 1.27 },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', basePrice: 157.5 },
  { symbol: 'AUD/USD', name: 'Australian Dollar / US Dollar', basePrice: 0.665 },
  { symbol: 'USD/CHF', name: 'US Dollar / Swiss Franc', basePrice: 0.895 },
  { symbol: 'USD/CAD', name: 'US Dollar / Canadian Dollar', basePrice: 1.37 },
  { symbol: 'NZD/USD', name: 'New Zealand Dollar / US Dollar', basePrice: 0.61 },
  { symbol: 'EUR/GBP', name: 'Euro / British Pound', basePrice: 0.854 },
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
