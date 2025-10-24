// balances.js
const express = require('express');
const router = express.Router();
const { fetchBalances } = require('../services/chains');
const { convertRate } = require('../services/exchangeRate');

router.post('/', async (req, res) => {
  const { addresses, symbol } = req.body;
  if (!Array.isArray(addresses)) {
    return res.status(400).json({ error: 'addresses must be an array.' });
  }
  console.log(symbol);
  try {
    const assets = await fetchBalances(addresses);
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const convertedValue = await convertRate(totalValue, symbol);
    res.json({
      success: true,
      timestamp: Date.now(),
      totalValue,
      symbol: convertedValue.Symbol,
      convertedValue: convertedValue.ConvertedValue,
      assets,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;