/* BEGIN Lorand Pervizaj. */
let historyRequestNumber = 0;
let historyDisplayedSymbol = "";
let historyRefreshTimer = null;
let historyRefreshBusy = false;
let historyControlsReady = false;

function setHistoryMessage(message, isError = false) {
  const status = document.getElementById("history-status");
  status.textContent = message;
  status.className = isError
    ? "alert alert-danger py-2 mt-3 mb-0 small"
    : "small text-body-secondary mt-3 mb-0";
  status.setAttribute("role", isError ? "alert" : "status");
}

async function loadPriceHistory(symbol) {
  const requestNumber = ++historyRequestNumber;
  const rows = document.getElementById("history-rows");
  const card = document.getElementById("history");
  const title = document.getElementById("history-title");
  const pair = typeof symbol === "string" ? symbol.trim().toUpperCase() : "";

  if (!rows || !card || !title || !document.getElementById("history-status")) {
    return false;
  }

  if (pair !== historyDisplayedSymbol) {
    rows.replaceChildren();
    historyDisplayedSymbol = "";
  }
  title.textContent = "7-day price history";
  card.setAttribute("aria-busy", "true");

  try {
    if (!/^[A-Z0-9]{2,20}USDT$/.test(pair)) {
      throw new Error("Select a valid USDT pair to view its history.");
    }
    title.textContent += " · " + pair.slice(0, -4) + "/USDT";
    if (
      typeof fetchMarketJson !== "function" ||
      typeof formatPrice !== "function"
    ) {
      throw new Error("History is waiting for the shared market-data helpers.");
    }

    setHistoryMessage("Loading history…");
    const candles = await fetchMarketJson(
      "/klines?symbol=" + encodeURIComponent(pair) + "&interval=1d&limit=8",
    );
    if (requestNumber !== historyRequestNumber) return false;
    if (!Array.isArray(candles)) {
      throw new Error("The provider returned an invalid history response.");
    }

    const now = Date.now();
    const completedDays = [];
    const dates = new Set();

    for (const candle of candles) {
      if (!Array.isArray(candle)) continue;
      const openTime = Number(candle[0]);
      const closePrice = Number(candle[4]);
      const closeTime = Number(candle[6]);
      if (
        !Number.isFinite(openTime) ||
        openTime <= 0 ||
        !Number.isFinite(closeTime) ||
        closeTime < openTime ||
        closeTime >= now ||
        !Number.isFinite(closePrice) ||
        closePrice <= 0 ||
        Number.isNaN(new Date(openTime).getTime())
      )
        continue;

      const date = new Date(openTime).toISOString().slice(0, 10);
      if (dates.has(date)) continue;
      dates.add(date);
      completedDays.push({ date, openTime, closePrice });
    }

    completedDays.sort((first, second) => second.openTime - first.openTime);
    const historyDays = completedDays.slice(0, 7);
    if (historyDays.length === 0) {
      throw new Error("No historical data returned for this pair.");
    }

    rows.replaceChildren();
    for (const day of historyDays) {
      const row = document.createElement("tr");
      const dateCell = document.createElement("th");
      const priceCell = document.createElement("td");
      dateCell.scope = "row";
      dateCell.className = "fw-normal";
      dateCell.textContent = day.date;
      priceCell.className = "text-end";
      priceCell.textContent = formatPrice(day.closePrice);
      row.appendChild(dateCell);
      row.appendChild(priceCell);
      rows.appendChild(row);
    }

    historyDisplayedSymbol = pair;
    setHistoryMessage(
      "Showing " +
        historyDays.length +
        " completed day" +
        (historyDays.length === 1 ? "" : "s") +
        ". Updated " +
        new Date().toLocaleTimeString() +
        ". Today's unfinished candle is excluded.",
    );
    return true;
  } catch (error) {
    if (requestNumber !== historyRequestNumber) return false;
    const retained =
      historyDisplayedSymbol === pair && rows.children.length > 0;
    setHistoryMessage(
      (retained ? "Showing last available history. " : "") +
        (error instanceof Error
          ? error.message
          : "Could not load price history."),
      true,
    );
    return false;
  } finally {
    if (requestNumber === historyRequestNumber)
      card.removeAttribute("aria-busy");
  }
}

