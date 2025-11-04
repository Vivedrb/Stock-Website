const subscribedStocks = document.getElementById('subscribed-stocks');
const textInput = document.getElementById('stock-symbol-input');
const subscribeButton = document.getElementById('subscribe-button');
var stockSymb; //stockSymbol
export var subscribedStocksArray = [];

subscribeButton.addEventListener('click', async (e) => {
  e.preventDefault();
  stockSymb = textInput.value.toUpperCase();
  //check if stock with that symbol exists && stock isn't subscribed to
  if (stockSymb && !checkIfSubscribed(stockSymb)) {
    subscribedStocksArray.push(stockSymb);
    addNewStockDisplay(stockSymb);
    updateViewList();
  }
  else {
    console.log("Stock doesn't exist or already subscribed to");
  }
  textInput.value = '';
});

export function updateViewList() {
  subscribedStocks.innerHTML = '';
  subscribedStocksArray.forEach(stock => {
    const li = document.createElement('li');
    li.textContent = stock;
    subscribedStocks.appendChild(li);
  });
}

function checkIfSubscribed(name) {
  let bool = false;
  subscribedStocksArray.forEach(element => {
    if (element == name) {
      bool = true;
    }
  });
  return bool;
}

function addNewStockDisplay(stockSymb) {
  const stockdiv = document.createElement('div');
  const script = document.createElement('script');
  const main = document.querySelector('main');

  //set div attributes and inner html
  stockdiv.setAttribute('id', `${stockSymb}-div`);
  stockdiv.classList += 'stock-div';
  stockdiv.innerHTML = `
  <label id='${stockSymb}-label-id' for='${stockSymb}-label'></label>
  <span id='${stockSymb}-status'></span>
  <p id='${stockSymb}-current' name='${stockSymb}-label'></p>
  <p id='${stockSymb}-average'></p>
  <p id='${stockSymb}-high'></p>
  <p id='${stockSymb}-low'></p>
  <p id='${stockSymb}-open'></p>
  <p id='${stockSymb}-close'></p>
  <p id='${stockSymb}-30max'></p>
  <p id='${stockSymb}-30min'></p>
  <button id='${stockSymb}-button' class='remove-button'>Remove Stock</button>
  `

  //set script attributes and code
  script.type = 'module';
  script.async = true;
  let code = `
    import { updateViewList } from "./index.js";
    import * as stockFunctions from './displayFunctions.js';
    const stockSymb = '${stockSymb}';
    const removeButton = document.getElementById(stockSymb+'-button');
    
     
    const currentStockDisplayInterval = window.setInterval(stockFunctions.displayCurrentStock, 1000, stockSymb);
    
    stockFunctions.displayStockName(stockSymb);
    stockFunctions.displayMarketStatus(stockSymb); //needs to be on interval
    //stock high, low, open, and close data points
    const stockDataInterval = window.setInterval(stockFunctions.displayStockInfo, 10000, stockSymb);

    removeButton.addEventListener('click', (e) => {
      e.preventDefault();
      const stockDiv = document.getElementById(stockSymb+'-div');

      stockFunctions.unsubscribeStock(stockSymb);
      clearInterval(currentStockDisplayInterval);
      clearInterval(stockDataInterval);
      stockFunctions.removeAllChildren(stockDiv);
      stockDiv.parentNode.removeChild(stockDiv);
      updateViewList();
    });
  `;

  try {
    script.appendChild(document.createTextNode(code));
    stockdiv.appendChild(script);
  } catch (e) {
    script.text = code;
    stockdiv.appendChild(script);
  }

  main.appendChild(stockdiv);
}

export function unsubStock(stockSymb) {
  subscribedStocksArray = subscribedStocksArray.filter((symb) => symb !== stockSymb);
}

export function getSubArray() {
  return subscribedStocksArray;
}