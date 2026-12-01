# Part 3 · History and auto-refresh

Assigned to **Lorand Pervizaj**. Implements the scope in the team's Student 3 guide: seven completed daily closing prices and the dashboard's single refresh timer. The remaining dashboard sections are not implemented here.

## Files

| File | Purpose |
| --- | --- |
| `js/history-refresh.js` | Production history rendering, refresh coordination, and timer controls |
| `styles.css` | Only Part 3's scoped rules; other students add their own marked blocks |
| `practice/history-refresh.html` | Working preview and source markup for the history card and refresh controls |
| `practice/history-refresh-preview.js` | Temporary API/formatting adapters and preview controls; do not load in the final dashboard |

## Run and try it

Open `practice/history-refresh.html` with VS Code Live Server. Alternatively, serve the repository with a local static server and visit `/practice/history-refresh.html`.

BTC loads automatically from Binance. Use Load ETH to change the pair. Start auto-refresh at one minute, then change to two minutes and stop. Preview dark mode checks the section's Bootstrap theme compatibility; this toggle is not Riga's production theme feature. The preview timer refreshes history only and explicitly lists the other sections as not connected.

## Merge instructions

1. Riga copies the `.history-refresh-controls` column from the practice HTML into the controls `.row`, next to Granit's search. It already has `.col-12.col-lg-5`.
2. Copy the `<section id="history">` block into the detail column underneath Rinor's quote. The enclosing detail column uses `.col-12.col-lg-8`. Do not copy the practice-only controls, page shell, or source note into the final dashboard.
3. Keep Part 3's rules in the shared `styles.css`; they only target the history and refresh elements.
4. Load `js/history-refresh.js` once with `defer`, before Rinor's `js/market-data.js`, following the team's agreed script order. Do not load the preview script.
5. Rinor calls `initHistoryAndRefresh()` once during the shared startup. It is safe to call again, but one startup call is sufficient.
6. After a valid quote selection or refresh, Rinor calls `loadPriceHistory(symbol)` using a canonical pair such as `BTCUSDT`. His selected-market refresh should await it so the refresh cycle includes the history request.
7. Verify all four refresh callbacks are connected before declaring the entire dashboard integrated.

Required DOM IDs: `history`, `history-title`, `history-rows`, `history-status`, `refresh-minutes`, `auto-refresh`, and `refresh-status`. Keep the `.history-refresh-controls` class on the controls column.

## Function agreement

| Function | Owner / behavior |
| --- | --- |
| `initHistoryAndRefresh()` | Lorand: binds the button/select once; begins paused |
| `loadPriceHistory(symbol)` | Lorand: returns a Promise resolving to `true` after rendering, or `false` after a handled failure/superseded response |
| `refreshDashboard()` | Lorand: calls available teammate refresh functions once per cycle; skips overlapping cycles |
| `fetchMarketJson(path)` | Rinor: returns parsed JSON or throws a readable error |
| `formatPrice(number)` | Rinor: returns the displayed price text |
| `refreshSelectedMarket()` | Rinor: refreshes the current selection and calls its history update |
| `loadMarketOverview()` | Granit: refreshes popular pairs |
| `refreshWatchlist()` | Riga: refreshes saved pairs |
| `refreshComparison()` | Puhize: refreshes compared pairs |

The callback functions should return their asynchronous work so the timer can wait for completion. Throwing an error or returning `false` lets the refresh coordinator identify a failed section. Functions that handle errors internally should keep their own messages visible. The global timestamp says **refresh cycle finished**, not that every quote was successfully updated.

## Behavior to explain

- History requests `/klines?symbol=BTCUSDT&interval=1d&limit=8`. Candle fields `0`, `4`, and `6` are the open timestamp, close price, and close timestamp. See [Binance REST market-data documentation](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data).
- Instead of blindly removing the last entry, the code excludes every candle whose close timestamp has not passed. This keeps today's unfinished candle out while preserving a completed last entry if the provider omits the current candle. This check depends on the device clock being correct.
- Numeric strings are converted with `Number()`. Invalid rows are excluded; dates are deduplicated, sorted newest first, and limited to seven. If fewer days are available, the message states the actual count.
- Dates use `toISOString().slice(0, 10)` for UTC. Monetary values remain USDT. A request counter prevents old responses from replacing a more recent selection.
- A failed request for the same pair retains the last rows and labels them as last available history. A different pair clears the previous rows so assets are never mixed.
- Start creates one `setInterval`. Changing intervals clears the existing timer first; Stop and page exit also clear it. Only 1, 2, 5, and 10 minutes are accepted. An in-flight cycle is allowed to finish after Stop, but no new scheduled cycle begins.
- API text and error messages use `textContent`. The production file relies on Rinor's API helper for network policy; the practice adapter alone supplies timeout, HTTP, JSON, and connection-error handling for isolated testing.

## Verification · December 1, 2026

Actual Chromium browser checks against the local HTTP preview passed:

- Live BTC prices matched a separate API response for seven completed UTC days, newest first; ETH selection and repeated loads replaced rows without duplicates.
- Aborted network requests retained same-pair history with an explicit warning; failed new selections cleared the previous pair. Empty responses, malformed JSON, invalid pair format, and simulated HTTP 429 were handled.
- A deliberately delayed ETH response did not overwrite a later BTC selection.
- No page overflow at 360, 390, 768, 1024, or 1440 pixels. Desktop light/dark and mobile dark screenshots were visually inspected.
- With the browser clock advanced, the 1-, 2-, 5-, and 10-minute timers worked; changing intervals removed the old timer, and Stop prevented further calls.
- The real preview timer also made one actual Binance history request after advancing one minute. It disclosed the other sections as not connected. Partial responses excluded duplicate, malformed, and unfinished candles and reported the actual number of days. A missing shared helper produced a recoverable message.
- Temporary test callbacks verified that a cycle calls all four agreed functions exactly once, skips overlaps, and isolates missing or failing callbacks. These test callbacks are not application code.
- No unhandled application errors occurred. Intentional aborted requests and HTTP 429 produced expected browser network-error logs. Both JavaScript files passed `node --check`.

Production integration with the teammates' actual files, the full dashboard, other browser engines, and hosted deployment are **not yet tested**. Browser scripts/screenshots are local development evidence in ignored `output/playwright/`.

## Before handing off

Lorand reviewed and accepted this AI-assisted implementation. Source markers now use `BEGIN Lorand Pervizaj.` and `END Lorand Pervizaj.` throughout his section, including the practice page. Lorand remains responsible for explaining this code during the presentation.

Part 3 scope check:

- [x] History card and table with the agreed IDs, UTC dates, and USDT prices.
- [x] Seven completed daily closes, newest first, without duplicate rows.
- [x] Asset-switch handling, loading messages, empty-data and network-error states.
- [x] One auto-refresh timer with Start/Stop and 1-, 2-, 5-, and 10-minute intervals.
- [x] Interval replacement, overlap prevention, and all four agreed refresh callbacks.
- [x] Scoped CSS and responsive controls compatible with both themes.
- [x] Working standalone preview, live-data browser checks, and merge instructions.
- [x] Reviewed authorship markers; no other source-code comments.

The remaining step is the team merge: Riga places the markup into the shared page, Rinor connects his data helpers and startup, and the team verifies the refresh callbacks with its actual sections. Lorand's standalone deliverables are complete; the full dashboard's integration check remains open.

Bring the two markup blocks, your script, and your scoped CSS to Puhize by **Thursday, December 3**, as set out in the team guide. Practice explaining the candle fields, exclusion of unfinished days, UTC formatting, request counter, and timer lifecycle.
