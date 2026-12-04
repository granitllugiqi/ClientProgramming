# Dashboard integration · All five parts

**December 4 update:** watchlist/theme and comparison/footer are now merged. The dashboard loads all five feature scripts; the single timer refreshes the selected quote/history, overview, watchlist, and comparison. See [UI review](ui-review.md) for the final grid and current checks. The notes below record the original Parts 1–3 integration and handoff contract.

The root `index.html` runs the real `market-overview.js`, `history-refresh.js`, and `market-data.js` scripts on one page. It loads no practice adapters or empty stand-in functions. GitHub Pages deploys this file directly instead of generating a preview selector.

Search and popular-pair buttons call the shared `selectMarket()`. The quote and seven-day history follow the same selected pair. The shared timer refreshes the selected quote/history and popular pairs; missing watchlist/comparison callbacks are reported until their owners add them. A selection request counter discards outdated quote responses after rapid switching.

## Adding Parts 4 and 5

- **Riga:** add the watchlist markup and shared page refinements, theme controls, `js/watchlist-theme.js`, and navigation link. Restore the two-column detail grid when placing the watchlist beside quote/history.
- **Puhize:** add comparison markup, group footer, `js/market-comparison.js`, and its navigation link.
- Place Save and Compare buttons in a `.quote-actions` row inside `#quote`, as described in the Part 2 guide.
- Load the new feature scripts with `defer` before `js/market-data.js`. Startup already calls `initWatchlistAndTheme()` and `initComparison()` when those functions exist. Asset selection likewise calls `updateWatchlistButton()` and `updateCompareButton()` when available.
- Return each feature's asynchronous refresh work so the timer waits for it. Repeat integration tests after merging.

## Verification · December 2, 2026

Passed actual local Chromium checks:

- Initial live six-pair overview, BTC quote, and seven completed history rows.
- Lowercase Enter search and popular-pair selection updated quote and history together.
- Gainers filter and empty input validation.
- Manual quote refresh and actual one-minute auto-refresh of selected quote/history and overview, using the browser clock. Stop prevented further requests.
- Delayed older quote response did not overwrite the latest selected asset.
- Simulated connection failure kept the previous price and showed a readable error.
- Mobile navbar expanded correctly. No page overflow at 360, 390, 768, 1024, or 1440px. Desktop/mobile screenshots were visually reviewed.
- No unhandled application errors. Deliberately aborted requests generated expected network-error logs.

Parts 4 and 5 are still required before the full assignment is complete. The standalone practice pages remain for development; they are not the site's entry point.
