import { create } from 'zustand'
import {
  isTauri,
  loadConfig,
  saveConfig,
  testConnection,
  type AccountInfo,
  type PersistedConfig,
} from '../services/oanda'

type Status = 'idle' | 'testing' | 'connected' | 'error'

interface ConfigState {
  env: 'practice' | 'live'
  token: string
  accountId: string
  loaded: boolean
  status: Status
  error?: string
  account?: AccountInfo

  isDesktop: boolean
  hasCreds: () => boolean
  toConfig: () => PersistedConfig

  load: () => Promise<void>
  setEnv: (env: 'practice' | 'live') => void
  setToken: (token: string) => void
  setAccountId: (accountId: string) => void
  /** Persist credentials and validate them against OANDA. Returns success. */
  saveAndTest: () => Promise<boolean>
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  env: 'practice',
  token: '',
  accountId: '',
  loaded: false,
  status: 'idle',
  isDesktop: isTauri(),

  hasCreds: () => {
    const { token, accountId } = get()
    return token.trim().length > 0 && accountId.trim().length > 0
  },

  toConfig: () => {
    const { env, token, accountId } = get()
    return { env, token: token.trim(), account_id: accountId.trim() }
  },

  load: async () => {
    const cfg = await loadConfig()
    set({
      env: cfg.env ?? 'practice',
      token: cfg.token ?? '',
      accountId: cfg.account_id ?? '',
      loaded: true,
    })
  },

  setEnv: (env) => set({ env, status: 'idle', error: undefined }),
  setToken: (token) => set({ token, status: 'idle', error: undefined }),
  setAccountId: (accountId) => set({ accountId, status: 'idle', error: undefined }),

  saveAndTest: async () => {
    const cfg = get().toConfig()
    await saveConfig(cfg)
    set({ status: 'testing', error: undefined, account: undefined })
    try {
      const account = await testConnection(cfg)
      set({ status: 'connected', account })
      return true
    } catch (e) {
      set({ status: 'error', error: e instanceof Error ? e.message : String(e) })
      return false
    }
  },
}))
