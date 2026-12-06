# Part 2 · Shared market data and selected quote

Owner: Rinor Berisha. Production logic is in `js/market-data.js`; navbar and quote markup remain in the shared `index.html`.

## Shared functions

| Function | Purpose |
| --- | --- |
| `fetchMarketJson(requestPath)` | Fetch a public Binance endpoint and parse JSON. |
| `fetchQuotes(symbols)` | Retrieve the requested 24-hour ticker records. |
| `formatPrice(value)` | Format prices with native thousands grouping and the existing decimal precision. |
| `formatPercent(value)` | Format signed percentage movement. |
| `formatPairLabel(symbol)` | Format a pair such as `BTCUSDT` as `BTC/USDT`; shared by all sections. |
| `selectMarket(symbol)` | Load the selected quote and history; ignore superseded selections. |
| `getSelectedQuote()` | Return the current quote or `null`. |
| `refreshSelectedMarket()` | Reload the selected pair. |

The page-ready handler initializes all five integrated features. Feature scripts load before `market-data.js`; `interface.js` follows it. The shared formatting functions are called after all deferred scripts have loaded.

## Errors and checks

HTTP failures report their status. Browser-level request failures explain the possible symbol, connection, or regional-access problem. No extra `/ping` request is used to infer the cause.

Open the root dashboard with a local static server. Check BTC/ETH search, quote refresh, signed movement, empty/invalid searches, and a failed network request. The standalone practice page and stubs have been retired.
