/* BEGIN Granit Llugiqi. */
async function fetchQuotes(symbols) {
    const url = 'https://data-api.binance.vision/api/v3/ticker/24hr?symbols=' +
        encodeURIComponent(JSON.stringify(symbols));
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Binance request failed');
    }
    return await response.json();
}

function selectMarket(symbol) {
    console.log('selectMarket called with', symbol);
    document.getElementById('practice-log').textContent = 'selectMarket("' + symbol + '") was called';
}

function formatPrice(value) {
    return Number(value).toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function formatPercent(value) {
    const number = Number(value);
    let sign = '';
    if (number > 0) {
        sign = '+';
    } else if (number < 0) {
        sign = '−';
    }
    return sign + Math.abs(number).toFixed(2) + '%';
}

document.addEventListener('DOMContentLoaded', function () {
    initOverview();
    loadMarketOverview();
});
/* END Granit Llugiqi. */
