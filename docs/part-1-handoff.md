# Part 1 · Search and market overview

Owner: Granit Llugiqi. The integrated dashboard is `index.html`; feature logic is in `js/market-overview.js`, with marked HTML and CSS blocks.

## Responsibilities

- Normalize search input and handle form submission by button or Enter.
- Load six popular pairs, render their prices, and filter gainers or losers.
- Display coin icons and top movers; select a pair through `selectMarket(symbol)`.
- Show loading, empty-result, and request-failure messages.

## Shared functions

Use `fetchQuotes`, `formatPrice`, `formatPercent`, and `formatPairLabel` from `market-data.js`. Startup calls `initOverview` and `loadMarketOverview`; the shared timer calls `loadMarketOverview` again.

## Manual check

Open the root dashboard with a local static server. Search `btc`, `ETHUSDT`, and `ETH/USDT`; try an empty or invalid symbol. Use the filter and pair buttons, then check the overview on mobile and in dark mode.

The standalone practice page and its temporary adapters have been retired.
