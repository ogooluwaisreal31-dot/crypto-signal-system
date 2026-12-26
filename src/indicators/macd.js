function calculateEMA(values, period) {
  if (values.length < period) return [];

  const multiplier = 2 / (period + 1);
  const initial =
    values.slice(0, period).reduce((sum, value) => sum + value, 0) / period;

  const result = [initial];
  let previous = initial;

  for (let i = period; i < values.length; i++) {
    previous = (values[i] - previous) * multiplier + previous;
    result.push(previous);
  }

  return result;
}

export function calculateMACD(
  values,
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
) {
  if (!Array.isArray(values)) {
    throw new Error('Values must be an array');
  }

  if (
    !Number.isInteger(fastPeriod) ||
    !Number.isInteger(slowPeriod) ||
    !Number.isInteger(signalPeriod) ||
    fastPeriod <= 0 ||
    slowPeriod <= 0 ||
    signalPeriod <= 0 ||
    fastPeriod >= slowPeriod
  ) {
    throw new Error('Invalid MACD periods');
  }

  if (values.some(value => !Number.isFinite(value))) {
    throw new Error('Values must contain only finite numbers');
  }

  if (values.length < slowPeriod + signalPeriod - 1) {
    return [];
  }

  const fastEMA = calculateEMA(values, fastPeriod);
  const slowEMA = calculateEMA(values, slowPeriod);

  const offset = slowPeriod - fastPeriod;

  const macdLine = slowEMA.map((value, index) => {
    return fastEMA[index + offset] - value;
  });

  const signalLine = calculateEMA(macdLine, signalPeriod);

  const signalOffset = signalPeriod - 1;

  return signalLine.map((signal, index) => {
    const macd = macdLine[index + signalOffset];

    return {
      macd,
      signal,
      histogram: macd - signal
    };
  });
}
