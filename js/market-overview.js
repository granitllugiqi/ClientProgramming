/* BEGIN Granit Llugiqi. */
const popularPairs = [
  "BTCUSDT",
  "ETHUSDT",
  "SOLUSDT",
  "BNBUSDT",
  "XRPUSDT",
  "DOGEUSDT",
];
let overviewQuotes = [];
let overviewPriceMoves = {};

function isLettersAndDigits(text) {
  return text.length > 0 && !/[^A-Z0-9]/.test(text);
}

function normalizeSymbol(value) {
  let symbol = value.trim().toUpperCase();

  if (symbol.substring(symbol.length - 5) === "/USDT") {
    symbol = symbol.substring(0, symbol.length - 5);
  } else if (symbol.substring(symbol.length - 4) === "USDT") {
    symbol = symbol.substring(0, symbol.length - 4);
  }

  if (!isLettersAndDigits(symbol)) {
    return null;
  }
  return symbol + "USDT";
}

function handleSearch(event) {
  event.preventDefault();

  const symbolInput = document.getElementById("symbol-input");
  const searchFeedback = document.getElementById("search-feedback");
  const symbol = normalizeSymbol(symbolInput.value);

  if (symbol === null) {
    searchFeedback.textContent = "Enter a valid crypto symbol, for example BTC";
    symbolInput.classList.add("is-invalid");
    return;
  }

  searchFeedback.textContent = "";
  symbolInput.classList.remove("is-invalid");
  selectMarket(symbol);
}

function initOverview() {
  const searchForm = document.getElementById("search-form");
  searchForm.addEventListener("submit", handleSearch);

  const overviewFilter = document.getElementById("overview-filter");
  overviewFilter.addEventListener("change", renderOverview);

  document.addEventListener("keypress", function (event) {
    const symbolInput = document.getElementById("symbol-input");
    if (event.key === "/" && event.target !== symbolInput) {
      event.preventDefault();
      symbolInput.focus();
    }
  });
}

function showOverviewStatus(message, isError) {
  const overviewStatus = document.getElementById("overview-status");
  overviewStatus.textContent = message;
  if (isError) {
    overviewStatus.className = "alert alert-danger py-2 small mb-2";
    overviewStatus.setAttribute("role", "alert");
  } else {
    overviewStatus.className = "small text-body-secondary mb-2";
    overviewStatus.setAttribute("role", "status");
  }
}

function createNumberCell(text) {
  const cell = document.createElement("td");
  cell.className = "text-end";
  cell.textContent = text;
  return cell;
}

function createCoinIcon(symbol) {
  const iconFolder = document
    .getElementById("overview")
    .getAttribute("data-icon-folder");
  const baseSymbol = symbol.substring(0, symbol.length - 4).toLowerCase();
  const icon = document.createElement("img");
  icon.src = iconFolder + baseSymbol + ".svg";
  icon.alt = "";
  icon.width = 24;
  icon.height = 24;
  icon.className = "rounded-circle coin-icon";
  icon.addEventListener("error", function () {
    icon.style.display = "none";
  });
  return icon;
}

function createCoinLabel(symbol) {
  const label = document.createElement("span");
  label.className = "d-inline-flex align-items-center gap-2";
  const pairName = document.createElement("span");
  pairName.className = "coin-name";
  pairName.textContent = formatPairLabel(symbol);
  label.appendChild(createCoinIcon(symbol));
  label.appendChild(pairName);
  return label;
}

function createPairButton(symbol) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-link p-0 pair-button";
  button.appendChild(createCoinLabel(symbol));
  button.addEventListener("click", function () {
    selectMarket(symbol);
  });
  return button;
}

