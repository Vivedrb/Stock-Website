const finnhub = require('finnhub');
const db = require('./db.js');
const token = 'cl7qa2pr01qqqm01a0n0cl7qa2pr01qqqm01a0ng';
// const alphatoken = 'ZISKFK2CRI495C70';
const alphatoken = 'YTGXY1O0MI3ZYMOD';

const api_key = finnhub.ApiClient.instance.authentications['api_key'];
api_key.apiKey = token;
const finnhubClient = new finnhub.DefaultApi();

const getStockName = async (stockSymb) => new Promise((res, rej) => {
    finnhubClient.symbolSearch(stockSymb, async (error, data, response) => {
        try {
            let stockName = await data.result[0].description;
            res(stockName);
        } catch (err) {
            res('');
        }
    });
});

/* const getMarketStatus = async () => new Promise((res, rej) => {
    finnhubClient.marketStatus({'exchange': 'US'}, async (err, data, response) => {
        try {
            let status = await data;
            console.log(JSON.stringify(status));
        } catch (err) {
            console.log(err);
        }
    });
}); */

//marketStatus function above doesn't work for some reason, so use a fetch request
async function getMarketStatus() {
    let url = `https://finnhub.io/api/v1/stock/market-status?exchange=US&token=${token}`;
    let response = await fetch(url);
    let jsonData = await response.json();
    let marketStatus = jsonData.isOpen;
    return marketStatus;
}

//data from alphavantage (not current data)
async function getStockDataPast30Days(stockSymb) {
    let url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${stockSymb}&outputsize=compact&datatype=json&apikey=${alphatoken}`;
    let response = await fetch(url);
    let jsonData = await response.json();
    
    if(jsonData['Error Message'] || jsonData['Information']) {
        console.log(jsonData);
        return 'error'; //if symbol is invalid or doesn't exist, return
    }

    let infoArray = jsonData['Time Series (Daily)'];
    let dateArray = get30DatesFromArray(infoArray);
    infoArray = get30DataPoints(infoArray, dateArray); //get the first 30 data points

    for (let i = 0; i < 30; i++) {
        let dataPoint = infoArray[i];
        let open = dataPoint['1. open'];
        let close = dataPoint['4. close'];
        let high = dataPoint['2. high'];
        let low = dataPoint['3. low'];
        let date = dateArray[i];
        await db.updateStockInfo(open, close, high, low, date, stockSymb);
    }
}

function get30DatesFromArray(array) {
    let dateArray = Object.keys(array);
    let returnArray = [];
    for (let i = 0; i < 30; i++) {
        returnArray.push(dateArray[i]);
    }
    return returnArray; //only has 30 dates
}

function get30DataPoints(objects, dateArray) {
    //since objects is not an array (but rather an object of objects)
    //a key needs to be specified to get an individual object.
    //The keys in objects are dates, which are in dateArray

    //loop 30 times, and extract the first 30 points of data
    //dateArray[i] will be a date in YYYY-MM-DD format, which is one of the keys in objects
    let returnArray = [];
    for (let i = 0; i < 30; i++) {
        returnArray.push(objects[dateArray[i]]);
    }
    return returnArray;
}

module.exports = {
    getStockName,
    getMarketStatus,
    getStockDataPast30Days,
}