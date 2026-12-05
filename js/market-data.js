/* BEGIN Rinor Berisha. */
const marketBaseUrl = 'https://data-api.binance.vision/api/v3';
let selectedQuote = null;

async function canReachBinance() {
    try {
        const response = await fetch(marketBaseUrl + '/ping');
        return response.ok;
    } catch (error) {
        return false;
    }
}

async function fetchMarketJson(path) {
    let response;
    try {
        response = await fetch(marketBaseUrl + path);
    } catch (error) {
        if (await canReachBinance()) {
            throw new Error('Binance does not list this pair. Check the symbol.');
        }
        throw new Error('Could not reach Binance. Check your connection and try again.');
    }

    if (!response.ok) {
        throw new Error('Binance returned an error (status ' + response.status + '). Try again later.');
    }
    return await response.json();
}

async function fetchQuotes(symbols) {
    if (symbols.length === 0) {
        return [];
    }

    const path = '/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(symbols));
    const data = await fetchMarketJson(path);

    if (!data || !data.length) {
        return [];
    }
    return data;
}

function isMissing(value) {
    return value === undefined || value === null || value === '' || isNaN(Number(value));
}

function addThousandsCommas(digits) {
    let result = '';
    let count = 0;
    for (let i = digits.length - 1; i >= 0; i--) {
        result = digits[i] + result;
        count = count + 1;
        if (count % 3 === 0 && i > 0) {
            result = ',' + result;
        }
    }
    return result;
}

function formatPrice(value) {
    if (isMissing(value)) {
        return '—';
    }

    const number = Number(value);
    if (number < 1) {
        return String(parseFloat(number.toFixed(8)));
    }

    const text = number.toFixed(2);
    const dotPosition = text.length - 3;
    return addThousandsCommas(text.substring(0, dotPosition)) + text.substring(dotPosition);
}

function formatPercent(value) {
    if (isMissing(value)) {
        return '—';
    }

    const number = Number(value);
    if (number.toFixed(2) === '0.00' || number.toFixed(2) === '-0.00') {
        return '0.00%';
    }
    if (number > 0) {
        return '+' + number.toFixed(2) + '%';
    }
    return '−' + (number * -1).toFixed(2) + '%';
}

function quotePairLabel(symbol) {
    return symbol.substring(0, symbol.length - 4) + '/USDT';
}

function showQuoteStatus(message, isError) {
    const quoteStatus = document.getElementById('quote-status');
    quoteStatus.textContent = message;
    if (isError) {
        quoteStatus.className = 'alert alert-danger py-2 small mt-3 mb-0';
        quoteStatus.setAttribute('role', 'alert');
    } else {
        quoteStatus.className = 'small text-body-secondary mt-2';
        quoteStatus.setAttribute('role', 'status');
    }
}

function renderQuoteChange(quote) {
    const quoteChange = document.getElementById('quote-change');
    const change = Number(quote.priceChange);
    const percent = ' (' + formatPercent(quote.priceChangePercent) + ')';

    if (change > 0) {
        quoteChange.textContent = '↑ +' + formatPrice(change) + ' USDT' + percent;
        quoteChange.className = 'fw-semibold text-success';
    } else if (change < 0) {
        quoteChange.textContent = '↓ −' + formatPrice(change * -1) + ' USDT' + percent;
        quoteChange.className = 'fw-semibold text-danger';
    } else {
        quoteChange.textContent = '0.00 USDT' + percent;
        quoteChange.className = 'fw-semibold text-body-secondary';
    }
}

function renderQuote(quote) {
    document.getElementById('quote-symbol').textContent = quotePairLabel(quote.symbol);
    document.getElementById('quote-price').textContent = formatPrice(quote.lastPrice);
    document.getElementById('quote-high').textContent = formatPrice(quote.highPrice);
    document.getElementById('quote-low').textContent = formatPrice(quote.lowPrice);
    document.getElementById('quote-time').textContent = new Date(quote.closeTime).toLocaleString();
    renderQuoteChange(quote);
}

function getSelectedQuote() {
    return selectedQuote;
}

/* END Rinor Berisha. */
/* BEGIN Lorand Pervizaj. */
let marketSelectionRequest = 0;

function setMarketLoading(loading) {
    const quoteCard = document.getElementById('quote');
    quoteCard.classList.toggle('is-loading', loading);
    quoteCard.setAttribute('aria-busy', String(loading));
    ['search-button', 'quote-refresh', 'save-symbol', 'compare-symbol'].forEach(function (id) {
        const button = document.getElementById(id);
        if (button) button.disabled = loading;
    });
    if (!loading) {
        if (typeof updateWatchlistButton === 'function') updateWatchlistButton();
        if (typeof updateCompareButton === 'function') updateCompareButton();
    }
}

async function selectMarket(symbol) {
    const requestNumber = ++marketSelectionRequest;
    setMarketLoading(true);
    showQuoteStatus('Loading ' + quotePairLabel(symbol) + '…', false);

    try {
        const quotes = await fetchQuotes([symbol]);
        if (requestNumber !== marketSelectionRequest) return false;

        if (quotes.length === 0) {
            showQuoteStatus('No data returned for this pair.', true);
            return false;
        }

        selectedQuote = quotes[0];
        renderQuote(selectedQuote);
        showQuoteStatus('', false);
        if (typeof updateWatchlistButton === 'function') updateWatchlistButton();
        if (typeof updateCompareButton === 'function') updateCompareButton();
        const historyLoaded = await loadPriceHistory(symbol);
        return historyLoaded !== false && requestNumber === marketSelectionRequest;
    } catch (error) {
        if (requestNumber !== marketSelectionRequest) return false;
        showQuoteStatus(error.message, true);
        return false;
    } finally {
        if (requestNumber === marketSelectionRequest) setMarketLoading(false);
    }
}
/* END Lorand Pervizaj. */
/* BEGIN Rinor Berisha. */

async function refreshSelectedMarket() {
/* END Rinor Berisha. */
/* BEGIN Riga Sadiku. */
    return selectMarket(selectedQuote === null ? 'BTCUSDT' : selectedQuote.symbol);
/* END Riga Sadiku. */
/* BEGIN Rinor Berisha. */
}

document.addEventListener('DOMContentLoaded', function () {
    const quoteRefresh = document.getElementById('quote-refresh');
    quoteRefresh.addEventListener('click', function () {
        refreshSelectedMarket();
    });

    initOverview();
    initHistoryAndRefresh();
/* END Rinor Berisha. */
/* BEGIN Lorand Pervizaj. */
    if (typeof initWatchlistAndTheme === 'function') initWatchlistAndTheme();
    if (typeof initComparison === 'function') initComparison();
/* END Lorand Pervizaj. */
/* BEGIN Rinor Berisha. */

    loadMarketOverview();
/* END Rinor Berisha. */
/* BEGIN Riga Sadiku. */
    refreshSelectedMarket();
/* END Riga Sadiku. */
/* BEGIN Rinor Berisha. */
});
/* END Rinor Berisha. */
