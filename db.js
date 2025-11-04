const mysql = require('mysql2');
const dateFunctions = require('./dateFunctions.js');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'stock_markets',
    port: 3306,
});

async function sendCurrentToDB(currentPrice, stockSymb) {
    currentPrice2 = parseFloat(parseFloat(currentPrice).toFixed(2));
    let queryStr = 'INSERT INTO currentStock (stockPrice, stockName) VALUES (?,?) ON DUPLICATE KEY UPDATE stockPrice = ?;';
    await new Promise((resolve, reject) => {
        connection.execute(
            queryStr,
            [currentPrice, stockSymb, currentPrice],
            function (err, result, fields) {
                if (err) {
                    if (err.code != 'WARN_DATA_TRUNCATED') {
                        reject(err);
                    }
                } else {
                    resolve(result);
                }
            }
        );
    });
}

async function getCurrentStockPrice(stockSymb) {
    let queryStr = 'SELECT stockPrice FROM currentStock WHERE stockName = ?';
    let results = await new Promise((resolve, reject) =>
        connection.execute(queryStr, [stockSymb], (err, result, fields) => {
            if (err) {
                //reject(err);
            } else {
                resolve(result);
            }
        })
    );

    //make sure results array is not empty.
    //array will usually be empty if the stock that was attempted to be stored in the db doesn't exist
    if (results.length > 0) {
        return results[0].stockPrice;
    }
}

//return an array of stock symbols that are in the stockData table
async function getStockSymbols() {
    let quertyStr = 'SELECT DISTINCT stockName FROM stockData';
    let results = await new Promise((resolve, reject) =>
        connection.execute(quertyStr, (err, result, fields) => {
            if (err) {
                reject(err);
            } else {
                resolve(result);
            }
        })
    );

    //stockNames are in an array of objects, 
    //so take out the symbols from the objects and return an array of strings
    let returnArray = [];
    for (const object of results) {
        returnArray.push(object.stockName);
    }
    return returnArray;
}

//update stock depending on which stock were subscibed to 
//used in stockInfo.js
async function updateStockInfo(open, close, high, low, date, stockSymb) {
    let quertyStr = `INSERT IGNORE INTO stockData (open, close, high, low, date, stockName)
                        VALUES (?,?,?,?,?,?)`;
    let results = new Promise((resolve, reject) => {
        connection.execute(quertyStr, [open, close, high, low, date, stockSymb], (err, result, fields) => {
            if (err) {
                reject(err);
            } else {
                resolve(result);
            }
        });
    });

    console.log(results);
}

async function getStockInfo(stockSymb) {
    let date = dateFunctions.getYesterdaysDate();
    let quertyStr = `SELECT open, close, high, low FROM stockData WHERE date=? AND stockName=?`
    let results = await new Promise((resolve, reject) => {
        connection.execute(quertyStr, [date, stockSymb], (err, result, fields) => {
            if (err) {
                reject(err);
            } else {
                resolve(result)
            }
        })
    });

    if (results.length > 0) {
        results[0].date = date;
        return results[0];
    }
    return null;
}

async function getStockInfoByDate(stockSymb, date) {
    let quertyStr = `SELECT high, low FROM stockData WHERE date=? AND stockName=?`;
    let results = await new Promise((resolve, reject) => {
        connection.execute(quertyStr, [date, stockSymb], (err, result, fields) => {
            if (err) {
                reject(err);
            } else {
                resolve(result);
            }
        })
    });

    if (results.length > 0) {
        return results[0];
    }
    return null;
}

async function getStock30DayHighAndLow(stockSymb) {
    let date = dateFunctions.getYesterdaysDate();
    let maxPrice;
    let minPrice;
    for (let i = 0; i < 30; i++) {
        price = await getStockInfoByDate(stockSymb, date);
        //not all dates will have dataPoints, so skip them.  
        if (price != null) {
            if (maxPrice < price.high || maxPrice == null) {
                maxPrice = price.high;
            }
            if (minPrice > price.low || minPrice == null) {
                minPrice = price.low;
            }
        }
        //decrease date. String to object conversion and vice-versa is handled by the function.
        date = dateFunctions.decreaseByDay(date);
    }

    return {
        max: maxPrice,
        min: minPrice,
    }
}

getStock30DayHighAndLow('AAPL');

module.exports = {
    sendCurrentToDB,
    getCurrentStockPrice,
    updateStockInfo,
    getStockSymbols,
    getStockInfo,
    getStock30DayHighAndLow,
    // addNewStockSymb,
}

