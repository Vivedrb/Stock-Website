import { getSubArray, unsubStock } from "./index.js";
const IP = 'localhost';
const PORT = 3000;
var currentStockArray = []; //stock objects
var isMarketOpenVar = false;

//retrieve data from the express server

async function getData(url) {
    let options = {
        method: 'GET',
        mode: 'cors',
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
        }
    }

    let response = await fetch(url, options);
    return await response.json();
}

export async function getStockName(stockSymb) {
    let url = `http://${IP}:${PORT}/stockName?` + new URLSearchParams({
        stockSymb: stockSymb,
    });
    let jsonData = await getData(url);
    let stockName = jsonData.stockName;
    return stockName;
}

export function isMarketOpen() {
    return isMarketOpenVar;
}

export async function getStockData(stockSymb) {
    //stock data is the high, low, open, and close data of 100 market days
    let url = `http://${IP}:${PORT}/stockData?` + new URLSearchParams({
        stockSymb: stockSymb,
    });
    let jsonData = await getData(url);
    return jsonData;
}

export function getCurrentStock(stockSymb) {
    let price = currentStockArray.find((object) => object.stockSymb === stockSymb).stockPrice;
    return price;
}

export function unsubscribeStockFromArray(stockSymb) {
    currentStockArray = currentStockArray.filter((object) => object.stockSymb !== stockSymb);
    unsubStock(stockSymb); //function to remove stockSymb from array in index.js
}

//get market status from server
async function getMarketStatus() {
    let url = `http://${IP}:${PORT}/marketStatus?`;
    let jsonData = await getData(url);
    isMarketOpenVar = jsonData.marketStatus;
}

//periodically update current price of stocks
async function getCurrentStockArray() {
    //if no stocks are subscribed to, return.
    let subscribedStocksArray = getSubArray();
    if(subscribedStocksArray.length <= 0 || !(isMarketOpenVar)) {
        return;
    }
    let arrStr = encodeURIComponent(JSON.stringify(subscribedStocksArray));
    let url = `http://${IP}:${PORT}/currentStock?` + new URLSearchParams({
        stockSymbArr: arrStr,
    });

    return await getData(url);
}



const isMarketOpenInterval = window.setInterval(getMarketStatus, 1000);
const getCurrentStockArrayInterval = window.setInterval(getCurrentStockArray, 1000);
