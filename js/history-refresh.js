/* BEGIN Lorand Pervizaj. */
let latestHistoryRequest = 0;
let displayedSymbol = "";
let refreshTimer = null;
let isRefreshing = false;
let controlsInitialized = false;

function normalizeHistorySymbol(symbol) {
  let normalizedSymbol = "";

  if (typeof symbol === "string") {
    normalizedSymbol = symbol.trim().toUpperCase();
  }

  if (!/^[A-Z0-9]{2,20}USDT$/.test(normalizedSymbol)) {
    throw new Error("Select a valid USDT pair to view its history.");
  }

  return normalizedSymbol;
}

function isValidCandle(openTime, closeTime, closePrice, now) {
  const validOpenTime =
    Number.isFinite(openTime) &&
    openTime > 0 &&
    !Number.isNaN(new Date(openTime).getTime());

  const validCloseTime =
    Number.isFinite(closeTime) &&
    closeTime >= openTime &&
    closeTime < now;

  const validPrice =
    Number.isFinite(closePrice) && closePrice > 0;

  return validOpenTime && validCloseTime && validPrice;
}

function getCompletedDays(candles) {
  if (!Array.isArray(candles)) {
    throw new Error("The provider returned an invalid history response.");
  }

  const now = Date.now();
  const completedDays = [];
  const seenDates = new Set();

  for (const candle of candles) {
    if (!Array.isArray(candle)) {
      continue;
    }

    const openTime = Number(candle[0]);
    const closePrice = Number(candle[4]);
    const closeTime = Number(candle[6]);

    if (!isValidCandle(openTime, closeTime, closePrice, now)) {
      continue;
    }

    const date = new Date(openTime).toISOString().slice(0, 10);

    if (seenDates.has(date)) {
      continue;
    }

    seenDates.add(date);
    completedDays.push({ date, openTime, closePrice });
  }

  completedDays.sort((first, second) => second.openTime - first.openTime);
  const historyDays = completedDays.slice(0, 7);

  if (historyDays.length === 0) {
    throw new Error("No historical data returned for this pair.");
  }

  return historyDays;
}

function setHistoryMessage(message, isError = false) {
  const historyStatus = document.getElementById("history-status");

  historyStatus.textContent = message;
  historyStatus.className = isError
    ? "alert alert-danger py-2 mt-3 mb-0 small"
    : "small text-body-secondary mt-3 mb-0";
  historyStatus.setAttribute("role", isError ? "alert" : "status");
}

function renderHistoryTable(days) {
  const historyRows = document.getElementById("history-rows");
  historyRows.replaceChildren();

  for (const day of days) {
    const row = document.createElement("tr");
    const dateCell = document.createElement("th");
    const priceCell = document.createElement("td");

    dateCell.scope = "row";
    dateCell.className = "fw-normal";
    dateCell.textContent = day.date;

    priceCell.className = "text-end";
    priceCell.textContent = formatPrice(day.closePrice);

    row.append(dateCell, priceCell);
    historyRows.appendChild(row);
  }
}

async function loadPriceHistory(symbol) {
  const requestNumber = ++latestHistoryRequest;
  const historyRows = document.getElementById("history-rows");
  const historyCard = document.getElementById("history");
  const historyTitle = document.getElementById("history-title");
  let normalizedSymbol = "";

  historyTitle.textContent = "7-day price history";
  historyCard.setAttribute("aria-busy", "true");

  try {
    normalizedSymbol = normalizeHistorySymbol(symbol);

    if (normalizedSymbol !== displayedSymbol) {
      historyRows.replaceChildren();
      displayedSymbol = "";
    }

    historyTitle.textContent += " · " + formatPairLabel(normalizedSymbol);
    setHistoryMessage("Loading history…");

    const candles = await fetchMarketJson(
      "/klines?symbol=" +
        encodeURIComponent(normalizedSymbol) +
        "&interval=1d&limit=8",
    );

    if (requestNumber !== latestHistoryRequest) {
      return false;
    }

    const historyDays = getCompletedDays(candles);
    renderHistoryTable(historyDays);

    displayedSymbol = normalizedSymbol;
    setHistoryMessage(
      `Completed days: ${historyDays.length}. ` +
        `Updated ${new Date().toLocaleTimeString()}. Today's unfinished candle is excluded.`,
    );

    return true;
  } catch (error) {
    if (requestNumber !== latestHistoryRequest) {
      return false;
    }

    if (normalizedSymbol !== displayedSymbol) {
      historyRows.replaceChildren();
      displayedSymbol = "";
    }

    const retained =
      displayedSymbol === normalizedSymbol && historyRows.children.length > 0;

    let message = "Could not load price history.";

    if (error instanceof Error) {
      message = error.message;
    }

    if (retained) {
      message = "Showing last available history. " + message;
    }

    setHistoryMessage(message, true);

    return false;
  } finally {
    if (requestNumber === latestHistoryRequest) {
      historyCard.removeAttribute("aria-busy");
    }
  }
}

