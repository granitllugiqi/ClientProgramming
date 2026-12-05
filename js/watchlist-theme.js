/* BEGIN Riga Sadiku. */
const watchlistStorageKey = "group-b-watchlist";
const watchlistQuotes = {};
const watchlistError = document.getElementById("watchlist-error");
let watchlistSymbols = [];
let watchlistRefreshNumber = 0;
let watchlistLoading = false;

function readWatchlistSymbols() {
  try {
    const saved = JSON.parse(localStorage.getItem(watchlistStorageKey));
    if (Array.isArray(saved)) {
      return saved.filter((symbol, index) =>
        typeof symbol === "string" && isLettersAndDigits(symbol) && saved.indexOf(symbol) === index);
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
  document.getElementById("theme-button").setAttribute("aria-pressed", String(theme === "dark"));
}

function initWatchlistAndTheme() {
  watchlistSymbols = readWatchlistSymbols();
  const root = document.documentElement;
  applyWatchlistTheme(root.getAttribute("data-bs-theme"));
  document.getElementById("theme-button").addEventListener("click", () => {
    const theme = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    applyWatchlistTheme(theme);
    saveWatchlistSetting("group-b-theme", theme);
  });
  document.getElementById("save-symbol").addEventListener("click", toggleSelectedWatchlistSymbol);
  updateWatchlistButton();
  if (watchlistSymbols.length) refreshWatchlist();
  else renderWatchlist();
}

function updateWatchlistButton() {
  const button = document.getElementById("save-symbol");
  const quote = getSelectedQuote();
  button.disabled = !quote;
  const saved = quote && watchlistSymbols.includes(quote.symbol);
  button.textContent = saved ? "Remove from watchlist" : "Save to watchlist";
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
  watchlistSymbols = watchlistSymbols.filter((saved) => saved !== symbol);
  delete watchlistQuotes[symbol];
  saveWatchlistChanges();
}

function saveWatchlistChanges() {
  saveWatchlistSetting(watchlistStorageKey, JSON.stringify(watchlistSymbols));
  renderWatchlist();
  updateWatchlistButton();
}

function hasWatchlistPrices(quote) {
  return quote && !isMissing(quote.lastPrice) && !isMissing(quote.priceChangePercent);
}

async function refreshWatchlist() {
  watchlistRefreshNumber += 1;
  const requestNumber = watchlistRefreshNumber;
  const symbols = watchlistSymbols.slice();
  watchlistLoading = symbols.length > 0;
  if (!watchlistLoading) return true;
  watchlistError.hidden = true;
  if (symbols.some((symbol) => !watchlistQuotes[symbol])) renderWatchlist();

  let quotes;
  try {
    quotes = await fetchQuotes(symbols);
  } catch (error) {
    quotes = [];
  }
  if (requestNumber !== watchlistRefreshNumber) return true;
  if (!Array.isArray(quotes)) quotes = [];

  const received = [];
  for (const quote of quotes) {
    if (!hasWatchlistPrices(quote) || !watchlistSymbols.includes(quote.symbol)) continue;
    received.push(quote.symbol);
    const cached = watchlistQuotes[quote.symbol];
    const cachedTime = cached ? Number(cached.closeTime) || 0 : 0;
    if ((Number(quote.closeTime) || 0) >= cachedTime) watchlistQuotes[quote.symbol] = quote;
  }
  const missing = symbols.some((symbol) => watchlistSymbols.includes(symbol) && !received.includes(symbol));
  watchlistLoading = false;
  watchlistError.hidden = !missing;
  renderWatchlist();
  return !missing;
}

function renderWatchlist() {
  const list = document.getElementById("watchlist-items");
  const empty = watchlistSymbols.length === 0;
/* END Riga Sadiku. */
/* BEGIN Lorand Pervizaj. */
  const count = document.getElementById("watchlist-count");
  if (count) count.textContent = watchlistSymbols.length;
/* END Lorand Pervizaj. */
/* BEGIN Riga Sadiku. */
  const focused = Array.from(list.querySelectorAll("button")).indexOf(document.activeElement);
  list.textContent = "";
  document.getElementById("watchlist-status").hidden = !empty;
  if (empty) watchlistError.hidden = true;
  for (const symbol of watchlistSymbols) list.appendChild(createWatchlistItem(symbol));

  if (focused !== -1) {
    const buttons = list.querySelectorAll("button");
    const next = buttons[Math.min(focused, buttons.length - 1)];
    const target = next || document.getElementById("watchlist-title");
    target.focus({preventScroll: true});
  }
}

function createWatchlistItem(symbol) {
  const item = document.getElementById("watchlist-row").content.firstElementChild.cloneNode(true);
  const label = symbol.endsWith("USDT") ? quotePairLabel(symbol) : symbol;
  const open = item.querySelector(".watchlist-pair");
  open.textContent = label;
  open.addEventListener("click", () => selectMarket(symbol));

  const remove = item.querySelector(".watchlist-remove");
  remove.setAttribute("aria-label", "Remove " + label);
  remove.addEventListener("click", () => removeWatchlistSymbol(symbol));

  const quote = watchlistQuotes[symbol];
  const price = item.querySelector(".watchlist-price");
  if (quote) {
    price.textContent = formatPrice(quote.lastPrice) + " USDT";
    const change = item.querySelector(".watchlist-change");
    const percent = Number(quote.priceChangePercent);
    let arrow = "";
    if (percent > 0) {
      arrow = "↑ ";
      change.classList.replace("text-body-secondary", "text-success-emphasis");
    } else if (percent < 0) {
      arrow = "↓ ";
      change.classList.replace("text-body-secondary", "text-danger-emphasis");
    }
    change.hidden = false;
    change.append(arrow + formatPercent(percent));
  } else {
    price.textContent = watchlistLoading ? "Loading price…" : "Price unavailable";
  }
  return item;
}
/* END Riga Sadiku. */
