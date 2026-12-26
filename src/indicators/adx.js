export function calculateADX(candles, period = 14) {
  if (!Array.isArray(candles)) {
    throw new Error('Candles must be an array');
  }

  if (!Number.isInteger(period) || period <= 0) {
    throw new Error('Invalid ADX period');
  }

  if (candles.length < (2 * period) + 1) {
    return [];
  }

  const tr = [];
  const plusDM = [];
  const minusDM = [];

  for (let i = 1; i < candles.length; i++) {
    const current = candles[i];
    const previous = candles[i - 1];

    const highMove = current.high - previous.high;
    const lowMove = previous.low - current.low;

    plusDM.push(
      highMove > lowMove && highMove > 0
        ? highMove
        : 0
    );

    minusDM.push(
      lowMove > highMove && lowMove > 0
        ? lowMove
        : 0
    );

    tr.push(
      Math.max(
        current.high - current.low,
        Math.abs(current.high - previous.close),
        Math.abs(current.low - previous.close)
      )
    );
  }

  let smoothTR = tr
    .slice(0, period)
    .reduce((a, b) => a + b, 0);

  let smoothPlusDM = plusDM
    .slice(0, period)
    .reduce((a, b) => a + b, 0);

  let smoothMinusDM = minusDM
    .slice(0, period)
    .reduce((a, b) => a + b, 0);

  const dxValues = [];
  const results = [];

  for (let i = period - 1; i < tr.length; i++) {
    if (i >= period) {
      smoothTR =
        smoothTR - smoothTR / period + tr[i];

      smoothPlusDM =
        smoothPlusDM -
        smoothPlusDM / period +
        plusDM[i];

      smoothMinusDM =
        smoothMinusDM -
        smoothMinusDM / period +
        minusDM[i];
    }

    const plusDI = smoothTR === 0
      ? 0
      : (smoothPlusDM / smoothTR) * 100;

    const minusDI = smoothTR === 0
      ? 0
      : (smoothMinusDM / smoothTR) * 100;

    const diSum = plusDI + minusDI;

    const dx = diSum === 0
      ? 0
      : Math.abs(plusDI - minusDI) / diSum * 100;

    dxValues.push(dx);

    if (dxValues.length === period) {
      const adx =
        dxValues.reduce((a, b) => a + b, 0) /
        period;

      results.push({
        adx,
        plusDI,
        minusDI
      });
    } else if (dxValues.length > period) {
      const previousADX = results[results.length - 1].adx;

      const adx =
        (previousADX * (period - 1) + dx) / period;

      results.push({
        adx,
        plusDI,
        minusDI
      });
    }
  }

  return results;
}
