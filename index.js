// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const balancesRouter = require('./routes/balances');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/', (req, res) => {
    res.send('Crypto Portfolio API is running 🚀. Try POST /balances');
  });

app.use('/balances', balancesRouter);

// app.post('/balances', async (req, res) => {
//   try {
//     const { addresses } = req.body;
//     const result = await fetchBalances(addresses);
//     res.json(result);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

app.listen(3000, () => console.log('🚀 API running at http://localhost:3000'));
