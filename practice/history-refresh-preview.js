/* BEGIN Lorand Pervizaj. */
let previewHistoryPair = "BTCUSDT";

async function fetchMarketJson(path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(
      "https://data-api.binance.vision/api/v3" + path,
      {
        signal: controller.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      },
    );
    if (response.status === 429 || response.status === 418) {
      throw new Error(
        "The provider's request limit was reached. Wait before retrying.",
      );
    }
    if (!response.ok)
      throw new Error(
        "Could not retrieve history (HTTP " + response.status + ").",
      );
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError")
      throw new Error("The history request timed out. Try again.");
    if (error instanceof TypeError)
      throw new Error(
        "Unable to connect to Binance. Check your connection or regional availability.",
      );
    if (error instanceof SyntaxError)
      throw new Error("The provider returned unreadable history data.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: Number(value) < 1 ? 8 : 2,
  }).format(Number(value));
}

async function refreshSelectedMarket() {
  return await loadPriceHistory(previewHistoryPair);
}

document.addEventListener("DOMContentLoaded", () => {
  initHistoryAndRefresh();
  document.querySelectorAll("[data-preview-pair]").forEach((button) => {
    button.addEventListener("click", () => {
      previewHistoryPair = button.dataset.previewPair;
      loadPriceHistory(previewHistoryPair);
    });
  });
  document
    .getElementById("preview-theme")
    .addEventListener("click", (event) => {
      const dark = document.documentElement.dataset.bsTheme !== "dark";
      document.documentElement.dataset.bsTheme = dark ? "dark" : "light";
      event.currentTarget.textContent = dark
        ? "Preview light mode"
        : "Preview dark mode";
      event.currentTarget.setAttribute("aria-pressed", String(dark));
    });
  loadPriceHistory(previewHistoryPair);
});
/* END Lorand Pervizaj. */
