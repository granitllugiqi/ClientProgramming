# Dashboard integration

All five parts run in the root `index.html`. There is no separate preview application or temporary adapter. Serve the repository with a local static server to run the dashboard.

## Script order

1. `theme-init.js` restores the saved theme before rendering.
2. Bootstrap, `market-overview.js`, `history-refresh.js`, `watchlist-theme.js`, and `market-comparison.js` load with `defer`.
3. `market-data.js` provides shared requests, price/percentage/pair formatting, selected-asset coordination, and startup.
4. `interface.js` manages navigation highlighting and closes the mobile menu.

Feature function definitions can load before their shared helpers because startup runs after the deferred scripts have loaded. Keep this order when editing script tags.

## Data flow

Search and pair buttons call `selectMarket`. The selected quote and history follow that pair. Watchlist and comparison maintain their own lists. The single refresh timer updates the quote/history, overview, watchlist, and comparison, waits for their results, and reports failures.

Invalid prices never replace a valid selected quote. Missing movement and timestamps display Unavailable. Overview and comparison keep existing rows when a batch is incomplete, report missing prices, and ignore superseded requests. Comparison also checks provider timestamps before replacing cached prices.

## Collaboration

Keep the full-name author markers in shared HTML/CSS and JavaScript. Shared formatting lives in `market-data.js`; feature-specific rendering remains in each member file. Retired practice pages remain available through Git history.

Before deployment, check search, history, saved watchlist, comparison, timer Start/Stop, error messages, both themes, and mobile layout. See [UI review](ui-review.md) for the design notes.
