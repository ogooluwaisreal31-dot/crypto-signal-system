import { getKlines } from './bybit.js';

const INTERVAL_MINUTES = {
  '1': 1,
  '3': 3,
  '5': 5,
  '15': 15,
  '30': 30,
  '60': 60,
  '120': 120,
  '240': 240,
  '360': 360,
  '720': 720
};

export function filterClosedCandles(candles, interval, now = Date.now()) {
  const minutes = INTERVAL_MINUTES[String(interval)];

  if (!minutes) {
    throw new Error('Unsupported candle interval');
  }

  if (!Array.isArray(candles)) {
    throw new Error('Candles must be an array');
  }

  const intervalMs = minutes * 60 * 1000;

  return candles.filter(candle => {
    return (
      Number.isFinite(candle.timestamp) &&
      candle.timestamp + intervalMs <= now
    );
  });
}

export async function getClosedKlines(
  symbol,
  interval = '60',
  limit = 300
) {
  const candles = await getKlines(symbol, interval, limit);

  return filterClosedCandles(candles, interval);
}
