// file: services/exchangeRate.js
const axios = require("axios");

async function convertRate(value, symbol) {
  try {
    const res = await axios.get(`https://api.exchangerate-api.com/v4/latest/USD`);
    const valueInRate = res.data.rates[symbol]; // FIX: Access the rate using the symbol
    console.log(value);
    console.log(symbol);
    if (valueInRate === undefined) { // CHECK: If the symbol is not found
      console.log("undefined");
      return {
        "Symbol": "USD", 
        "ConvertedValue": value
      };
    }

    const convertedValue = value * valueInRate;
    
    return {
      "Symbol": symbol, 
      "ConvertedValue": convertedValue
    };
  } catch {
    return 0;
  }
}

module.exports = { convertRate };