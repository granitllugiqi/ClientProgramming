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
        if (
          typeof symbol === "string" &&
          isLettersAndDigits(symbol) &&
          !validSymbols.includes(symbol)
        ) {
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
  const isDarkMode = theme === "dark";
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");

  themeIcon.className = isDarkMode ? "bi bi-sun me-1" : "bi bi-moon-stars me-1";
  themeLabel.textContent = isDarkMode ? "Light mode" : "Dark mode";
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

  document
    .getElementById("save-symbol")
    .addEventListener("click", toggleSelectedWatchlistSymbol);
  updateWatchlistButton();
  if (watchlistSymbols.length === 0) {
    renderWatchlist();
  } else {
    refreshWatchlist();
  }
}

function updateWatchlistButton() {
  const button = document.getElementById("save-symbol");
  const quote = getSelectedQuote();
  button.disabled = !quote;
  const isSaved = quote && watchlistSymbols.includes(quote.symbol);
  button.textContent = isSaved ? "Remove from watchlist" : "Save to watchlist";
}

function toggleSelectedWatchlistSymbol() {
  const quote = getSelectedQuote();

  if (!quote) {
    return;
  }

  if (watchlistSymbols.includes(quote.symbol)) {
    removeWatchlistSymbol(quote.symbol);
    return;
  }

  watchlistSymbols.push(quote.symbol);
  if (hasWatchlistPrices(quote)) {
    watchlistQuotes[quote.symbol] = quote;
  }
  saveWatchlistChanges();
  if (!watchlistQuotes[quote.symbol]) {
    refreshWatchlist();
  }
}

function removeWatchlistSymbol(symbol) {
  watchlistSymbols = watchlistSymbols.filter(
    (savedSymbol) => savedSymbol !== symbol,
  );
  delete watchlistQuotes[symbol];
  saveWatchlistChanges();
}

function saveWatchlistChanges() {
  saveWatchlistSetting(watchlistStorageKey, JSON.stringify(watchlistSymbols));
  renderWatchlist();
  updateWatchlistButton();
}

function setWatchlistPriceError(showError) {
  const watchlistError = document.getElementById("watchlist-error");
  watchlistError.hidden = !showError;
  watchlistError.textContent = showError
    ? "Could not update watchlist prices."
    : "";
}

function hasWatchlistPrices(quote) {
  return quote && !isMissing(quote.lastPrice) && Number(quote.lastPrice) > 0;
}

async function refreshWatchlist() {
  watchlistRefreshNumber += 1;
  const requestNumber = watchlistRefreshNumber;
  const requestedSymbols = watchlistSymbols.slice();

  watchlistLoading = requestedSymbols.length > 0;
  if (!watchlistLoading) {
    return true;
  }

  setWatchlistPriceError(false);
  if (requestedSymbols.some((symbol) => !watchlistQuotes[symbol])) {
    renderWatchlist();
  }

  let quotes;
  try {
    quotes = await fetchQuotes(requestedSymbols);
  } catch (error) {
    quotes = [];
  }
  if (requestNumber !== watchlistRefreshNumber) {
    return true;
  }
  if (!Array.isArray(quotes)) {
    quotes = [];
  }

  const receivedSymbols = [];
  for (const quote of quotes) {
    if (
      !hasWatchlistPrices(quote) ||
      !watchlistSymbols.includes(quote.symbol)
    ) {
      continue;
    }

    receivedSymbols.push(quote.symbol);
    const cachedQuote = watchlistQuotes[quote.symbol];
    const cachedQuoteTimestamp = cachedQuote
      ? Number(cachedQuote.closeTime) || 0
      : 0;
    const incomingQuoteTimestamp = Number(quote.closeTime) || 0;

    if (incomingQuoteTimestamp >= cachedQuoteTimestamp) {
      watchlistQuotes[quote.symbol] = quote;
    }
  }

  const missingPrices = requestedSymbols.some((symbol) => {
    return (
      watchlistSymbols.includes(symbol) && !receivedSymbols.includes(symbol)
    );
  });
  watchlistLoading = false;
  setWatchlistPriceError(missingPrices);
  renderWatchlist();
  return !missingPrices;
}

