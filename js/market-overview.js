/* BEGIN Granit Llugiqi. */
const popularPairs = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT'];
let overviewQuotes = [];
let overviewPriceMoves = {};

function isLettersAndDigits(text) {
    if (text.length === 0) {
        return false;
    }
    for (let i = 0; i < text.length; i++) {
        const character = text[i];
        const isLetter = character >= 'A' && character <= 'Z';
        const isDigit = character >= '0' && character <= '9';
        if (!isLetter && !isDigit) {
            return false;
        }
    }
    return true;
}

function normalizeSymbol(value) {
    let symbol = value.trim().toUpperCase();

    if (symbol.substring(symbol.length - 5) === '/USDT') {
        symbol = symbol.substring(0, symbol.length - 5);
    } else if (symbol.substring(symbol.length - 4) === 'USDT') {
        symbol = symbol.substring(0, symbol.length - 4);
    }

    if (!isLettersAndDigits(symbol)) {
        return null;
    }
    return symbol + 'USDT';
}

function handleSearch(event) {
    event.preventDefault();

    const symbolInput = document.getElementById('symbol-input');
    const searchFeedback = document.getElementById('search-feedback');
    const symbol = normalizeSymbol(symbolInput.value);

    if (symbol === null) {
        searchFeedback.textContent = 'Enter a valid crypto symbol, for example BTC';
        symbolInput.classList.add('is-invalid');
        return;
    }

    searchFeedback.textContent = '';
    symbolInput.classList.remove('is-invalid');
    selectMarket(symbol);
}

function initOverview() {
    const searchForm = document.getElementById('search-form');
    searchForm.addEventListener('submit', handleSearch);

    const overviewFilter = document.getElementById('overview-filter');
    overviewFilter.addEventListener('change', renderOverview);

    document.addEventListener('keypress', function (event) {
        const symbolInput = document.getElementById('symbol-input');
        if (event.key === '/' && event.target !== symbolInput) {
            event.preventDefault();
            symbolInput.focus();
        }
    });
}

function showOverviewStatus(message, isError) {
    const overviewStatus = document.getElementById('overview-status');
    overviewStatus.textContent = message;
    if (isError) {
        overviewStatus.className = 'alert alert-danger py-2 small mb-2';
        overviewStatus.setAttribute('role', 'alert');
    } else {
        overviewStatus.className = 'small text-body-secondary mb-2';
        overviewStatus.setAttribute('role', 'status');
    }
}

function createNumberCell(text) {
    const cell = document.createElement('td');
    cell.className = 'text-end';
    cell.textContent = text;
    return cell;
}

function pairLabel(symbol) {
    return symbol.substring(0, symbol.length - 4) + '/USDT';
}

function createCoinIcon(symbol) {
    const folder = document.getElementById('overview').getAttribute('data-icon-folder');
    const baseSymbol = symbol.substring(0, symbol.length - 4).toLowerCase();
    const icon = document.createElement('img');
    icon.src = folder + baseSymbol + '.svg';
    icon.alt = '';
    icon.width = 24;
    icon.height = 24;
    icon.className = 'rounded-circle coin-icon';
    icon.addEventListener('error', function () {
        icon.style.display = 'none';
    });
    return icon;
}

function createCoinLabel(symbol) {
    const label = document.createElement('span');
    label.className = 'd-inline-flex align-items-center gap-2';
    const name = document.createElement('span');
    name.className = 'coin-name';
    name.textContent = pairLabel(symbol);
    label.appendChild(createCoinIcon(symbol));
    label.appendChild(name);
    return label;
}

function createPairButton(symbol) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-link p-0 pair-button';
    button.appendChild(createCoinLabel(symbol));
    button.addEventListener('click', function () {
        selectMarket(symbol);
    });
    return button;
}

function createChangeCell(percentText) {
    const change = Number(percentText);
    const cell = createNumberCell(formatPercent(change));

    if (change > 0) {
        cell.textContent = '↑ ' + cell.textContent;
        cell.classList.add('text-success');
    } else if (change < 0) {
        cell.textContent = '↓ ' + cell.textContent;
        cell.classList.add('text-danger');
    } else {
        cell.classList.add('text-body-secondary');
    }
    return cell;
}

function matchesFilter(quote, filter) {
    const change = Number(quote.priceChangePercent);
    if (filter === 'gainers') {
        return change > 0;
    }
    if (filter === 'losers') {
        return change < 0;
    }
    return true;
}

function showEmptyFilterRow(overviewRows) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.setAttribute('colspan', '4');
    cell.className = 'text-body-secondary';
    cell.textContent = 'No pairs match this filter.';
    row.appendChild(cell);
    overviewRows.appendChild(row);
}

