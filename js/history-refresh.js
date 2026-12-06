/* BEGIN Lorand Pervizaj. */
let historyRequestNumber = 0;
let historyDisplayedSymbol = "";
let historyRefreshTimer = null;
let historyRefreshBusy = false;
let historyControlsReady = false;

function setHistoryMessage(message, isError = false) {
  const historyStatus = document.getElementById("history-status");
  historyStatus.textContent = message;
  historyStatus.className = isError
    ? "alert alert-danger py-2 mt-3 mb-0 small"
    : "small text-body-secondary mt-3 mb-0";
  historyStatus.setAttribute("role", isError ? "alert" : "status");
}

async function loadPriceHistory(symbol) {
  const requestNumber = ++historyRequestNumber;
  const historyRows = document.getElementById("history-rows");
  const historyCard = document.getElementById("history");
  const historyTitle = document.getElementById("history-title");
  const normalizedSymbol =
    typeof symbol === "string" ? symbol.trim().toUpperCase() : "";

  if (normalizedSymbol !== historyDisplayedSymbol) {
    historyRows.replaceChildren();
    historyDisplayedSymbol = "";
  }
  historyTitle.textContent = "7-day price history";
  historyCard.setAttribute("aria-busy", "true");

  try {
    if (!/^[A-Z0-9]{2,20}USDT$/.test(normalizedSymbol)) {
      throw new Error("Select a valid USDT pair to view its history.");
    }
    historyTitle.textContent += " · " + formatPairLabel(normalizedSymbol);
    setHistoryMessage("Loading history…");
    const candles = await fetchMarketJson(
      "/klines?symbol=" +
        encodeURIComponent(normalizedSymbol) +
        "&interval=1d&limit=8",
    );
    if (requestNumber !== historyRequestNumber) {
      return false;
    }
    if (!Array.isArray(candles)) {
      throw new Error("The provider returned an invalid history response.");
    }

    const currentTimestamp = Date.now();
    const completedDays = [];
    const seenDates = new Set();

    for (const candle of candles) {
      if (!Array.isArray(candle)) {
        continue;
      }
      const openTime = Number(candle[0]);
      const closePrice = Number(candle[4]);
      const closeTime = Number(candle[6]);
      if (
        !Number.isFinite(openTime) ||
        openTime <= 0 ||
        !Number.isFinite(closeTime) ||
        closeTime < openTime ||
        closeTime >= currentTimestamp ||
        !Number.isFinite(closePrice) ||
        closePrice <= 0 ||
        Number.isNaN(new Date(openTime).getTime())
      ) {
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

    historyRows.replaceChildren();
    for (const day of historyDays) {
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

    historyDisplayedSymbol = normalizedSymbol;
    setHistoryMessage(
      `Showing ${historyDays.length} completed day${historyDays.length === 1 ? "" : "s"}. ` +
        `Updated ${new Date().toLocaleTimeString()}. Today's unfinished candle is excluded.`,
    );
    return true;
  } catch (error) {
    if (requestNumber !== historyRequestNumber) {
      return false;
    }
    const retained =
      historyDisplayedSymbol === normalizedSymbol &&
      historyRows.children.length > 0;
    setHistoryMessage(
      (retained ? "Showing last available history. " : "") +
        (error instanceof Error
          ? error.message
          : "Could not load price history."),
      true,
    );
    return false;
  } finally {
    if (requestNumber === historyRequestNumber) {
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
  if (historyRefreshBusy) {
    return false;
  }
  historyRefreshBusy = true;
  setRefreshMessage("Refreshing dashboard sections…");
  const dashboardSections = [
    { name: "Selected quote", refresh: refreshSelectedMarket },
    { name: "Overview", refresh: loadMarketOverview },
    { name: "Watchlist", refresh: refreshWatchlist },
    { name: "Comparison", refresh: refreshComparison },
  ];
  try {
    const refreshResults = await Promise.allSettled(
      dashboardSections.map(async (section) => section.refresh()),
    );
    const failedSections = dashboardSections.filter(
      (section, sectionIndex) =>
        refreshResults[sectionIndex].status === "rejected" ||
        refreshResults[sectionIndex].value === false,
    );
    const refreshStatusPrefix =
      historyRefreshTimer === null ? "Auto-refresh paused. " : "";
    let message = `${refreshStatusPrefix}Last refresh cycle finished at ${new Date().toLocaleTimeString()}.`;
    if (failedSections.length) {
      message += ` Could not refresh: ${failedSections.map((section) => section.name).join(", ")}.`;
    }
    setRefreshMessage(message, failedSections.length > 0);
    return failedSections.length === 0;
  } finally {
    historyRefreshBusy = false;
  }
}

function stopHistoryAutoRefresh() {
  clearInterval(historyRefreshTimer);
  historyRefreshTimer = null;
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
  const refreshIntervalMinutes = Number(
    document.getElementById("refresh-minutes").value,
  );
  stopHistoryAutoRefresh();
  if (![1, 2, 5, 10].includes(refreshIntervalMinutes)) {
    setRefreshMessage(
      "Choose a refresh interval of 1, 2, 5, or 10 minutes.",
      true,
    );
    return;
  }
  historyRefreshTimer = setInterval(
    refreshDashboard,
    refreshIntervalMinutes * 60 * 1000,
  );
  const autoRefreshButton = document.getElementById("auto-refresh");
  autoRefreshButton.textContent = "Stop auto-refresh";
  autoRefreshButton.setAttribute("aria-pressed", "true");
  setRefreshMessage(
    `Refreshing every ${refreshIntervalMinutes} minute${refreshIntervalMinutes === 1 ? "" : "s"}.`,
  );
}

function initHistoryAndRefresh() {
  if (historyControlsReady) {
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
  historyControlsReady = true;
  stopHistoryAutoRefresh();
  autoRefreshButton.addEventListener("click", () => {
    if (historyRefreshTimer === null) {
      startHistoryAutoRefresh();
    } else {
      stopHistoryAutoRefresh();
    }
  });
  refreshIntervalSelect.addEventListener("change", () => {
    if (historyRefreshTimer !== null) {
      startHistoryAutoRefresh();
    }
  });
  window.addEventListener("pagehide", stopHistoryAutoRefresh);
}
/* END Lorand Pervizaj. */
