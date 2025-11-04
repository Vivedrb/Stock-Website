//keeps track of stocks that are subscribed to and keeps stock updated stock information
let subscribedStocks = {
    stocks: [],
    setStocks: function(newStocksArray) {
        this.stocks = newStocksArray;
    }
}

function newStock(stockSymb) {
    //don't add new stock if it exists already
    if(checkIfStockExists(stockSymb)) {
        return;
    }

    let stock = {
        stockSymb: stockSymb,
        currentStock: '',
        high: '', 
        low: '',
        open: '', 
        close: '',
        date: '',
    }

    subscribedStocks.setStocks([
        ...subscribedStocks.stocks.filter(stock => stock.stockSymb !== stockSymb),
        stock
    ]);
}

function setCurrentStock(stockSymb, price) {
    let newStock = subscribedStocks.stocks.find(stock => stock.stockSymb === stockSymb);
    newStock.currentStock = price;

    subscribedStocks.setStocks([
        ...subscribedStocks.stocks.filter(stock => stock.stockSymb !== stockSymb),
        newStock
    ]);
}

function getCurrentStock(stockSymb) {
    let stock = subscribedStocks.stocks.find(stock => stock.stockSymb === stockSymb)
    return stock.currentStock;
}

function checkIfStockExists(stockSymb) {
    if(subscribedStocks.stocks.find(stock => stock.stockSymb === stockSymb)) {
        return true;
    }
    return false;
}

function getStockSymbArray() {
    let tempArray = [];
    subscribedStocks.stocks.forEach(stock => {
        tempArray.push(stock.stockSymb);
    });
    return tempArray
}

module.exports = {
    newStock,
    setCurrentStock,
    getStockSymbArray,
    getCurrentStock,
    checkIfStockExists,
}