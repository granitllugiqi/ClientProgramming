/* BEGIN Riga Sadiku. */
const watchlistStorageKey = "group-b-watchlist";
const watchlistThemeKey = "group-b-theme";
const watchlistQuotes = {};
let watchlistSymbols = [];
let watchlistRefreshNumber = 0;
let watchlistLoading = false;

function readWatchlistSymbols() {
  try {
    const savedSymbols = JSON.parse(localStorage.getItem(watchlistStorageKey));

    if (Array.isArray(savedSymbols)) {
      const validSymbols = [];
      for (const symbol of savedSymbols) {
        if (typeof symbol === "string" && isLettersAndDigits(symbol) && !validSymbols.includes(symbol)) {
          validSymbols.push(symbol);
        }
      }
      return validSymbols;
    }
  } catch (error) {
    console.warn("Could not read the saved watchlist.", error);
  }

  return [];
}

function saveWatchlistSetting(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn("Could not save the preference for the next visit.", error);
  }
}

function applyWatchlistTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  const button = document.getElementById("theme-button");
  button.setAttribute("aria-pressed", String(theme === "dark"));
}

function initWatchlistAndTheme() {
  watchlistSymbols = readWatchlistSymbols();
  applyWatchlistTheme(document.documentElement.getAttribute("data-bs-theme"));

  document.getElementById("theme-button").addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-bs-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyWatchlistTheme(nextTheme);
    saveWatchlistSetting(watchlistThemeKey, nextTheme);
  });

  document.getElementById("save-symbol").addEventListener("click", toggleSelectedWatchlistSymbol);
  updateWatchlistButton();
  if (watchlistSymbols.length === 0) renderWatchlist();
  else refreshWatchlist();
}

function updateWatchlistButton() {
  const button = document.getElementById("save-symbol");
  const quote = getSelectedQuote();
  button.disabled = !quote;
  button.textContent = quote && watchlistSymbols.includes(quote.symbol)
    ? "Remove from watchlist"
    : "Save to watchlist";
}

function toggleSelectedWatchlistSymbol() {
  const quote = getSelectedQuote();

  if (!quote) return;

  if (watchlistSymbols.includes(quote.symbol)) {
    removeWatchlistSymbol(quote.symbol);
    return;
  }

  watchlistSymbols.push(quote.symbol);
  if (hasWatchlistPrices(quote)) watchlistQuotes[quote.symbol] = quote;
  saveWatchlistChanges();
  if (!watchlistQuotes[quote.symbol]) refreshWatchlist();
}

function removeWatchlistSymbol(symbol) {
  watchlistSymbols = watchlistSymbols.filter((savedSymbol) => savedSymbol !== symbol);
  delete watchlistQuotes[symbol];
  saveWatchlistChanges();
}

function saveWatchlistChanges() {
  saveWatchlistSetting(watchlistStorageKey, JSON.stringify(watchlistSymbols));
  renderWatchlist();
  updateWatchlistButton();
}

function setWatchlistPriceError(showError) {
  const error = document.getElementById("watchlist-error");
  error.hidden = !showError;
  error.textContent = showError ? "Could not update watchlist prices." : "";
}

function hasWatchlistPrices(quote) {
  return quote && formatPrice(quote.lastPrice) !== "—" && formatPercent(quote.priceChangePercent) !== "—";
}