function renderOverview() {
    const overviewRows = document.getElementById('overview-rows');
    const filter = document.getElementById('overview-filter').value;
    let shownRows = 0;
    overviewRows.textContent = '';

    for (let i = 0; i < overviewQuotes.length; i++) {
        const quote = overviewQuotes[i];
        if (matchesFilter(quote, filter)) {
            const row = document.createElement('tr');

            const pairCell = document.createElement('td');
            pairCell.appendChild(createPairButton(quote.symbol));

            row.appendChild(pairCell);
            const priceCell = createNumberCell(formatPrice(quote.lastPrice));
            if (overviewPriceMoves[quote.symbol] === 'up') {
                priceCell.classList.add('price-flash-up');
            } else if (overviewPriceMoves[quote.symbol] === 'down') {
                priceCell.classList.add('price-flash-down');
            }
            row.appendChild(priceCell);
            row.appendChild(createChangeCell(quote.priceChangePercent));
/* END Granit Llugiqi. */
/* BEGIN Lorand Pervizaj. */
            const volumeCell = createNumberCell(formatPrice(quote.quoteVolume));
            volumeCell.classList.add('market-volume-cell');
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
    element.classList.remove('text-success', 'text-danger');

    if (quote === null) {
        element.textContent = emptyText;
        return;
    }

    const change = Number(quote.priceChangePercent);
    const changeText = document.createElement('div');
    if (change > 0) {
        changeText.textContent = '↑ ' + formatPercent(change);
        element.classList.add('text-success');
    } else {
        changeText.textContent = '↓ ' + formatPercent(change);
        element.classList.add('text-danger');
    }

    const coinLabel = createCoinLabel(quote.symbol);
    coinLabel.classList.add('text-body');
    element.textContent = '';
    element.appendChild(coinLabel);
    element.appendChild(changeText);
}

function renderTopMovers() {
    let topGainer = null;
    let topLoser = null;

    for (let i = 0; i < overviewQuotes.length; i++) {
        const quote = overviewQuotes[i];
        const change = Number(quote.priceChangePercent);

        if (change > 0 && (topGainer === null || change > Number(topGainer.priceChangePercent))) {
            topGainer = quote;
        }
        if (change < 0 && (topLoser === null || change < Number(topLoser.priceChangePercent))) {
            topLoser = quote;
        }
    }

    showTopMover('top-gainer', topGainer, 'No gainers in this list');
    showTopMover('top-loser', topLoser, 'No losers in this list');
}

function renderMarketMood() {
    let rising = 0;
    let falling = 0;
    for (let i = 0; i < overviewQuotes.length; i++) {
        const change = Number(overviewQuotes[i].priceChangePercent);
        if (change > 0) {
            rising = rising + 1;
        } else if (change < 0) {
            falling = falling + 1;
        }
    }
    const total = overviewQuotes.length;
    const flat = total - rising - falling;

    const moodText = document.getElementById('market-mood-text');
    if (rising > falling) {
        moodText.textContent = 'Mostly rising';
        moodText.className = 'fw-semibold text-success';
    } else if (falling > rising) {
        moodText.textContent = 'Mostly falling';
        moodText.className = 'fw-semibold text-danger';
    } else {
        moodText.textContent = 'Mixed market';
        moodText.className = 'fw-semibold text-body-secondary';
    }

    let countText = '↑ ' + rising + ' rising · ↓ ' + falling + ' falling';
    if (flat > 0) {
        countText = countText + ' · ' + flat + ' flat';
    }
    document.getElementById('market-mood-count').textContent = countText;

    document.getElementById('market-mood-up').style.width = (rising / total * 100) + '%';
    document.getElementById('market-mood-down').style.width = (falling / total * 100) + '%';
    document.getElementById('market-mood-bar').setAttribute('aria-label', rising + ' of ' + total + ' pairs rising, ' + falling + ' falling');
}

function findPriceMoves(newQuotes) {
    const moves = {};
    for (let i = 0; i < overviewQuotes.length; i++) {
        const oldQuote = overviewQuotes[i];
        for (let j = 0; j < newQuotes.length; j++) {
            if (newQuotes[j].symbol === oldQuote.symbol) {
                const oldPrice = Number(oldQuote.lastPrice);
                const newPrice = Number(newQuotes[j].lastPrice);
                if (newPrice > oldPrice) {
                    moves[oldQuote.symbol] = 'up';
                } else if (newPrice < oldPrice) {
                    moves[oldQuote.symbol] = 'down';
                }
            }
        }
    }
    return moves;
}

async function loadMarketOverview() {
    showOverviewStatus('Loading Binance pairs…', false);

    try {
        const quotes = await fetchQuotes(popularPairs);

        if (quotes.length === 0) {
            showOverviewStatus('No market data returned.', true);
            return false;
        }

        overviewPriceMoves = findPriceMoves(quotes);
        overviewQuotes = quotes;
        renderOverview();
        overviewPriceMoves = {};
        renderTopMovers();
        renderMarketMood();
        showOverviewStatus('', false);
        return true;
    } catch (error) {
        showOverviewStatus('Could not update the popular pairs. Try again later.', true);
        return false;
    }
}
/* END Granit Llugiqi. */
