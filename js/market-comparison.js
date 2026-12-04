/* BEGIN Puhize Shillova. */
const comparisonSymbols = [];
const comparisonQuotes = {};

function formatPairLabel(symbol) {
    return symbol.replace("USDT", "") + "/USDT";
}

/* END Puhize Shillova. */
/* BEGIN Lorand Pervizaj. */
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
/* END Lorand Pervizaj. */
/* BEGIN Puhize Shillova. */

function removeFromComparison(symbol) {
    const index = comparisonSymbols.indexOf(symbol);
    if (index !== -1) {
        comparisonSymbols.splice(index, 1);
        delete comparisonQuotes[symbol];
    }
    renderComparison();
    updateCompareButton();
}

function renderComparison() {
    const rows = document.getElementById("comparison-rows");
    const tableWrapper = document.getElementById("comparison-table");
    const status = document.getElementById("comparison-status");

/* END Puhize Shillova. */
/* BEGIN Lorand Pervizaj. */
    rows.replaceChildren();
    const count = document.getElementById("comparison-count");
    if (count) count.textContent = comparisonSymbols.length + " / 5";
/* END Lorand Pervizaj. */
/* BEGIN Puhize Shillova. */

    if (comparisonSymbols.length === 0) {
        tableWrapper.classList.add("d-none");
        status.textContent = "Open a coin and select Add to compare.";
        return;
    }

    tableWrapper.classList.remove("d-none");
    status.textContent = "";

    for (const symbol of comparisonSymbols) {
        const quote = comparisonQuotes[symbol];
        const change = Number(quote.priceChange);
        const percent = Number(quote.priceChangePercent);

        const row = document.createElement("tr");

        const pairCell = document.createElement("th");
        pairCell.setAttribute("scope", "row");
        pairCell.textContent = formatPairLabel(symbol);
        row.appendChild(pairCell);

        const priceCell = document.createElement("td");
        priceCell.classList.add("text-end");
        priceCell.textContent = formatPrice(quote.lastPrice);
        row.appendChild(priceCell);

        let changeText = formatPrice(Math.abs(change));
        if (change > 0) {
            changeText = "+" + changeText;
        } else if (change < 0) {
            changeText = "−" + changeText;
        }
/* END Puhize Shillova. */
/* BEGIN Lorand Pervizaj. */
        row.appendChild(createComparisonChangeCell(changeText, change));
        row.appendChild(createComparisonChangeCell(formatPercent(percent), percent));
/* END Lorand Pervizaj. */
/* BEGIN Puhize Shillova. */

        const actionCell = document.createElement("td");
        actionCell.classList.add("text-end");
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-sm btn-outline-danger compare-remove";
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", "Remove " + formatPairLabel(symbol) + " from comparison");
        removeButton.addEventListener("click", function () {
            removeFromComparison(symbol);
        });
        actionCell.appendChild(removeButton);
        row.appendChild(actionCell);

        rows.appendChild(row);
    }
}

function updateCompareButton() {
    const button = document.getElementById("compare-symbol");
    const quote = getSelectedQuote();

    if (quote === null) {
        button.disabled = true;
        button.textContent = "Add to compare";
        return;
    }

    button.disabled = false;
    if (comparisonSymbols.includes(quote.symbol)) {
        button.textContent = "Remove from comparison";
    } else {
        button.textContent = "Add to compare";
    }
/* END Puhize Shillova. */
/* BEGIN Lorand Pervizaj. */
    if (comparisonSymbols.length >= 5 && !comparisonSymbols.includes(quote.symbol)) {
        button.disabled = true;
        button.textContent = "Comparison full (5)";
    }
/* END Lorand Pervizaj. */
/* BEGIN Puhize Shillova. */
}

/* END Puhize Shillova. */
/* BEGIN Lorand Pervizaj. */
async function refreshComparison() {
    if (comparisonSymbols.length === 0) {
        return true;
    }

    const status = document.getElementById("comparison-status");

    try {
        const quotes = await fetchQuotes(comparisonSymbols);

        if (quotes.length === 0) {
            status.textContent = "No data returned. Showing last available comparison prices.";
            return false;
        }

        for (const quote of quotes) {
            if (comparisonSymbols.includes(quote.symbol)) {
                comparisonQuotes[quote.symbol] = quote;
            }
        }

        renderComparison();
        status.textContent = "";
        return true;
    } catch (error) {
        status.textContent = "Showing last available comparison prices.";
        return false;
    }
}
/* END Lorand Pervizaj. */
/* BEGIN Puhize Shillova. */

function initComparison() {
    const button = document.getElementById("compare-symbol");

    button.addEventListener("click", function () {
        const quote = getSelectedQuote();
        if (quote === null) {
            return;
        }

        if (comparisonSymbols.includes(quote.symbol)) {
            removeFromComparison(quote.symbol);
            return;
        }
/* END Puhize Shillova. */
/* BEGIN Lorand Pervizaj. */
        if (comparisonSymbols.length >= 5) return;
/* END Lorand Pervizaj. */
/* BEGIN Puhize Shillova. */

        comparisonSymbols.push(quote.symbol);
        comparisonQuotes[quote.symbol] = quote;
        renderComparison();
        updateCompareButton();
    });

    renderComparison();
    updateCompareButton();
}
/* END Puhize Shillova. */
