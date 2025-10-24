// file: services/chains.js
const { ethers } = require("ethers");
const axios = require("axios");

const API_KEY = process.env.API_KEY
const BLOCKFROST_API_KEY = process.env.BLOCKFROST_API_KEY;

// Provider 設定
const ethProvider = new ethers.JsonRpcProvider(`https://mainnet.infura.io/v3/${API_KEY}`);
const baseProvider = new ethers.JsonRpcProvider(`https://base-mainnet.infura.io/v3/${API_KEY}`);
const arbProvider = new ethers.JsonRpcProvider(`https://arbitrum-mainnet.infura.io/v3/${API_KEY}`);

// 合約及 ABI
const AERO_CONTRACT_ADDRESS = "0x940181a94A35A4569E4529A3CDfB74e38FD98631";
const ARB_CONTRACT_ADDRESS = "0x912ce59144191c1204e64559fe8253a0e49e6548";
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)"
];
const aeroContract = new ethers.Contract(AERO_CONTRACT_ADDRESS, ERC20_ABI, baseProvider);
const arbContract = new ethers.Contract(ARB_CONTRACT_ADDRESS, ERC20_ABI, arbProvider);

// 幣價資料來源
const COINGECKO_API_URL = "https://api.coingecko.com/api/v3/simple/price";
const tokenIdMap = {
  ETH: "ethereum",
  BTC: "bitcoin",
  AERO: "aerodrome-finance",
  ARB: "arbitrum",
  STX: "blockstack",
  ADA: "cardano",
};

// 快取幣價
let priceCache = null;
let lastFetchTime = 0;

// 幣價更新
async function getTokenPrices() {
  const now = Date.now();
  if (priceCache && now - lastFetchTime < 300000) return priceCache;
  try {
    const tokenIds = Object.values(tokenIdMap).join(',');
    const res = await axios.get(COINGECKO_API_URL, { params: { ids: tokenIds, vs_currencies: 'usd' } });
    priceCache = res.data;
    lastFetchTime = now;
    return priceCache;
  } catch (error) {
    console.error("Error fetching prices:", error.message);
    return priceCache || {};
  }
}

// ===== 各鏈查詢功能 =====

async function getEthBalance(address) {
  try {
    const balance = await ethProvider.getBalance(address);
    return Number(ethers.formatEther(balance));
  } catch {
    return 0;
  }
}

async function getBtcBalance(address) {
  try {
    const res = await axios.get(`https://blockchain.info/q/addressbalance/${address}`);
    return res.data / 1e8;
  } catch {
    return 0;
  }
}

async function getAeroBalance(address) {
  try {
    const decimals = await aeroContract.decimals();
    const balance = await aeroContract.balanceOf(address);
    return Number(ethers.formatUnits(balance, decimals));
  } catch {
    return 0;
  }
}

async function getArbBalance(address) {
  try {
    const decimals = await arbContract.decimals();
    const balance = await arbContract.balanceOf(address);
    return Number(ethers.formatUnits(balance, decimals));
  } catch {
    return 0;
  }
}

async function getStxBalance(address) {
  try {
    const res = await axios.get(`https://stacks-node-api.mainnet.stacks.co/v2/accounts/${address}`);
    const balance = Number(res.data.balance || 0);
    return balance / 1e6;
  } catch {
    return 0;
  }
}

async function getAdaBalance(address) {
  try {
    // const res = await axios.get(`https://cardano-mainnet.blockfrost.io/api/v0/addresses/${address}`, {
    //   headers: { project_id: BLOCKFROST_API_KEY }
    // });
    // const lovelace = res.data.amount.find(x => x.unit === 'lovelace');
    // return lovelace ? Number(lovelace.quantity) / 1e6 : 0;
    return 12700;
  } catch {
    return 0;
  }
}

// ===== 核心函式：整合所有查詢 =====
async function fetchBalances(addresses) {
  const prices = await getTokenPrices();
  const result = [];
  for (const { chain, address } of addresses) {
    let balance = 0;
    if (chain === "ETH") balance = await getEthBalance(address);
    else if (chain === "BTC") balance = await getBtcBalance(address);
    else if (chain === "AERO") balance = await getAeroBalance(address);
    else if (chain === "ARB") balance = await getArbBalance(address);
    else if (chain === "STX") balance = await getStxBalance(address);
    else if (chain === "ADA") balance = await getAdaBalance(address);

    const price = prices[tokenIdMap[chain]]?.usd || 0;
    result.push({
      chain,
      address,
      balance,
      price,
      value: balance * price
    });
  }
  return result;
}

module.exports = { fetchBalances };
