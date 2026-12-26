export function calculateEMA(values, period) {
  if (!Array.isArray(values)) {
    throw new Error('Values must be an array');
  }

  if (!Number.isInteger(period) || period <= 0) {
    throw new Error('Period must be a positive integer');
  }

  if (values.length < period) {
    return [];
  }

  const multiplier = 2 / (period + 1);

  const initialValues = values.slice(0, period);

  const initialSMA =
    initialValues.reduce((sum, value) => {
      return sum + value;
    }, 0) / period;

  const ema = [initialSMA];

  for (let i = period; i < values.length; i++) {
    const currentEMA =
      (values[i] - ema[ema.length - 1]) *
      multiplier +
      ema[ema.length - 1];

    ema.push(currentEMA);
  }

  return ema;
}
