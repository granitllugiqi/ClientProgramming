# Real-Time Stock & Crypto Tracker

A responsive market dashboard for **Client Programming · Group B · RIT Kosovo**. The project focuses on cryptocurrency pairs from Binance, letting users check prices, follow recent trends, save favourites, and compare assets in one page.

**Status:** In development. Part 1 (search and popular pairs), Part 2 (navbar and selected quote) and Part 3 (history and auto-refresh) have working standalone previews. The full dashboard will be assembled as the other sections are completed.

### Dashboard preview (Parts 1–3 together)

Open `practice/dashboard-preview.html` with **VS Code Live Server** to run search, popular pairs, the selected quote, history, and auto-refresh on one page in the final layout. Watchlist and comparison are placeholders until Parts 4 and 5 are added.

### Part 1 preview

Open `practice/market-overview.html` with **VS Code Live Server** to test symbol search, the popular pairs table, and the Gainers/Losers filter with live Binance data. See [Part 1 handoff](docs/part-1-handoff.md) for integration steps and test results.

### Part 2 preview

Open `practice/market-data.html` with **VS Code Live Server** to test the navbar, the selected quote card, and the error messages with live Binance data. See [Part 2 handoff](docs/part-2-handoff.md) for integration steps and test results.

### Part 3 preview

Open `practice/history-refresh.html` with **VS Code Live Server** to test actual BTC/ETH history, refresh controls, and theme compatibility. The preview's temporary helpers are separate from the dashboard code. See [Part 3 handoff](docs/part-3-handoff.md) for integration steps and test results.

## Live demo

**Live website:** [https://granitllugiqi.github.io/ClientProgramming/]

Currently links to Part 1 (symbol search and popular pairs) and Part 3 (history and auto-refresh). The Pages workflow supplies this entry page until the team adds the full dashboard's root `index.html`.

## Planned features

- Search by symbol or select a popular pair, such as BTC/USDT or ETH/USDT.
- View the current price, 24-hour change in value and percentage, daily high and low, and update time.
- Check the last seven completed daily closing prices in a history table.
- Save a watchlist with live prices and keep it between visits.
- Compare multiple pairs side by side.
- Start or stop automatic refresh at 1, 2, 5, or 10 minutes.
- Switch between light and dark mode on mobile, tablet, and desktop.
- See clear messages for invalid symbols, missing data, and failed requests.

## Team and responsibilities

| Part | Member | Main responsibilities | JavaScript file |
| --- | --- | --- | --- |
| 1 | **Granit** | Symbol search, input validation, popular pairs table, and pair-selection events. | `js/market-overview.js` |
| 2 | **Rinor** | Navbar, shared Binance requests, selected-asset quote, price formatting, API errors, and application startup. | `js/market-data.js` |
| 3 | **Lorand** | Seven-day price history, history table, and the dashboard's single auto-refresh timer. | `js/history-refresh.js` |
| 4 | **Riga** | Shared page layout, responsive grid, watchlist with live prices, local storage, and light/dark mode. | `js/watchlist-theme.js` |
| 5 | **Puhize** | Asset comparison, group footer, merge coordination, final checks, and preparation of the hosted link and ZIP. | `js/market-comparison.js` |

Everyone contributes the HTML/Bootstrap, CSS, and JavaScript for their own section. `index.html` and `styles.css` are shared, so changes to these files should be coordinated before merging. These are assigned responsibilities, not a record of completed contributions.

## Technology and data

**HTML5 · CSS3 · Bootstrap 5.3.3 · Vanilla JavaScript · Fetch API · JSON · localStorage**

The planned data source is the **Binance Public API**, using its public market-data endpoints without private API keys. Prices are quoted in **USDT**, which is distinct from USD. Data refreshes periodically rather than streaming continuously. Provider availability and request limits may affect updates.

The assignment permits stock **or** cryptocurrency support; this implementation focuses on crypto. It is a market-information project and does not support trading or wallet connections.

## Placeholder repo structure

```text
ClientProgramming/
├── index.html
├── styles.css
├── js/
│   ├── market-overview.js
│   ├── market-data.js
│   ├── history-refresh.js
│   ├── watchlist-theme.js
│   └── market-comparison.js
└── README.md
```

Once the application files are added, open the project with a local static server, such as **VS Code Live Server**, and launch `index.html`. No build step or backend is planned.

## Screenshots

Add screenshots from the working hosted version after deployment. Store the images in `docs/screenshots/` and replace the entries below with image previews.

| View | Screenshot |
| --- | --- |
| Desktop · Light mode | To be added |
| Desktop · Dark mode | To be added |
| Mobile layout | To be added |
| Watchlist and comparison | To be added |

## Contribution and submission

Each member must mark the beginning and end of their own code with their full name, using the assignment's authorship format. Source-code comments are limited to these markers. Everyone must be able to explain their contribution.

Before submission, test search, history, watchlist persistence, comparison, refresh controls, error handling, and both themes on mobile and desktop. Verify the hosted version, update the live link and screenshots above, and prepare the final project ZIP.

**Instructor:** Ermir Rogova

**Deadline:** December 6, 2026, at 23:59

**Deliverables:** Project ZIP through myCourses and the working hosted link emailed to the instructor by the designated group leader.
