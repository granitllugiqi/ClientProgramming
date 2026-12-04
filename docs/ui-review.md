# Bitrack UI review · December 4, 2026

All five sections are integrated. The refinement keeps Bootstrap 5.3.3, vanilla JavaScript, the team's Bitrack identity, real Binance data, and each feature's existing contribution markers. Integration and shared styling changes have Lorand's own markers.

## Findings and changes

| Finding | Improvement |
| --- | --- |
| Redundant nested Bootstrap column; comparison restricted to the left side | Every column is a direct child of a `.row`; comparison now spans the full container |
| Selected price buried below the full overview | Search and refresh lead into the selected quote and watchlist |
| Mixed corner sizes, shadows, spacing and type | Shared flat cards, consistent padding, aligned numerical text and a clearer heading hierarchy |
| Difficult mobile market table | Prioritize pair, price and 24h change; show the volume column on wider screens. Comparison remains keyboard-scrollable |
| Missing Bootstrap Icons font configuration | Load the pinned stylesheet with integrity checking; explicitly allow its font host in CSP |
| Two global `createChangeCell` functions conflicted | Give comparison its own function name; overview percentages, arrows and movement colours work again |
| Mobile menu remained open after choosing an anchor | Close the Bootstrap collapse and identify the selected navigation link |
| Controls could act on the old quote during selection | Disable affected actions during loading and restore them after the latest request finishes |
| Dark theme rendered secondary controls too dimly | Improve dark surfaces, muted text, secondary buttons and keyboard focus indicators |

## Grid

1. Search and refresh: Bootstrap 7/5 columns at `lg`, stacked on smaller screens.
2. Selected quote and watchlist: 8/4 at `lg`, stacked on smaller screens.
3. History and popular pairs: 5/7 at `xl`, stacked on smaller screens.
4. Comparison: full width, with horizontal scrolling inside its own container where needed.

There are no new frameworks, market features or backend services. Anchor movement is smooth, with transitions and scrolling disabled for reduced-motion preferences. A saved theme is restored before rendering to avoid a light flash.

## Verification

Actual Chromium checks against the local HTTP site passed for live data, both watchlist and comparison actions, five-asset comparison limit, counters, saved theme/watchlist reload, all four refresh callbacks, Stop, and no application errors. There were no failed script, stylesheet, icon-font or market requests in the successful-flow checks.

No page overflow at 360, 390, 768, 1024, 1440 or 1920 pixels. Mobile navigation opens, closes after choosing a section, and marks the selected link. Desktop and mobile layouts are reviewed in light and dark mode. Browser artifacts are in ignored `output/playwright/`.

This is a bounded UI and integration review. Safari, Firefox, physical devices, and screen-reader operation have not been tested. Final course submission still requires the group's authorship/presentation review and the submission ZIP and hosted link.
