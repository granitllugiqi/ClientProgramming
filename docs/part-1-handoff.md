# Part 1 · Search and popular pairs

Assigned to **Granit Llugiqi**. Covers the Student 1 guide: the symbol search form and the popular Binance pairs table. It also adds a Gainers/Losers filter and top gainer/loser boxes for the six pairs.

## Files

| File | Purpose |
| --- | --- |
| `js/market-overview.js` | Production code: search, input check, popular pairs table, filter, top movers |
| `styles.css` | Part 1's marked block only (pair buttons, number columns, taller search on phones) |
| `images/coins/*.svg` | Six coin icons (BTC, ETH, SOL, BNB, XRP, DOGE) from the cryptocurrency-icons project, CC0 1.0, stored locally |
| `practice/market-overview.html` | Working preview and the source markup for the search form and `#overview` section |
| `practice/market-overview-preview.js` | Temporary stand-ins for Rinor's `fetchQuotes`, `selectMarket`, `formatPrice`, `formatPercent` and startup. **Do not load in the final dashboard.** |

## Run and try it

Open `practice/market-overview.html` with VS Code Live Server, or serve the repository and visit `/practice/market-overview.html`. The six pairs load live from Binance. Clicking a pair or searching shows which pair `selectMarket()` would open.

## Merge instructions

1. Riga copies the `<form id="search-form">` column into the controls `.row`, beside Lorand's `.history-refresh-controls`. It already has `.col-12.col-lg-7`.
2. Copy the whole `<section id="overview">` block below the controls row.
3. Do not copy the practice-only box (`#practice-log`), the page shell or the preview script.
4. Load `js/market-overview.js` once with `defer`, first in the team's script order.
5. Rinor's startup calls `initOverview()` once, then `loadMarketOverview()`.
6. Lorand's refresh timer calls `loadMarketOverview()`. It can be called again at any time: it clears the table first and keeps the chosen filter.

Required DOM IDs: `search-form`, `symbol-input`, `search-button`, `search-feedback`, `overview`, `overview-filter`, `top-gainer`, `top-loser`, `overview-status`, `overview-rows`.

## Function agreement

| Function | Owner / behavior |
| --- | --- |
| `initOverview()` | Granit: binds the search form `submit` and the filter `change` |
| `loadMarketOverview()` | Granit: fetches the six pairs, draws the table and top movers, handles its own errors |
| `fetchQuotes(symbols)` | Rinor: must return the Binance ticker **array** (or throw on failure) |
| `selectMarket(symbol)` | Rinor: opens a pair such as `ETHUSDT` |
| `formatPrice(value)` | Rinor: should round large volumes |
| `formatPercent(value)` | Rinor: must include the `+` / `−` sign and `%`; Part 1 adds the ↑ / ↓ arrow in front |

## Tested · December 1, 2026

- `btc`, ` BTC `, `ETHUSDT`, `ETH/USDT`, `1INCH` normalize correctly; empty, `!`, `USDT`, `BTC/EUR` show the input error.
- Enter and the Search button both call `selectMarket` once; pair buttons work by click and by Tab + Enter.
- Gainers/Losers filter without a new request; a filter with no matches shows **No pairs match this filter.**; the filter is kept after a refresh; no duplicate rows after repeated loads or filter changes.
- Top gainer/loser correct with live data and the guide's sample data; shows **No gainers/losers in this list** when there are none.
- Failed request keeps old rows and shows **Could not update the popular pairs. Try again later.**; empty response shows **No market data returned.**
- Phone width (375px) and dark mode checked; no console errors.

Not yet tested: the merged dashboard with Rinor's real functions and Lorand's real timer.

Only lab techniques are used (Lab 01 DOM, Lab 02 form events, Lab 05b fetch with async/await, Lab 05c select `change`, Lab 07–09 Bootstrap), so the code can be explained line by line.
