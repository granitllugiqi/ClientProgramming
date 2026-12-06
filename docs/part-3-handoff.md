# Part 3 · History and automatic refresh

Owner: Lorand Pervizaj. Production logic is in `js/history-refresh.js`; refresh controls and history markup are marked in `index.html`, with corresponding styles in `styles.css`.

## Responsibilities

- Retrieve eight daily candles and show up to seven completed UTC days, newest first.
- Exclude unfinished, malformed, or duplicate days.
- Ignore superseded history responses and retain same-pair history on a failed update.
- Use one `setInterval` timer with Start/Stop and 1-, 2-, 5-, or 10-minute intervals.
- Wait for all four dashboard refresh functions and prevent overlapping cycles.

## Integration

`selectMarket` calls `loadPriceHistory(symbol)`. Startup calls `initHistoryAndRefresh`. Each refresh cycle calls `refreshSelectedMarket`, `loadMarketOverview`, `refreshWatchlist`, and `refreshComparison`; a failed section is reported without cancelling the others.

The dashboard now requires all five feature scripts. Old checks and messages for unmerged teammates have been removed, together with the standalone history preview. Timer replacement, Stop, error feedback, and stale-response protection remain.

## Manual check

Open the root dashboard with a local static server. Switch BTC/ETH and inspect history. Start refresh at one minute, change the interval, and stop it. Check a failed request, phone layout, and both themes. Everyone must be able to explain their marked contribution.