async function refreshWatchlist() {
  watchlistRefreshNumber += 1;
  const requestNumber = watchlistRefreshNumber;
  const requestedSymbols = watchlistSymbols.slice();

  watchlistLoading = requestedSymbols.length > 0;
  if (!watchlistLoading) return true;

  setWatchlistPriceError(false);
  if (requestedSymbols.some((symbol) => !watchlistQuotes[symbol])) renderWatchlist();

  let missingPrices;
  try {
    const quotes = await fetchQuotes(requestedSymbols);
    if (requestNumber !== watchlistRefreshNumber) return true;

    const returnedSymbols = [];

    for (const quote of quotes) {
      if (!hasWatchlistPrices(quote) || !watchlistSymbols.includes(quote.symbol)) continue;
      returnedSymbols.push(quote.symbol);

      const incomingTime = Number(quote.closeTime) || 0;
      const cachedQuote = watchlistQuotes[quote.symbol];
      const cachedTime = cachedQuote ? Number(cachedQuote.closeTime) || 0 : 0;
      if (incomingTime >= cachedTime) {
        watchlistQuotes[quote.symbol] = quote;
      }
    }

    missingPrices = requestedSymbols.some((symbol) => {
      return watchlistSymbols.includes(symbol) && !returnedSymbols.includes(symbol);
    });
  } catch (error) {
    if (requestNumber !== watchlistRefreshNumber) return true;
    missingPrices = requestedSymbols.some((symbol) => watchlistSymbols.includes(symbol));
  }
  watchlistLoading = false;
  setWatchlistPriceError(missingPrices);
  renderWatchlist();
  return !missingPrices;
}

function renderWatchlist() {
  const list = document.getElementById("watchlist-items");
  const status = document.getElementById("watchlist-status");
  const isEmpty = watchlistSymbols.length === 0;
/* END Riga Sadiku. */
/* BEGIN Lorand Pervizaj. */
  const count = document.getElementById("watchlist-count");
  if (count) count.textContent = watchlistSymbols.length;
/* END Lorand Pervizaj. */
/* BEGIN Riga Sadiku. */
  const oldButtons = Array.from(list.querySelectorAll("button"));
  const focusedIndex = oldButtons.indexOf(document.activeElement);
  list.textContent = "";
  status.hidden = !isEmpty;

  if (isEmpty) {
    setWatchlistPriceError(false);
  }

  for (const symbol of watchlistSymbols) {
    list.appendChild(createWatchlistItem(symbol));
  }

  if (focusedIndex !== -1) {
    const buttons = list.querySelectorAll("button");
    const nextButton = buttons[Math.min(focusedIndex, buttons.length - 1)];
    const focusTarget = nextButton || document.getElementById("watchlist-title");
    focusTarget.focus({preventScroll: true});
  }
}

function createWatchlistItem(symbol) {
  const quote = watchlistQuotes[symbol];
  const label = symbol.endsWith("USDT") ? `${symbol.slice(0, -4)}/USDT` : symbol;
  const item = document.createElement("li");
  item.className = "list-group-item px-0 d-flex flex-wrap align-items-center gap-2";

  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "watchlist-pair btn btn-link p-0 fw-semibold text-start";
  openButton.textContent = label;
  openButton.addEventListener("click", () => selectMarket(symbol));

  const stats = document.createElement("div");
  stats.className = "watchlist-quote ms-auto text-end";
  const price = document.createElement("div");
  price.className = "small fw-semibold";
  price.textContent = watchlistLoading ? "Loading price…" : "Price unavailable";
  if (quote) price.textContent = `${formatPrice(quote.lastPrice)} USDT`;
  stats.appendChild(price);

  if (quote) {
    const change = document.createElement("div");
    change.className = "small text-body-secondary";
    const percent = Number(quote.priceChangePercent);
    let arrow = "";

    if (percent > 0) {
      change.className = "small text-success text-success-emphasis";
      arrow = "↑ ";
    } else if (percent < 0) {
      change.className = "small text-danger text-danger-emphasis";
      arrow = "↓ ";
    }

    const period = document.createElement("span");
    period.className = "visually-hidden";
    period.textContent = "24-hour change: ";
    change.append(period, `${arrow}${formatPercent(percent)}`);
    stats.appendChild(change);
  }

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "btn btn-sm btn-outline-secondary";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${label}`);
  removeButton.addEventListener("click", () => removeWatchlistSymbol(symbol));

  item.append(openButton, stats, removeButton);
  return item;
}
/* END Riga Sadiku. */