function setRefreshMessage(message, isError = false) {
  const status = document.getElementById("refresh-status");
  status.textContent = message;
  status.className = isError
    ? "small text-danger mb-0 mt-2"
    : "small text-body-secondary mb-0 mt-2";
}

async function refreshDashboard() {
  if (historyRefreshBusy) return false;
  historyRefreshBusy = true;
  setRefreshMessage("Refreshing available dashboard sections…");

  const sections = [
    { name: "Selected quote", refresh: window.refreshSelectedMarket },
    { name: "Overview", refresh: window.loadMarketOverview },
    { name: "Watchlist", refresh: window.refreshWatchlist },
    { name: "Comparison", refresh: window.refreshComparison },
  ];
  const available = sections.filter(
    (section) => typeof section.refresh === "function",
  );
  const missing = sections.filter(
    (section) => typeof section.refresh !== "function",
  );

  try {
    const results = await Promise.allSettled(
      available.map((section) =>
        Promise.resolve().then(() => section.refresh()),
      ),
    );
    const failed = available.filter(
      (section, index) =>
        results[index].status === "rejected" || results[index].value === false,
    );
    const prefix = historyRefreshTimer === null ? "Auto-refresh paused. " : "";

    if (available.length === 0) {
      setRefreshMessage(
        prefix + "Waiting for dashboard refresh functions to be connected.",
        true,
      );
      return false;
    }

    let message =
      prefix +
      "Last refresh cycle finished at " +
      new Date().toLocaleTimeString() +
      ".";
    if (failed.length)
      message +=
        " Could not refresh: " +
        failed.map((section) => section.name).join(", ") +
        ".";
    if (missing.length)
      message +=
        " Not connected yet: " +
        missing.map((section) => section.name).join(", ") +
        ".";
    if (!failed.length && !missing.length)
      message += " Check section messages for data availability.";
    setRefreshMessage(message, failed.length > 0);
    return failed.length === 0 && missing.length === 0;
  } finally {
    historyRefreshBusy = false;
  }
}

function stopHistoryAutoRefresh() {
  clearInterval(historyRefreshTimer);
  historyRefreshTimer = null;
  const button = document.getElementById("auto-refresh");
  if (button) {
    button.textContent = "Start auto-refresh";
    button.setAttribute("aria-pressed", "false");
  }
  if (document.getElementById("refresh-status")) {
    setRefreshMessage("Auto-refresh paused.");
  }
}

function startHistoryAutoRefresh() {
  const minutes = Number(document.getElementById("refresh-minutes").value);
  stopHistoryAutoRefresh();
  if (![1, 2, 5, 10].includes(minutes)) {
    setRefreshMessage(
      "Choose a refresh interval of 1, 2, 5, or 10 minutes.",
      true,
    );
    return;
  }
  historyRefreshTimer = setInterval(refreshDashboard, minutes * 60 * 1000);
  const button = document.getElementById("auto-refresh");
  button.textContent = "Stop auto-refresh";
  button.setAttribute("aria-pressed", "true");
  setRefreshMessage(
    "Refreshing every " +
      minutes +
      " minute" +
      (minutes === 1 ? "" : "s") +
      ".",
  );
}

function initHistoryAndRefresh() {
  if (historyControlsReady) return;
  const button = document.getElementById("auto-refresh");
  const interval = document.getElementById("refresh-minutes");
  if (!button || !interval || !document.getElementById("refresh-status"))
    return;
  historyControlsReady = true;
  stopHistoryAutoRefresh();
  button.addEventListener("click", () => {
    if (historyRefreshTimer === null) startHistoryAutoRefresh();
    else stopHistoryAutoRefresh();
  });
  interval.addEventListener("change", () => {
    if (historyRefreshTimer !== null) startHistoryAutoRefresh();
  });
  window.addEventListener("pagehide", stopHistoryAutoRefresh);
}
/* END Lorand Pervizaj. */
