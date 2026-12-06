/* BEGIN Rinor Berisha. */
const marketBaseUrl = "https://data-api.binance.vision/api/v3";
let selectedQuote = null;

async function fetchMarketJson(requestPath) {
  let response;
  try {
    response = await fetch(marketBaseUrl + requestPath);
  } catch (error) {
    throw new Error(
      "Unable to load this pair. Check the symbol, connection, or regional availability.",
    );
  }
  if (!response.ok) {
    throw new Error(
      `Binance returned an error (status ${response.status}). Try again later.`,
    );
  }
  return await response.json();
}

async function fetchQuotes(symbols) {
  if (symbols.length === 0) {
    return [];
  }
  const requestPath =
    "/ticker/24hr?symbols=" + encodeURIComponent(JSON.stringify(symbols));
  const quoteResponse = await fetchMarketJson(requestPath);
  if (!Array.isArray(quoteResponse)) {
    throw new Error("The provider returned an invalid quote response.");
  }
  const validQuotes = [];
  for (const quote of quoteResponse) {
    if (
      !quote ||
      !symbols.includes(quote.symbol) ||
      isMissing(quote.lastPrice) ||
      Number(quote.lastPrice) <= 0 ||
      validQuotes.some((savedQuote) => savedQuote.symbol === quote.symbol)
    ) {
      continue;
    }
    validQuotes.push(quote);
  }
  if (quoteResponse.length > 0 && validQuotes.length === 0) {
    throw new Error("No valid price data returned for the requested pair.");
  }
  return validQuotes;
}

function isMissing(value) {
  return (
    !["number", "string"].includes(typeof value) ||
    (typeof value === "string" && value.trim() === "") ||
    !Number.isFinite(Number(value))
  );
}

function formatPrice(value) {
  if (isMissing(value)) {
    return "—";
  }
  const price = Number(value);
  if (price < 1) {
    return String(parseFloat(price.toFixed(8)));
  }
  return Number(price.toFixed(2)).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPercent(value) {
  if (isMissing(value)) {
    return "—";
  }

  const percentage = Number(value);
  if (percentage.toFixed(2) === "0.00" || percentage.toFixed(2) === "-0.00") {
    return "0.00%";
  }
  if (percentage > 0) {
    return "+" + percentage.toFixed(2) + "%";
  }
  return "−" + (percentage * -1).toFixed(2) + "%";
}

function formatPairLabel(symbol) {
  return symbol.endsWith("USDT") ? symbol.slice(0, -4) + "/USDT" : symbol;
}

function showQuoteStatus(message, isError) {
  const quoteStatus = document.getElementById("quote-status");
  quoteStatus.textContent = message;
  if (isError) {
    quoteStatus.className = "alert alert-danger py-2 small mt-3 mb-0";
    quoteStatus.setAttribute("role", "alert");
  } else {
    quoteStatus.className = "small text-body-secondary mt-2";
    quoteStatus.setAttribute("role", "status");
  }
}

function renderQuoteChange(quote) {
  const quoteChange = document.getElementById("quote-change");
  if (isMissing(quote.priceChange)) {
    quoteChange.textContent = "Unavailable";
    quoteChange.className = "fw-semibold text-body-secondary";
    return;
  }
  const priceChange = Number(quote.priceChange);
  const percentageLabel =
    " (" +
    (isMissing(quote.priceChangePercent)
      ? "Unavailable"
      : formatPercent(quote.priceChangePercent)) +
    ")";

  if (priceChange > 0) {
    quoteChange.textContent =
      "↑ +" + formatPrice(priceChange) + " USDT" + percentageLabel;
    quoteChange.className = "fw-semibold text-success";
  } else if (priceChange < 0) {
    quoteChange.textContent =
      "↓ −" + formatPrice(priceChange * -1) + " USDT" + percentageLabel;
    quoteChange.className = "fw-semibold text-danger";
  } else {
    quoteChange.textContent = "0.00 USDT" + percentageLabel;
    quoteChange.className = "fw-semibold text-body-secondary";
  }
}

function renderQuote(quote) {
  document.getElementById("quote-symbol").textContent = formatPairLabel(
    quote.symbol,
  );
  document.getElementById("quote-price").textContent = formatPrice(
    quote.lastPrice,
  );
  document.getElementById("quote-high").textContent = formatPrice(
    quote.highPrice,
  );
  document.getElementById("quote-low").textContent = formatPrice(
    quote.lowPrice,
  );
  const quoteTimestamp = Number(quote.closeTime);
  const quoteDate = new Date(quoteTimestamp);
  document.getElementById("quote-time").textContent =
    !isMissing(quote.closeTime) &&
    quoteTimestamp > 0 &&
    Number.isFinite(quoteDate.getTime())
      ? quoteDate.toLocaleString()
      : "Unavailable";
  renderQuoteChange(quote);
}

function getSelectedQuote() {
  return selectedQuote;
}

let marketSelectionRequest = 0;

function setMarketLoading(isLoading) {
  const quoteCard = document.getElementById("quote");
  quoteCard.classList.toggle("is-loading", isLoading);
  quoteCard.setAttribute("aria-busy", String(isLoading));
  ["search-button", "quote-refresh", "save-symbol", "compare-symbol"].forEach(
    function (buttonIdentifier) {
      const button = document.getElementById(buttonIdentifier);
      if (button) {
        button.disabled = isLoading;
      }
    },
  );
  if (!isLoading) {
    updateWatchlistButton();
    updateCompareButton();
  }
}

async function selectMarket(symbol) {
  const requestNumber = ++marketSelectionRequest;
  setMarketLoading(true);
  showQuoteStatus("Loading " + formatPairLabel(symbol) + "…", false);

  try {
    const quotes = await fetchQuotes([symbol]);
    if (requestNumber !== marketSelectionRequest) {
      return false;
    }

    if (quotes.length === 0) {
      showQuoteStatus("No data returned for this pair.", true);
      return false;
    }

    selectedQuote = quotes[0];
    renderQuote(selectedQuote);
    showQuoteStatus("", false);
    const historyLoaded = await loadPriceHistory(symbol);
    return historyLoaded !== false && requestNumber === marketSelectionRequest;
  } catch (error) {
    if (requestNumber !== marketSelectionRequest) {
      return false;
    }
    showQuoteStatus(error.message, true);
    return false;
  } finally {
    if (requestNumber === marketSelectionRequest) {
      setMarketLoading(false);
    }
  }
}

async function refreshSelectedMarket() {
  /* END Rinor Berisha. */
  /* BEGIN Riga Sadiku. */
  return selectMarket(
    selectedQuote === null ? "BTCUSDT" : selectedQuote.symbol,
  );
  /* END Riga Sadiku. */
  /* BEGIN Rinor Berisha. */
}

document.addEventListener("DOMContentLoaded", function () {
  const quoteRefresh = document.getElementById("quote-refresh");
  quoteRefresh.addEventListener("click", function () {
    refreshSelectedMarket();
  });

  initOverview();
  initHistoryAndRefresh();

  initWatchlistAndTheme();
  initComparison();

  loadMarketOverview();
  /* END Rinor Berisha. */
  /* BEGIN Riga Sadiku. */
  refreshSelectedMarket();
  /* END Riga Sadiku. */
  /* BEGIN Rinor Berisha. */
});
/* END Rinor Berisha. */