function createChangeCell(percentageValue) {
  if (isMissing(percentageValue)) {
    const cell = createNumberCell("Unavailable");
    cell.classList.add("text-body-secondary");
    return cell;
  }
  const change = Number(percentageValue);
  const cell = createNumberCell(formatPercent(change));

  if (change > 0) {
    cell.textContent = "↑ " + cell.textContent;
    cell.classList.add("text-success");
  } else if (change < 0) {
    cell.textContent = "↓ " + cell.textContent;
    cell.classList.add("text-danger");
  } else {
    cell.classList.add("text-body-secondary");
  }
  return cell;
}

function matchesFilter(quote, filter) {
  const change = Number(quote.priceChangePercent);
  if (filter === "gainers") {
    return change > 0;
  }
  if (filter === "losers") {
    return change < 0;
  }
  return true;
}

function showEmptyFilterRow(overviewRows) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.setAttribute("colspan", "4");
  cell.className = "text-body-secondary";
  cell.textContent = "No pairs match this filter.";
  row.appendChild(cell);
  overviewRows.appendChild(row);
}

function renderOverview() {
  const overviewRows = document.getElementById("overview-rows");
  const filter = document.getElementById("overview-filter").value;
  let shownRows = 0;
  overviewRows.textContent = "";

  for (const quote of overviewQuotes) {
    if (matchesFilter(quote, filter)) {
      const row = document.createElement("tr");

      const pairCell = document.createElement("td");
      pairCell.appendChild(createPairButton(quote.symbol));

      row.appendChild(pairCell);
      const priceCell = createNumberCell(formatPrice(quote.lastPrice));
      if (overviewPriceMoves[quote.symbol] === "up") {
        priceCell.classList.add("price-flash-up");
      } else if (overviewPriceMoves[quote.symbol] === "down") {
        priceCell.classList.add("price-flash-down");
      }
      row.appendChild(priceCell);
      row.appendChild(createChangeCell(quote.priceChangePercent));
      /* END Granit Llugiqi. */
      /* BEGIN Lorand Pervizaj. */
      const volumeCell = createNumberCell(formatPrice(quote.quoteVolume));
      volumeCell.classList.add("market-volume-cell");
      row.appendChild(volumeCell);
      /* END Lorand Pervizaj. */
      /* BEGIN Granit Llugiqi. */

      overviewRows.appendChild(row);
      shownRows = shownRows + 1;
    }
  }

  if (shownRows === 0 && overviewQuotes.length > 0) {
    showEmptyFilterRow(overviewRows);
  }
}

function showTopMover(elementId, quote, emptyText) {
  const element = document.getElementById(elementId);
  element.classList.remove("text-success", "text-danger");

  if (quote === null) {
    element.textContent = emptyText;
    return;
  }

  const change = Number(quote.priceChangePercent);
  const changeText = document.createElement("div");
  if (change > 0) {
    changeText.textContent = "↑ " + formatPercent(change);
    element.classList.add("text-success");
  } else {
    changeText.textContent = "↓ " + formatPercent(change);
    element.classList.add("text-danger");
  }

  const coinLabel = createCoinLabel(quote.symbol);
  coinLabel.classList.add("text-body");
  element.textContent = "";
  element.appendChild(coinLabel);
  element.appendChild(changeText);
}

function renderTopMovers() {
  let topGainer = null;
  let topLoser = null;

  for (const quote of overviewQuotes) {
    const change = Number(quote.priceChangePercent);

    if (
      change > 0 &&
      (topGainer === null || change > Number(topGainer.priceChangePercent))
    ) {
      topGainer = quote;
    }
    if (
      change < 0 &&
      (topLoser === null || change < Number(topLoser.priceChangePercent))
    ) {
      topLoser = quote;
    }
  }

  showTopMover("top-gainer", topGainer, "No gainers in this list");
  showTopMover("top-loser", topLoser, "No losers in this list");
}

