# TradeX — Live OANDA Forex Desktop App

A native macOS desktop app for streaming **live OANDA forex prices and
candlestick charts**. Built with React + TypeScript (UI) wrapped in
[Tauri](https://tauri.app) (a small, fast native shell), with all OANDA v20 REST
calls made from the Rust backend so your API token never lives in the webview and
there are no browser CORS issues.

> **Scope:** read-only market data (live prices + charts). The app does **not**
> place orders. Defaults to OANDA's **practice (demo)** environment.

## Features

- Live forex pricing for 8 major pairs (EUR/USD, GBP/USD, USD/JPY, AUD/USD,
  USD/CHF, USD/CAD, NZD/USD, EUR/GBP) via OANDA's `pricing` endpoint.
- Real candlestick charts (M1 → D) from OANDA's `candles` endpoint, with the
  current candle rolling live as prices tick.
- Dashboard (market overview + watchlist), Trading view (chart + symbol list),
  Portfolio (illustrative), and a Settings page to connect your account.
- Practice or live environment toggle; credentials stored locally only.
- Connection status indicator (LIVE / SIMULATED / OFFLINE) in the header.

When run in a plain browser (`npm run dev`) the app has no access to OANDA
(browsers block the cross-origin calls), so it falls back to a clearly-labelled
**simulation** mode. Live data requires the desktop build.

## Prerequisites (on your Mac)

1. **Node.js** 18+ and npm.
2. **Rust** toolchain — install via [rustup](https://rustup.rs):
   ```sh
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```
3. **Xcode Command Line Tools** (for the macOS build/codesign toolchain):
   ```sh
   xcode-select --install
   ```

## Get OANDA credentials

1. Open a free OANDA **fxTrade Practice** account: https://www.oanda.com/
2. Generate a personal access token:
   https://www.oanda.com/account/tpa/personal_token
3. Note your **Account ID** (looks like `101-001-1234567-001`) from the OANDA
   account dashboard.

You'll enter these in the app's **Settings** page (Practice environment selected).

## Run in development

```sh
npm install
npm run app:dev      # launches the Tauri desktop app with hot-reload
```

The first run compiles the Rust backend and may take a few minutes.

## Build the Mac app

```sh
npm install
npm run app:build
```

The signed/unsigned app bundle and DMG are written to:

```
src-tauri/target/release/bundle/macos/TradeX.app
src-tauri/target/release/bundle/dmg/TradeX_0.1.0_*.dmg
```

> **Code signing / notarization:** the above produces an unsigned build, which
> macOS Gatekeeper will warn about on first launch (right-click → Open to bypass,
> or `xattr -dr com.apple.quarantine TradeX.app`). To distribute it, configure an
> Apple Developer ID in `src-tauri/tauri.conf.json` under `tauri.bundle.macOS` and
> set the signing identity — see the Tauri macOS code-signing docs.

## How it works

```
React UI ──invoke()──► Tauri (Rust) ──HTTPS──► OANDA v20 REST API
  (zustand stores)        (reqwest)             (practice or live)
```

- `src-tauri/src/main.rs` — Rust commands: `oanda_test_connection`,
  `oanda_pricing`, `oanda_candles`, plus `save_config`/`load_config`.
- `src/services/oanda.ts` — typed bridge to those commands (+ web fallback).
- `src/store/marketStore.ts` — live polling loop and simulation fallback.
- `src/store/configStore.ts` — credential state + connection test.
- `src/pages/Settings.tsx` — connect your OANDA account.

## Regenerating icons

Icons are generated from `app-icon.png`:

```sh
npm run tauri icon app-icon.png
```

## Notes / limitations

- The order book and "recent trades" on the Trading page are **illustrative** —
  OANDA's REST API does not expose level-2 depth or a public trade tape for FX,
  so these are synthesized around the live mid price for visual context.
- Pricing is polled once per second (near-real-time). A streaming feed could be
  added later via OANDA's `pricing/stream` endpoint.
