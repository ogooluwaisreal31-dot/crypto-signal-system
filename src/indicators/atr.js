export function calculateATR(candles, period = 14) {
  if (!Array.isArray(candles)) {
    throw new Error('Candles must be an array');
  }

  if (!Number.isInteger(period) || period <= 0) {
    throw new Error('Invalid ATR period');
  }

  if (candles.length < period + 1) {
    return [];
  }

  const trueRanges = [];

  for (let i = 1; i < candles.length; i++) {
    const current = candles[i];
    const previous = candles[i - 1];

    const tr = Math.max(
      current.high - current.low,
      Math.abs(current.high - previous.close),
      Math.abs(current.low - previous.close)
    );

    trueRanges.push(tr);
  }

  let atr =
    trueRanges.slice(0, period)
      .reduce((sum, value) => sum + value, 0) / period;

  const results = [atr];

  for (let i = period; i < trueRanges.length; i++) {
    atr =
      (atr * (period - 1) + trueRanges[i]) / period;

    results.push(atr);
  }

  return results;
}
