const WebSocket = require('ws');
const subscribedStocks = require('./subscribedStocks.js');
const db = require('./db.js');
var stockLabels = [];
const socket = new WebSocket('wss://ws.finnhub.io?token=cl7qa2pr01qqqm01a0n0cl7qa2pr01qqqm01a0ng');

socket.addEventListener('open', (event) => {
    try {
        console.log('on open', stockLabels);
        stockLabels.forEach(stock => {
            socket.send(JSON.stringify({ 'type': 'subscribe', 'symbol': stock }));
        });
    }
    catch (err) {
        console.log('socket(open) error');
        console.log(err);
    }
});

socket.addEventListener('message', (event) => {
    const stockData = JSON.parse(event.data);
    if (stockData.type == 'ping') {
        //console.log('Data unavailble');
    }
    else {
        //stockData has a data array with multiple objects with stock prices from multiple trades
        let JSONObjArray = stockData.data; //isolate it to just the array which has JSON objects within
        let tempArray = []; //temp array to store already read stocks symbols
        let currentStockArray = []; //store current price and symbol

        //each 'message' may contain multiple of the same stock trade, 
        //so filter them out by storing unique symbols in tempArray
        JSONObjArray.forEach(stock => {
            if (!(tempArray.find(element => element === stock.s))) {
                let stockPrice = {
                    p: stock.p, //price
                    s: stock.s, //symbol
                }
                tempArray.push(stock.s);
                currentStockArray.push(stockPrice);
            }
        });
        //update stock in subscribedStocks
        currentStockArray.forEach(stock => {
            subscribedStocks.setCurrentStock(stock.s, stock.p);
        });
        updateDBWithCurrent();
    }
});

/* function subscribeStock(stockName) {
    console.log(`Subscribed to stock: ${stockName}`);
    stockLabels.push(stockName);
    stockLabels.forEach(stock => {
        try{
            socket.send(JSON.stringify({ 'type': 'subscribe', 'symbol': stock }));
        }
        catch (e) {
            console.log(`Could not subscribe to stock: ${stock}`);
            stockLabels = stockLabels.filter(stock => stock !== stockName);
        }
    });
} */

function unsubscribeStock(stockName) {
    socket.send(JSON.stringify({ 'type': 'unsubscribe', 'symbol': stockName }));
    stockLabels = stockLabels.filter(stock => stock !== stockName);
    console.log(`Unsubscribed from: ${stockName}`);
}

/* function getCurrentStock(stockName) {
    try{
        let currentStock = currentStockPriceArray.find(stock => stock.s === stockName);
        return currentStock.p;
    } catch (e) {
        //do nothing;
    }
} */

function updateSubscribeList(stockArray) {
    stockLabels = stockArray;
    stockLabels.forEach(stockSymb => {
        try {
            socket.send(JSON.stringify({ 'type': 'subscribe', 'symbol': stockSymb }));
        }
        catch (err) {
            console.log(err);
            stockLabels = stockLabels.filter(stock => stock !== stockSymb);
        }
    });
}

//function that loops through stockLabel, 
//gets the current price from subscribedStocks and sends it to the db
function updateDBWithCurrent() {
    stockLabels.forEach(stockSymb => {
        let price = subscribedStocks.getCurrentStock(stockSymb);
        db.sendCurrentToDB(price, stockSymb);
    });
}

function getStockList() {
    return stockLabels;
}

module.exports = {
    updateSubscribeList,
    getStockList,
    unsubscribeStock,
}