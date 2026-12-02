/* BEGIN Rinor Berisha. */
function practiceLog(message) {
    document.getElementById('practice-log').textContent = message;
}

function initOverview() {
    document.getElementById('try-btc').addEventListener('click', function () {
        selectMarket('BTCUSDT');
    });
    document.getElementById('try-eth').addEventListener('click', function () {
        selectMarket('ETHUSDT');
    });
    document.getElementById('try-doge').addEventListener('click', function () {
        selectMarket('DOGEUSDT');
    });
    document.getElementById('try-unknown').addEventListener('click', function () {
        selectMarket('ABCXYZUSDT');
    });
}

function initHistoryAndRefresh() {
}

function initWatchlistAndTheme() {
}

function initComparison() {
}

function loadMarketOverview() {
}

function updateWatchlistButton() {
}

function updateCompareButton() {
}

async function loadPriceHistory(symbol) {
    practiceLog('loadPriceHistory("' + symbol + '") was called');
    return true;
}
/* END Rinor Berisha. */
