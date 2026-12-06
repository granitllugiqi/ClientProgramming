/* BEGIN Puhize Shillova. */
const comparisonSymbols = [];
const comparisonQuotes = {};

function createComparisonChangeCell(text, change) {
  const cell = document.createElement("td");
  cell.classList.add("text-end");

  if (change > 0) {
    cell.classList.add("text-success");
    cell.textContent = "↑ " + text;
  } else if (change < 0) {
    cell.classList.add("text-danger");
    cell.textContent = "↓ " + text;
  } else {
    cell.classList.add("text-body-secondary");
    cell.textContent = text;
  }

  return cell;
}

function removeFromComparison(symbol) {
  const symbolIndex = comparisonSymbols.indexOf(symbol);
  if (symbolIndex !== -1) {
    comparisonSymbols.splice(symbolIndex, 1);
    delete comparisonQuotes[symbol];
  }
  renderComparison();
  updateCompareButton();
}

function renderComparison() {
  const comparisonRows = document.getElementById("comparison-rows");
  const tableWrapper = document.getElementById("comparison-table");
  const comparisonStatus = document.getElementById("comparison-status");

  comparisonRows.replaceChildren();
  const comparisonCount = document.getElementById("comparison-count");
  if (comparisonCount) {
    comparisonCount.textContent = comparisonSymbols.length + " / 5";
  }

  if (comparisonSymbols.length === 0) {
    tableWrapper.classList.add("d-none");
    comparisonStatus.textContent = "Open a coin and select Add to compare.";
    return;
  }

  tableWrapper.classList.remove("d-none");
  comparisonStatus.textContent = "";

  for (const symbol of comparisonSymbols) {
    const quote = comparisonQuotes[symbol];
    const change = isMissing(quote.priceChange)
      ? null
      : Number(quote.priceChange);
    const percentageChange = isMissing(quote.priceChangePercent)
      ? null
      : Number(quote.priceChangePercent);

    const row = document.createElement("tr");

    const pairCell = document.createElement("th");
    pairCell.setAttribute("scope", "row");
    pairCell.textContent = formatPairLabel(symbol);
    row.appendChild(pairCell);

    const priceCell = document.createElement("td");
    priceCell.classList.add("text-end");
    priceCell.textContent = formatPrice(quote.lastPrice);
    row.appendChild(priceCell);

    let changeText =
      change === null ? "Unavailable" : formatPrice(Math.abs(change));
    if (change > 0) {
      changeText = "+" + changeText;
    } else if (change < 0) {
      changeText = "−" + changeText;
    }
    row.appendChild(createComparisonChangeCell(changeText, change));
    row.appendChild(
      createComparisonChangeCell(
        percentageChange === null
          ? "Unavailable"
          : formatPercent(percentageChange),
        percentageChange,
      ),
    );

    const actionCell = document.createElement("td");
    actionCell.classList.add("text-end");
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "btn btn-sm btn-outline-danger compare-remove";
    removeButton.textContent = "Remove";
    removeButton.setAttribute(
      "aria-label",
      "Remove " + formatPairLabel(symbol) + " from comparison",
    );
    removeButton.addEventListener("click", function () {
      removeFromComparison(symbol);
    });
    actionCell.appendChild(removeButton);
    row.appendChild(actionCell);

    comparisonRows.appendChild(row);
  }
}

function updateCompareButton() {
  const comparisonButton = document.getElementById("compare-symbol");
  const quote = getSelectedQuote();

  if (quote === null) {
    comparisonButton.disabled = true;
    comparisonButton.textContent = "Add to compare";
    return;
  }

  comparisonButton.disabled = false;
  if (comparisonSymbols.includes(quote.symbol)) {
    comparisonButton.textContent = "Remove from comparison";
  } else {
    comparisonButton.textContent = "Add to compare";
  }
  if (
    comparisonSymbols.length >= 5 &&
    !comparisonSymbols.includes(quote.symbol)
  ) {
    comparisonButton.disabled = true;
    comparisonButton.textContent = "Comparison full (5)";
  }
}

let comparisonRefreshNumber = 0;

async function refreshComparison() {
  const requestNumber = ++comparisonRefreshNumber;
  const requestedSymbols = comparisonSymbols.slice();
  if (requestedSymbols.length === 0) {
    return true;
  }
  const comparisonStatus = document.getElementById("comparison-status");
  try {
    const quotes = await fetchQuotes(requestedSymbols);
    if (requestNumber !== comparisonRefreshNumber) {
      return true;
    }
    if (comparisonSymbols.length === 0) {
      return true;
    }
    for (const quote of quotes) {
      const cachedQuote = comparisonQuotes[quote.symbol];
      const incomingQuoteTimestamp = Number(quote.closeTime) || 0;
      const cachedQuoteTimestamp = Number(cachedQuote?.closeTime) || 0;
      if (
        comparisonSymbols.includes(quote.symbol) &&
        incomingQuoteTimestamp >= cachedQuoteTimestamp
      ) {
        comparisonQuotes[quote.symbol] = quote;
      }
    }
    renderComparison();
    const missingPrices = requestedSymbols.some(
      (symbol) =>
        comparisonSymbols.includes(symbol) &&
        !quotes.some((quote) => quote.symbol === symbol),
    );
    comparisonStatus.textContent = missingPrices
      ? "Some prices are unavailable. Showing last available comparison prices."
      : "";
    return !missingPrices;
  } catch (error) {
    if (
      requestNumber !== comparisonRefreshNumber ||
      !requestedSymbols.some((symbol) => comparisonSymbols.includes(symbol))
    ) {
      return true;
    }
    comparisonStatus.textContent = "Showing last available comparison prices.";
    return false;
  }
}

function initComparison() {
  const comparisonButton = document.getElementById("compare-symbol");

  comparisonButton.addEventListener("click", function () {
    const quote = getSelectedQuote();
    if (quote === null) {
      return;
    }

    if (comparisonSymbols.includes(quote.symbol)) {
      removeFromComparison(quote.symbol);
      return;
    }
    if (comparisonSymbols.length >= 5) {
      return;
    }

    comparisonSymbols.push(quote.symbol);
    comparisonQuotes[quote.symbol] = quote;
    renderComparison();
    updateCompareButton();
  });

  renderComparison();
  updateCompareButton();
}
/* END Puhize Shillova. */