function setRefreshMessage(message, isError = false) {
  const refreshStatus = document.getElementById("refresh-status");

  refreshStatus.textContent = message;
  refreshStatus.className = isError
    ? "small text-danger mb-0 mt-2"
    : "small text-body-secondary mb-0 mt-2";
}

async function refreshDashboard() {
  if (isRefreshing) {
    return false;
  }

  isRefreshing = true;
  setRefreshMessage("Refreshing dashboard sections…");

  const sections = [
    { name: "Selected quote", refresh: refreshSelectedMarket },
    { name: "Overview", refresh: loadMarketOverview },
    { name: "Watchlist", refresh: refreshWatchlist },
    { name: "Comparison", refresh: refreshComparison },
  ];

  try {
    const results = await Promise.allSettled(
      sections.map(async (section) => section.refresh()),
    );

    const failedSections = sections.filter(
      (section, sectionIndex) =>
        results[sectionIndex].status === "rejected" ||
        results[sectionIndex].value === false,
    );

    const refreshStatusPrefix =
      refreshTimer === null ? "Auto-refresh paused. " : "";

    let message = `${refreshStatusPrefix}Last refresh cycle finished at ${new Date().toLocaleTimeString()}.`;

    if (failedSections.length) {
      message += ` Could not refresh: ${failedSections.map((section) => section.name).join(", ")}.`;
    }

    setRefreshMessage(message, failedSections.length > 0);

    return failedSections.length === 0;
  } finally {
    isRefreshing = false;
  }
}

function stopHistoryAutoRefresh() {
  clearInterval(refreshTimer);
  refreshTimer = null;

  const autoRefreshButton = document.getElementById("auto-refresh");

  if (autoRefreshButton) {
    autoRefreshButton.textContent = "Start auto-refresh";
    autoRefreshButton.setAttribute("aria-pressed", "false");
  }

  if (document.getElementById("refresh-status")) {
    setRefreshMessage("Auto-refresh paused.");
  }
}

function startHistoryAutoRefresh() {
  const intervalMinutes = Number(
    document.getElementById("refresh-minutes").value,
  );

  stopHistoryAutoRefresh();

  if (![1, 2, 5, 10].includes(intervalMinutes)) {
    setRefreshMessage(
      "Choose a refresh interval of 1, 2, 5, or 10 minutes.",
      true,
    );
    return;
  }
  refreshTimer = setInterval(refreshDashboard, intervalMinutes * 60 * 1000);

  const autoRefreshButton = document.getElementById("auto-refresh");
  autoRefreshButton.textContent = "Stop auto-refresh";
  autoRefreshButton.setAttribute("aria-pressed", "true");
  setRefreshMessage(`Auto-refresh interval: ${intervalMinutes} min.`);
}

function initHistoryAndRefresh() {
  if (controlsInitialized) {
    return;
  }

  const autoRefreshButton = document.getElementById("auto-refresh");
  const refreshIntervalSelect = document.getElementById("refresh-minutes");

  if (
    !autoRefreshButton ||
    !refreshIntervalSelect ||
    !document.getElementById("refresh-status")
  ) {
    return;
  }

  controlsInitialized = true;
  stopHistoryAutoRefresh();

  autoRefreshButton.addEventListener("click", () => {
    if (refreshTimer === null) {
      startHistoryAutoRefresh();
    } else {
      stopHistoryAutoRefresh();
    }
  });

  refreshIntervalSelect.addEventListener("change", () => {
    if (refreshTimer !== null) {
      startHistoryAutoRefresh();
    }
  });

  window.addEventListener("pagehide", stopHistoryAutoRefresh);
}
/* END Lorand Pervizaj. */
