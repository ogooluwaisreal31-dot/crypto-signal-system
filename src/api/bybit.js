const BASE_URL = 'https://api.bybit.com';

export const TRADING_PAIRS = [
  'ETHUSDT',
  'SOLUSDT',
  'XRPUSDT',
  'BNBUSDT',
  'DOGEUSDT',
  'LINKUSDT',
  'AVAXUSDT',
  'SUIUSDT',
  'LTCUSDT',
  'ADAUSDT',
  'BCHUSDT',
  'AAVEUSDT',
  'NEARUSDT',
  'HYPEUSDT',
  'UNIUSDT'
];

export async function getKlines(
  symbol,
  interval = '60',
  limit = 200
) {
  if (!TRADING_PAIRS.includes(symbol)) {
    throw new Error(`Unsupported symbol: ${symbol}`);
  }

  const params = new URLSearchParams({
    category: 'linear',
    symbol,
    interval,
    limit: String(limit)
  });

  const response = await fetch(
    `${BASE_URL}/v5/market/kline?${params}`
  );

  if (!response.ok) {
    throw new Error(`Bybit HTTP error: ${response.status}`);
  }

  const data = await response.json();

  if (data.retCode !== 0) {
    throw new Error(data.retMsg || 'Bybit API error');
  }

  return data.result.list
    .map(candle => ({
      timestamp: Number(candle[0]),
      open: Number(candle[1]),
      high: Number(candle[2]),
      low: Number(candle[3]),
      close: Number(candle[4]),
      volume: Number(candle[5]),
      turnover: Number(candle[6])
    }))
    .reverse();
}

export async function getTicker(symbol) {
  if (!TRADING_PAIRS.includes(symbol)) {
    throw new Error(`Unsupported symbol: ${symbol}`);
  }

  const params = new URLSearchParams({
    category: 'linear',
    symbol
  });

  const response = await fetch(
    `${BASE_URL}/v5/market/tickers?${params}`
  );

  if (!response.ok) {
    throw new Error(`Bybit HTTP error: ${response.status}`);
  }

  const data = await response.json();

  if (data.retCode !== 0) {
    throw new Error(data.retMsg || 'Bybit API error');
  }

  const ticker = data.result.list[0];

  return {
    symbol,
    lastPrice: Number(ticker.lastPrice),
    bidPrice: Number(ticker.bid1Price),
    askPrice: Number(ticker.ask1Price),
    volume24h: Number(ticker.volume24h),
    turnover24h: Number(ticker.turnover24h),
    fundingRate: Number(ticker.fundingRate)
  };
}