function renderMarketMood() {
  let risingCount = 0;
  let fallingCount = 0;
  let unavailableCount = 0;
  for (const quote of overviewQuotes) {
    if (isMissing(quote.priceChangePercent)) {
      unavailableCount = unavailableCount + 1;
      continue;
    }
    const change = Number(quote.priceChangePercent);
    if (change > 0) {
      risingCount = risingCount + 1;
    } else if (change < 0) {
      fallingCount = fallingCount + 1;
    }
  }
  const pairCount = overviewQuotes.length;
  const flatCount = pairCount - risingCount - fallingCount - unavailableCount;

  const moodText = document.getElementById("market-mood-text");
  if (risingCount > fallingCount) {
    moodText.textContent = "Mostly rising";
    moodText.className = "fw-semibold text-success";
  } else if (fallingCount > risingCount) {
    moodText.textContent = "Mostly falling";
    moodText.className = "fw-semibold text-danger";
  } else {
    moodText.textContent = "Mixed market";
    moodText.className = "fw-semibold text-body-secondary";
  }

  let countText =
    "↑ " + risingCount + " rising · ↓ " + fallingCount + " falling";
  if (flatCount > 0) {
    countText = countText + " · " + flatCount + " flat";
  }
  if (unavailableCount > 0) {
    countText = countText + " · " + unavailableCount + " unavailable";
  }
  document.getElementById("market-mood-count").textContent = countText;

  document.getElementById("market-mood-up").style.width =
    (risingCount / pairCount) * 100 + "%";
  document.getElementById("market-mood-down").style.width =
    (fallingCount / pairCount) * 100 + "%";
  document
    .getElementById("market-mood-bar")
    .setAttribute(
      "aria-label",
      risingCount +
        " of " +
        pairCount +
        " pairs rising, " +
        fallingCount +
        " falling",
    );
}

function findPriceMoves(newQuotes) {
  const priceMoves = {};
  for (const previousQuote of overviewQuotes) {
    const currentQuote = newQuotes.find(
      (quote) => quote.symbol === previousQuote.symbol,
    );
    if (!currentQuote) {
      continue;
    }
    const previousPrice = Number(previousQuote.lastPrice);
    const currentPrice = Number(currentQuote.lastPrice);
    if (currentPrice > previousPrice) {
      priceMoves[previousQuote.symbol] = "up";
    } else if (currentPrice < previousPrice) {
      priceMoves[previousQuote.symbol] = "down";
    }
  }
  return priceMoves;
}

let overviewRequestNumber = 0;

async function loadMarketOverview() {
  const requestNumber = ++overviewRequestNumber;
  showOverviewStatus("Loading Binance pairs…", false);
  try {
    const quotes = await fetchQuotes(popularPairs);
    if (requestNumber !== overviewRequestNumber) {
      return true;
    }
    if (quotes.length === 0) {
      showOverviewStatus(
        "No market data returned. Showing last available prices.",
        true,
      );
      return false;
    }
    const availableQuotes = [];
    for (const symbol of popularPairs) {
      const freshQuote = quotes.find((quote) => quote.symbol === symbol);
      const cachedQuote = overviewQuotes.find(
        (quote) => quote.symbol === symbol,
      );
      const availableQuote = freshQuote || cachedQuote;
      if (availableQuote) {
        availableQuotes.push(availableQuote);
      }
    }
    overviewPriceMoves = findPriceMoves(availableQuotes);
    overviewQuotes = availableQuotes;
    renderOverview();
    overviewPriceMoves = {};
    renderTopMovers();
    renderMarketMood();
    const missingPrices = popularPairs.some(
      (symbol) => !quotes.some((quote) => quote.symbol === symbol),
    );
    showOverviewStatus(
      missingPrices
        ? "Some prices are unavailable. Showing last available prices."
        : "",
      missingPrices,
    );
    return !missingPrices;
  } catch (error) {
    if (requestNumber !== overviewRequestNumber) {
      return true;
    }
    showOverviewStatus(
      "Could not update the popular pairs. Try again later.",
      true,
    );
    return false;
  }
}
/* END Granit Llugiqi. */
