import { invoke } from '@tauri-apps/api/tauri'
import type { Timeframe } from '../types/trading'

// ---------------------------------------------------------------------------
// Environment detection
// ---------------------------------------------------------------------------

/** True when running inside the Tauri desktop shell (vs. a plain browser). */
export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_IPC__' in window
}

// ---------------------------------------------------------------------------
// Forex universe
// ---------------------------------------------------------------------------

export interface FxPair {
  symbol: string // display, e.g. "EUR/USD"
  name: string
  instrument: string // OANDA code, e.g. "EUR_USD"
}

export const FX_PAIRS: FxPair[] = [
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', instrument: 'EUR_USD' },
  { symbol: 'GBP/USD', name: 'British Pound / US Dollar', instrument: 'GBP_USD' },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', instrument: 'USD_JPY' },
  { symbol: 'AUD/USD', name: 'Australian Dollar / US Dollar', instrument: 'AUD_USD' },
  { symbol: 'USD/CHF', name: 'US Dollar / Swiss Franc', instrument: 'USD_CHF' },
  { symbol: 'USD/CAD', name: 'US Dollar / Canadian Dollar', instrument: 'USD_CAD' },
  { symbol: 'NZD/USD', name: 'New Zealand Dollar / US Dollar', instrument: 'NZD_USD' },
  { symbol: 'EUR/GBP', name: 'Euro / British Pound', instrument: 'EUR_GBP' },
]

export const toInstrument = (symbol: string) => symbol.replace('/', '_')
export const toSymbol = (instrument: string) => instrument.replace('_', '/')

/** Map our UI timeframes onto OANDA granularity codes. */
export const GRANULARITY: Record<Timeframe, string> = {
  '1m': 'M1',
  '5m': 'M5',
  '15m': 'M15',
  '1h': 'H1',
  '4h': 'H4',
  '1d': 'D',
}

/** Bucket size in seconds for each timeframe (used to roll live candles). */
export const TF_SECONDS: Record<Timeframe, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
}

/** Forex prices: JPY pairs quote to 3 decimals, everything else to 5. */
export function formatFx(symbol: string, price: number): string {
  if (!Number.isFinite(price)) return '—'
  const digits = symbol.includes('JPY') ? 3 : 5
  return price.toFixed(digits)
}

// ---------------------------------------------------------------------------
// Config persistence (Tauri config dir, or localStorage in the browser)
// ---------------------------------------------------------------------------

export interface PersistedConfig {
  env: 'practice' | 'live'
  token: string
  account_id: string
}

const LS_KEY = 'oanda_config'

export async function loadConfig(): Promise<PersistedConfig> {
  if (isTauri()) {
    return invoke<PersistedConfig>('load_config')
  }
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw) as PersistedConfig
  } catch {
    /* ignore */
  }
  return { env: 'practice', token: '', account_id: '' }
}

export async function saveConfig(cfg: PersistedConfig): Promise<void> {
  if (isTauri()) {
    await invoke('save_config', { config: cfg })
    return
  }
  localStorage.setItem(LS_KEY, JSON.stringify(cfg))
}

// ---------------------------------------------------------------------------
// OANDA REST (delegated to the Rust backend)
// ---------------------------------------------------------------------------

export interface AccountInfo {
  id: string
  alias: string
  currency: string
  balance: number
}

export interface PriceTick {
  instrument: string
  bid: number
  ask: number
  mid: number
  time: number
}

export interface OhlcCandle {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export async function testConnection(cfg: PersistedConfig): Promise<AccountInfo> {
  if (!isTauri()) {
    throw new Error(
      'Live OANDA connections require the desktop app (browsers block cross-origin OANDA calls).'
    )
  }
  return invoke<AccountInfo>('oanda_test_connection', {
    env: cfg.env,
    token: cfg.token,
    accountId: cfg.account_id,
  })
}

export async function fetchPricing(
  cfg: PersistedConfig,
  instruments: string[]
): Promise<PriceTick[]> {
  return invoke<PriceTick[]>('oanda_pricing', {
    env: cfg.env,
    token: cfg.token,
    accountId: cfg.account_id,
    instruments,
  })
}

export async function fetchCandles(
  cfg: PersistedConfig,
  instrument: string,
  granularity: string,
  count: number
): Promise<OhlcCandle[]> {
  return invoke<OhlcCandle[]>('oanda_candles', {
    env: cfg.env,
    token: cfg.token,
    instrument,
    granularity,
    count,
  })
}
