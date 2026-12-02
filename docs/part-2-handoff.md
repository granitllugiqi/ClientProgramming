# Part 2 · Navbar, Binance requests, and selected quote

Assigned to **Rinor Berisha**. Covers the Student 2 guide: the navbar, the shared Binance helpers every section uses, the selected-coin quote card, and the app's startup.

## Files

| File | Purpose |
| --- | --- |
| `js/market-data.js` | Production code: `fetchMarketJson`, `fetchQuotes`, `formatPrice`, `formatPercent`, quote card, `selectMarket`, `refreshSelectedMarket`, startup. **Loads last.** |
| `styles.css` | Part 2's marked block only (navbar brand, large quote price, high/low width) |
| `practice/market-data.html` | Working preview and the source markup for the navbar and `#quote` card |
| `practice/market-data-preview.js` | Practice-only stand-ins for the teammates' functions the startup calls. **Do not load in the final dashboard.** |

## Run and try it

Open `practice/market-data.html` with VS Code Live Server. BTC loads on startup. Use the BTC, ETH, DOGE and **Unknown pair ABCXYZ** buttons, the **Refresh quote** button, and the navbar at phone width.

## Merge instructions

1. Riga puts the `<nav>` block at the top of `<body>`, before `<main>`.
2. Riga adds `#theme-button` inside `#main-nav`, after the `<ul class="navbar-nav">`.
3. Copy the `<section id="quote">` block into the detail column (`.col-12.col-lg-8`), above Lorand's `#history`.
4. Riga's `#save-symbol` and Puhize's `#compare-symbol` go inside the empty `<div class="d-flex flex-wrap gap-2 mt-3 quote-actions">` at the bottom of the quote card, in that order, each in its own author markers.
5. Do not copy the practice controls, `#practice-log`, the placeholder watchlist/comparison cards, or the preview script.
6. Load `js/market-data.js` **last** with `defer`. Its `DOMContentLoaded` listener calls `initOverview()` and `initHistoryAndRefresh()`, then the watchlist/theme and comparison initializers when available, followed by `loadMarketOverview()` and `selectMarket('BTCUSDT')`. The root dashboard currently integrates Parts 1–3 without practice stubs; see [dashboard integration](dashboard-integration.md).

Required DOM IDs: `main-nav`, `quote`, `quote-symbol`, `quote-price`, `quote-change`, `quote-high`, `quote-low`, `quote-time`, `quote-status`, `quote-refresh`.

## Functions for the other students

| Function | Behavior |
| --- | --- |
| `fetchMarketJson(path)` | Fetches `https://data-api.binance.vision/api/v3` + `path` and returns the parsed JSON, or throws an `Error` with a readable message |
| `fetchQuotes(symbols)` | Returns an array of 24-hour tickers (`[]` for an empty list or no data); throws on failure |
| `selectMarket(symbol)` | Loads and shows one pair, then calls `updateWatchlistButton()`, `updateCompareButton()` and `await loadPriceHistory(symbol)`. Returns `true` or `false` |
| `getSelectedQuote()` | The current quote object, or `null` before the first success |
| `refreshSelectedMarket()` | Reloads the current pair (used by Refresh quote and Lorand's timer). Returns `true` or `false` |
| `formatPrice(value)` | `60,049.61` · `0.05827` (up to 8 decimals below 1) · `—` when missing |
| `formatPercent(value)` | `+1.20%` · `−0.80%` · `0.00%` · `—` when missing |

Riga (`updateWatchlistButton`, `initWatchlistAndTheme`) and Puhize (`updateCompareButton`, `initComparison`) provide those four names when merging their parts. The current dashboard safely skips them until then. `selectMarket()` now ignores superseded responses and propagates a handled history failure as `false` for the refresh coordinator.

## Why invalid symbols are detected with `/ping`

The guide says to check for status 400. In a real browser this never works: Binance's 400 "Invalid symbol" response has **no CORS header**, so the browser blocks it and `fetch()` fails exactly like a lost connection. So `fetchMarketJson` makes one small request to `/ping` when a request fails. If Binance answers the ping, Binance is reachable, so the pair is the problem: **Binance does not list this pair. Check the symbol.** If the ping fails too, it is the connection: **Could not reach Binance. Check your connection and try again.** While demoing an invalid symbol, the browser console shows red CORS lines. Those come from the browser, not from the app.

## Tested · December 2, 2026

- One-pair and two-pair requests both return arrays; an empty list returns `[]` without a request.
- BTC → ETH → DOGE change every card field; DOGE shows enough decimals (`0.05925`); change shows **↓ −26.98 USDT (−1.58%)** style with the right colour and arrow; zero shows grey `0.00 USDT (0.00%)`.
- Refresh quote updates the card and time.
- Unknown pair `ABCXYZUSDT`, offline mode, an empty response and an HTTP 503 each show their own message; the previous quote stays visible.
- Navbar collapses at phone width (375px) and the toggler opens Overview, Watchlist and Comparison.
- **Combined with Part 1 and Part 3 (real files):** startup opens BTC in the quote card and history; clicking a pair and searching update quote and history; Lorand's refresh updates all three parts.

Only lab techniques are used: `fetch` with `async`/`await`, `try`/`catch`, `response.ok`/`response.status`, `throw new Error` (Lab 05b, Lab 05c ex. 2), `JSON.stringify` + `encodeURIComponent` (Lab 05b/05c), `textContent`/`className` (Lab 01), `isNaN`, `toFixed`, `new Date().toLocaleString()` (Lab 05a/05b), `DOMContentLoaded` (Lab 04), and the Bootstrap navbar from Lab 08 ex. 15.
