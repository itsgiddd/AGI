import { useState } from 'react'
import { CheckCircle2, AlertCircle, Loader2, KeyRound, ExternalLink } from 'lucide-react'
import { useConfigStore } from '../store/configStore'
import { useMarketStore } from '../store/marketStore'

export default function Settings() {
  const {
    env,
    token,
    accountId,
    status,
    error,
    account,
    isDesktop,
    setEnv,
    setToken,
    setAccountId,
    saveAndTest,
  } = useConfigStore()
  const restart = useMarketStore((s) => s.restart)
  const dataStatus = useMarketStore((s) => s.dataStatus)
  const [showToken, setShowToken] = useState(false)

  const onSave = async () => {
    const ok = await saveAndTest()
    // Re-evaluate the live feed regardless; restart picks live when creds work.
    restart()
    return ok
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-white text-xl font-bold">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">
          Connect your OANDA account to stream live forex prices and charts.
        </p>
      </div>

      {!isDesktop && (
        <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-amber-300 text-xs">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            You're viewing the browser preview, which runs in <b>simulation mode</b>.
            Live OANDA data is only available in the desktop app (browsers block
            cross-origin OANDA requests). Build the Mac app to go live.
          </span>
        </div>
      )}

      <div className="bg-[#0F1629] rounded-xl border border-[#1E2D4A] p-5 space-y-4">
        {/* Environment */}
        <div>
          <label className="block text-slate-300 text-xs font-medium mb-2">Environment</label>
          <div className="flex gap-2">
            {(['practice', 'live'] as const).map((e) => (
              <button
                key={e}
                onClick={() => setEnv(e)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${
                  env === e
                    ? 'bg-[#3B82F6]/20 text-[#3B82F6] border-[#3B82F6]/40'
                    : 'bg-[#0A0E1A] text-slate-400 border-[#1E2D4A] hover:text-white'
                }`}
              >
                {e === 'practice' ? 'Practice (demo)' : 'Live (real money)'}
              </button>
            ))}
          </div>
          {env === 'live' && (
            <p className="text-amber-400/80 text-xs mt-2">
              Live uses your real-money account. This app is read-only (no orders),
              but double-check you intend to use real account data.
            </p>
          )}
        </div>

        {/* Account ID */}
        <div>
          <label className="block text-slate-300 text-xs font-medium mb-2">Account ID</label>
          <input
            type="text"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            placeholder="101-001-1234567-001"
            spellCheck={false}
            className="w-full bg-[#0A0E1A] border border-[#1E2D4A] rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-[#3B82F6]"
          />
        </div>

        {/* API Token */}
        <div>
          <label className="block text-slate-300 text-xs font-medium mb-2">API Token</label>
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Your OANDA v20 personal access token"
              spellCheck={false}
              className="w-full bg-[#0A0E1A] border border-[#1E2D4A] rounded-lg px-3 py-2 pr-16 text-white text-sm font-mono focus:outline-none focus:border-[#3B82F6]"
            />
            <button
              onClick={() => setShowToken((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              {showToken ? 'Hide' : 'Show'}
            </button>
          </div>
          <a
            href="https://www.oanda.com/account/tpa/personal_token"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#3B82F6] text-xs mt-2 hover:underline"
          >
            <ExternalLink className="w-3 h-3" />
            Generate a token in your OANDA account
          </a>
        </div>

        {/* Save / test */}
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={onSave}
            disabled={status === 'testing'}
            className="inline-flex items-center gap-2 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            {status === 'testing' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            Save & Connect
          </button>

          {status === 'connected' && (
            <span className="inline-flex items-center gap-1.5 text-[#10B981] text-sm">
              <CheckCircle2 className="w-4 h-4" /> Connected
            </span>
          )}
          {status === 'error' && (
            <span className="inline-flex items-center gap-1.5 text-[#EF4444] text-sm">
              <AlertCircle className="w-4 h-4" /> Failed
            </span>
          )}
          {dataStatus === 'sim' && status !== 'connected' && (
            <span className="text-slate-500 text-xs">Currently: simulation mode</span>
          )}
        </div>

        {error && (
          <div className="bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-lg p-3 text-[#EF4444] text-xs font-mono break-words">
            {error}
          </div>
        )}

        {account && status === 'connected' && (
          <div className="bg-[#0A0E1A] border border-[#1E2D4A] rounded-lg p-3 text-xs text-slate-300 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Account</span>
              <span className="font-mono">{account.alias || account.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Balance</span>
              <span className="font-mono">
                {account.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}{' '}
                {account.currency}
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="text-slate-600 text-xs">
        Credentials are stored locally on this device only and are sent solely to
        OANDA's API. This app is read-only — it does not place orders.
      </p>
    </div>
  )
}
