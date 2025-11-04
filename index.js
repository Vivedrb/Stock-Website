const express = require('express');
const stockInfo = require('./stockInfo.js');
const subscribedStocks = require('./subscribedStocks.js');
const currentStockPrice = require('./currentStock.js');
const db = require('./db.js');
var cors = require('cors');
const app = express();
const PORT = 3000;

app.use(express.static(__dirname + '/client', { index: 'index.html' }));
app.use(cors());
// app.use(express.urlencoded({ extended: true}));
// app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile('./client/index.html');
});

app.get('/stockName', async (req, res) => {
    const stockSymb = req.query.stockSymb;
    try {
        let stockName = await stockInfo.getStockName(stockSymb);
        res.json({ stockName: stockName });
    } catch (err) {
        console.log(err);
    }
});

app.get('/marketStatus', async (req, res) => {
    try {
        let marketStatus = await stockInfo.getMarketStatus();
        res.json({ marketStatus: marketStatus });
    } catch (err) {
        console.log(err);
    }
});

//send open, close, high, low data points
app.get('/stockData', async (req, res) => {
    let stockSymb = req.query.stockSymb;
    let symbArray = await db.getStockSymbols();
    let marketData = {};
    let thirtyDayMinAndMax = {}; //minimum and maximum price of stock in the last 30 days
    if(symbArray.find((symb) => symb === stockSymb)) {
        //retrieve the data
        marketData = await db.getStockInfo(stockSymb);
        console.log('Market Data retrieved');
        thirtyDayMinAndMax = await db.getStock30DayHighAndLow(stockSymb);
        console.log('Max and Min data points retrieved');
    } else {
        //wait for the database to update
        await stockInfo.getStockDataPast30Days(stockSymb);
        console.log('Market Data inserted into db');
        //then get that data
        marketData = await db.getStockInfo(stockSymb);
        console.log('Market Data retrieved');
        thirtyDayMinAndMax = await db.getStock30DayHighAndLow(stockSymb);
        console.log('Max and Min data points retrieved');
        if(marketData == null) {
            marketData = {
                status: 'Info Not Available',
            }
        }
    }
    res.json({ 
        marketData: marketData,
        minAndMaxData: thirtyDayMinAndMax,
    });
});

app.get('/currentStock', async (req, res) => {
    /* if(!(await stockInfo.getMarketStatus())) {
        next();
    } */
    let strArr = req.query.stockSymbArr;
    let tempArry = JSON.parse(decodeURIComponent(strArr));

    let newStockWasAdded = false; //a temporary bool to check if a new stock was added
    tempArry.forEach(stockSymb => {
        //only add new stock if it doesn't exist
        if (!subscribedStocks.checkIfStockExists(stockSymb)) {
            subscribedStocks.newStock(stockSymb);
            newStockWasAdded = true;
        }
    });
    //if there were any new stocks added, update the stockLabel list in currentStock.js
    if (newStockWasAdded) {
        currentStockPrice.updateSubscribeList(subscribedStocks.getStockSymbArray())
    }

    let returnArray = [];

    //use for(const element as array) for async await calls
    for(const stockSymb of tempArry) {
        let price = await db.getCurrentStockPrice(stockSymb);
        let stock = ({
            stockSymb: stockSymb,
            stockPrice: price,
        });
        returnArray.push(stock);
    }
    res.json({ currentStockArr: returnArray });
});

app.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});