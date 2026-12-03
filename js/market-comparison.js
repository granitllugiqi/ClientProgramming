/* BEGIN Puhize Shillova. */
const comparisonSymbols = [];
const comparisonQuotes = {};

function formatPairLabel(symbol) {
    return symbol.replace("USDT", "") + "/USDT";
}

function createChangeCell(text, change) {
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

    rows.innerHTML = "";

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
        row.appendChild(createChangeCell(changeText, change));
        row.appendChild(createChangeCell(formatPercent(percent), percent));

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
}

async function refreshComparison() {
    if (comparisonSymbols.length === 0) {
        return;
    }

    const status = document.getElementById("comparison-status");

    try {
        const quotes = await fetchQuotes(comparisonSymbols);

        if (quotes.length === 0) {
            status.textContent = "No data returned. Showing last available comparison prices.";
            return;
        }

        for (const quote of quotes) {
            if (comparisonSymbols.includes(quote.symbol)) {
                comparisonQuotes[quote.symbol] = quote;
            }
        }

        renderComparison();
        status.textContent = "";
    } catch (error) {
        status.textContent = "Showing last available comparison prices.";
    }
}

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

        comparisonSymbols.push(quote.symbol);
        comparisonQuotes[quote.symbol] = quote;
        renderComparison();
        updateCompareButton();
    });

    renderComparison();
    updateCompareButton();
}
/* END Puhize Shillova. */
