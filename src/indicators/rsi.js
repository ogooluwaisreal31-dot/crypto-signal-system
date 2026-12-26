export function calculateRSI(values, period = 14) {
  if (!Array.isArray(values)) {
    throw new Error('Values must be an array');
  }

  if (!Number.isInteger(period) || period <= 0) {
    throw new Error('Period must be a positive integer');
  }

  if (values.some(value => !Number.isFinite(value))) {
    throw new Error('Values must contain only finite numbers');
  }

  if (values.length < period + 1) {
    return [];
  }

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];

    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  function getRSI(gain, loss) {
    if (gain === 0 && loss === 0) return 50;
    if (loss === 0) return 100;
    if (gain === 0) return 0;

    const rs = gain / loss;
    return 100 - (100 / (1 + rs));
  }

  const rsi = [getRSI(avgGain, avgLoss)];

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];

    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    rsi.push(getRSI(avgGain, avgLoss));
  }

  return rsi;
}
