// Prevents an extra console window on Windows in release. DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! TradeX desktop backend.
//!
//! All OANDA v20 REST calls are made from here (the Rust side) so the API
//! token never lives in the webview and we avoid browser CORS restrictions.
//! Scope is read-only: pricing snapshots, candles, and a connection check.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};

// ---------------------------------------------------------------------------
// Config (persisted to the OS app-config directory)
// ---------------------------------------------------------------------------

#[derive(Serialize, Deserialize, Clone, Default)]
struct AppConfig {
    /// "practice" or "live"
    #[serde(default = "default_env")]
    env: String,
    #[serde(default)]
    token: String,
    #[serde(default)]
    account_id: String,
}

fn default_env() -> String {
    "practice".to_string()
}

fn config_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path_resolver()
        .app_config_dir()
        .ok_or_else(|| "could not resolve app config directory".to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("config.json"))
}

#[tauri::command]
fn load_config(app: tauri::AppHandle) -> Result<AppConfig, String> {
    let path = config_path(&app)?;
    if !path.exists() {
        return Ok(AppConfig::default());
    }
    let raw = std::fs::read_to_string(&path).map_err(|e| e.to_string())?;
    serde_json::from_str(&raw).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_config(app: tauri::AppHandle, config: AppConfig) -> Result<(), String> {
    let path = config_path(&app)?;
    let raw = serde_json::to_string_pretty(&config).map_err(|e| e.to_string())?;
    std::fs::write(&path, raw).map_err(|e| e.to_string())
}

// ---------------------------------------------------------------------------
// OANDA REST
// ---------------------------------------------------------------------------

fn base_url(env: &str) -> &'static str {
    match env {
        "live" => "https://api-fxtrade.oanda.com",
        _ => "https://api-fxpractice.oanda.com",
    }
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(15))
        .build()
        .map_err(|e| e.to_string())
}

async fn get_json(url: &str, token: &str) -> Result<serde_json::Value, String> {
    let resp = client()?
        .get(url)
        .bearer_auth(token)
        // Return all timestamps as unix seconds (e.g. "1718563200.000000000").
        .header("Accept-Datetime-Format", "UNIX")
        .send()
        .await
        .map_err(|e| format!("network error: {e}"))?;

    let status = resp.status();
    let body = resp.text().await.map_err(|e| e.to_string())?;
    if !status.is_success() {
        return Err(format!("OANDA {status}: {body}"));
    }
    serde_json::from_str(&body).map_err(|e| format!("invalid JSON: {e}"))
}

fn parse_f64(v: &serde_json::Value) -> f64 {
    match v {
        serde_json::Value::String(s) => s.parse::<f64>().unwrap_or(0.0),
        serde_json::Value::Number(n) => n.as_f64().unwrap_or(0.0),
        _ => 0.0,
    }
}

/// Unix-format timestamps come back as a string of fractional seconds.
fn parse_unix_secs(v: &serde_json::Value) -> i64 {
    match v {
        serde_json::Value::String(s) => s.parse::<f64>().unwrap_or(0.0) as i64,
        serde_json::Value::Number(n) => n.as_f64().unwrap_or(0.0) as i64,
        _ => 0,
    }
}

#[derive(Serialize)]
struct AccountInfo {
    id: String,
    alias: String,
    currency: String,
    balance: f64,
}

/// Validate credentials by fetching the account summary.
#[tauri::command]
async fn oanda_test_connection(
    env: String,
    token: String,
    account_id: String,
) -> Result<AccountInfo, String> {
    if token.trim().is_empty() || account_id.trim().is_empty() {
        return Err("API token and account ID are required".to_string());
    }
    let url = format!("{}/v3/accounts/{}/summary", base_url(&env), account_id);
    let json = get_json(&url, &token).await?;
    let acct = json
        .get("account")
        .ok_or_else(|| "unexpected response (no account)".to_string())?;
    Ok(AccountInfo {
        id: acct
            .get("id")
            .and_then(|v| v.as_str())
            .unwrap_or(&account_id)
            .to_string(),
        alias: acct
            .get("alias")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string(),
        currency: acct
            .get("currency")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string(),
        balance: acct.get("balance").map(parse_f64).unwrap_or(0.0),
    })
}

#[derive(Serialize)]
struct PriceTick {
    instrument: String,
    bid: f64,
    ask: f64,
    mid: f64,
    time: i64,
}

/// Snapshot pricing for a set of instruments, e.g. ["EUR_USD", "GBP_USD"].
#[tauri::command]
async fn oanda_pricing(
    env: String,
    token: String,
    account_id: String,
    instruments: Vec<String>,
) -> Result<Vec<PriceTick>, String> {
    if instruments.is_empty() {
        return Ok(vec![]);
    }
    let url = format!(
        "{}/v3/accounts/{}/pricing?instruments={}",
        base_url(&env),
        account_id,
        instruments.join(",")
    );
    let json = get_json(&url, &token).await?;
    let prices = json
        .get("prices")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "unexpected response (no prices)".to_string())?;

    let mut out = Vec::with_capacity(prices.len());
    for p in prices {
        let instrument = p
            .get("instrument")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let bid = p
            .get("bids")
            .and_then(|v| v.as_array())
            .and_then(|a| a.first())
            .and_then(|l| l.get("price"))
            .map(parse_f64)
            .unwrap_or(0.0);
        let ask = p
            .get("asks")
            .and_then(|v| v.as_array())
            .and_then(|a| a.first())
            .and_then(|l| l.get("price"))
            .map(parse_f64)
            .unwrap_or(0.0);
        let time = p.get("time").map(parse_unix_secs).unwrap_or(0);
        let mid = if bid > 0.0 && ask > 0.0 {
            (bid + ask) / 2.0
        } else {
            bid.max(ask)
        };
        out.push(PriceTick {
            instrument,
            bid,
            ask,
            mid,
            time,
        });
    }
    Ok(out)
}

#[derive(Serialize)]
struct OhlcCandle {
    time: i64,
    open: f64,
    high: f64,
    low: f64,
    close: f64,
    volume: f64,
}

/// Historical candles for one instrument.
/// `granularity` is an OANDA code: M1, M5, M15, H1, H4, D, ...
#[tauri::command]
async fn oanda_candles(
    env: String,
    token: String,
    instrument: String,
    granularity: String,
    count: u32,
) -> Result<Vec<OhlcCandle>, String> {
    let count = count.clamp(1, 5000);
    let url = format!(
        "{}/v3/instruments/{}/candles?granularity={}&count={}&price=M",
        base_url(&env),
        instrument,
        granularity,
        count
    );
    let json = get_json(&url, &token).await?;
    let candles = json
        .get("candles")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "unexpected response (no candles)".to_string())?;

    let mut out = Vec::with_capacity(candles.len());
    for c in candles {
        let mid = match c.get("mid") {
            Some(m) => m,
            None => continue,
        };
        out.push(OhlcCandle {
            time: c.get("time").map(parse_unix_secs).unwrap_or(0),
            open: mid.get("o").map(parse_f64).unwrap_or(0.0),
            high: mid.get("h").map(parse_f64).unwrap_or(0.0),
            low: mid.get("l").map(parse_f64).unwrap_or(0.0),
            close: mid.get("c").map(parse_f64).unwrap_or(0.0),
            volume: c.get("volume").map(parse_f64).unwrap_or(0.0),
        });
    }
    Ok(out)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            load_config,
            save_config,
            oanda_test_connection,
            oanda_pricing,
            oanda_candles,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