function renderWatchlist() {
  const watchlistItems = document.getElementById("watchlist-items");
  const watchlistStatus = document.getElementById("watchlist-status");
  const isEmpty = watchlistSymbols.length === 0;
  /* END Riga Sadiku. */
  /* BEGIN Lorand Pervizaj. */
  const watchlistCount = document.getElementById("watchlist-count");
  if (watchlistCount) {
    watchlistCount.textContent = watchlistSymbols.length;
  }
  /* END Lorand Pervizaj. */
  /* BEGIN Riga Sadiku. */
  const oldButtons = Array.from(watchlistItems.querySelectorAll("button"));
  const focusedIndex = oldButtons.indexOf(document.activeElement);
  watchlistItems.textContent = "";
  watchlistStatus.hidden = !isEmpty;
  watchlistItems.classList.toggle("watchlist-scroll", watchlistSymbols.length >= 4);

  if (isEmpty) {
    setWatchlistPriceError(false);
  }

  for (const symbol of watchlistSymbols) {
    watchlistItems.appendChild(createWatchlistItem(symbol));
  }

  if (focusedIndex !== -1) {
    const buttons = watchlistItems.querySelectorAll("button");
    const nextButton = buttons[Math.min(focusedIndex, buttons.length - 1)];
    const focusTarget =
      nextButton || document.getElementById("watchlist-title");
    focusTarget.focus({ preventScroll: true });
  }
}

function createWatchlistItem(symbol) {
  const quote = watchlistQuotes[symbol];
  const label = symbol.endsWith("USDT") ? formatPairLabel(symbol) : symbol;
  const item = document.createElement("li");
  item.className =
    "list-group-item px-0 py-2 d-flex flex-wrap align-items-center gap-2";

  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className =
    "watchlist-pair btn btn-link p-0 fw-semibold text-start";
  openButton.textContent = label;
  openButton.addEventListener("click", () => selectMarket(symbol));

  const quoteDetails = document.createElement("div");
  quoteDetails.className = "watchlist-quote ms-auto text-end";
  const priceElement = document.createElement("div");
  priceElement.className = "small fw-semibold";
  priceElement.textContent = watchlistLoading
    ? "Loading price…"
    : "Price unavailable";
  if (quote) {
    priceElement.textContent = `${formatPrice(quote.lastPrice)} USDT`;
  }
  quoteDetails.appendChild(priceElement);

  if (quote) {
    const changeElement = document.createElement("div");
    changeElement.className = "small text-body-secondary";
    const percentageChange = Number(quote.priceChangePercent);
    let arrow = "";

    if (percentageChange > 0) {
      changeElement.className = "small text-success text-success-emphasis";
      arrow = "↑ ";
    } else if (percentageChange < 0) {
      changeElement.className = "small text-danger text-danger-emphasis";
      arrow = "↓ ";
    }

    const periodLabel = document.createElement("span");
    periodLabel.className = "visually-hidden";
    periodLabel.textContent = "24-hour change: ";
    changeElement.appendChild(periodLabel);
    const changeText = document.createTextNode(
      isMissing(quote.priceChangePercent)
        ? "Unavailable"
        : arrow + formatPercent(percentageChange),
    );
    changeElement.appendChild(changeText);
    quoteDetails.appendChild(changeElement);
  }

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  /* END Riga Sadiku. */
  /* BEGIN Granit Llugiqi. */
  removeButton.className = "btn btn-sm btn-outline-danger compare-remove";
  /* END Granit Llugiqi. */
  /* BEGIN Riga Sadiku. */
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${label}`);
  removeButton.addEventListener("click", () => removeWatchlistSymbol(symbol));

  item.appendChild(openButton);
  item.appendChild(quoteDetails);
  item.appendChild(removeButton);
  return item;
}
/* END Riga Sadiku. */
