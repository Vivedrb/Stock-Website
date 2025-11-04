import { getStockName, isMarketOpen, getStockData, getCurrentStock, unsubscribeStockFromArray } from "./stockInfo.js";

export async function displayCurrentStock(stockSymb) {
    const displayStock = document.getElementById(`${stockSymb}-current`);
    let marketIsOpen = isMarketOpen();
    if (marketIsOpen == true) {
        let currentStock = getCurrentStock(stockSymb);
        displayStock.textContent = `Current: ${currentStock}`;
    } 
}

export async function displayMarketStatus(stockSymb) {
    const marketStatusSpan = document.getElementById(`${stockSymb}-status`);
    let marketIsOpen = isMarketOpen(); //Only checks U.S stock market
    if (marketIsOpen === true) {
        marketStatusSpan.textContent = 'Open';
        marketStatusSpan.className = 'market-open';
    }
    else if (marketIsOpen === false) {
        marketStatusSpan.textContent = 'Closed';
        marketStatusSpan.className = 'market-closed';
    }
}

export async function displayStockName(stockSymb) {
    const displayStockName = document.getElementById(`${stockSymb}-label-id`);
    let stockName = await getStockName(stockSymb);
    let string = `${stockName} (${stockSymb})`;
    displayStockName.textContent = string;
}

export function unsubscribeStock(stockSymb) {
    unsubscribeStockFromArray(stockSymb);
}

export async function removeAllChildren(parent) {
    while (parent.lastElementChild) {
        parent.removeChild(parent.lastElementChild);
    }
}

export async function displayStockInfo(stockSymb) {
    const displayHigh = document.getElementById(`${stockSymb}-high`);
    const displayLow = document.getElementById(`${stockSymb}-low`);
    const displayOpen = document.getElementById(`${stockSymb}-open`);
    const displayClose = document.getElementById(`${stockSymb}-close`);
    const display30Max = document.getElementById(`${stockSymb}-30max`);
    const display30Min = document.getElementById(`${stockSymb}-30min`);

    //stock data is the high, low, open, and close data of previous market days,
    //or today's market day if the market already closed
    let jsonData = await getStockData(stockSymb);
    let marketData = jsonData.marketData;
    let thirtyDayMax = jsonData.minAndMaxData.max;
    let thirtyDayMin = jsonData.minAndMaxData.min;

    if(marketData.status) {
        displayHigh.textContent = 'High, Low, Open, and Close data points not available';
        return;
    }

    //TEMP
    let stockHigh = marketData.high;
    let stockLow = marketData.low;
    let stockOpen = marketData.open;
    let stockClose = marketData.close;
    let date = marketData.date;

    displayHigh.textContent = `High: ${stockHigh} (${date})`;
    displayLow.textContent = `Low: ${stockLow} (${date})`;
    displayOpen.textContent = `Open: ${stockOpen} (${date})`;
    displayClose.textContent = `Close: ${stockClose} (${date})`;
    display30Max.textContent = `Maximum price in the past 30 days: ${thirtyDayMax}`;
    display30Min.textContent = `Minimum price in the past 30 days: ${thirtyDayMin}`;
}