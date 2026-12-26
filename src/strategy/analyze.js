import { calculateEMA } from '../indicators/ema.js';
import { calculateRSI } from '../indicators/rsi.js';
import { calculateADX } from '../indicators/adx.js';
import { calculateATR } from '../indicators/atr.js';
import { calculateMACD } from '../indicators/macd.js';

export function analyzeMarket(candles) {
  if (!Array.isArray(candles)) {
    throw new Error('Candles must be an array');
  }

  if (candles.length < 220) {
    return {
      signal: 'NO_TRADE',
      reason: 'Insufficient candle data'
    };
  }

  const closes = candles.map(candle => candle.close);

  if (
    candles.some(candle =>
      !Number.isFinite(candle.high) ||
      !Number.isFinite(candle.low) ||
      !Number.isFinite(candle.close) ||
      candle.high < candle.low
    )
  ) {
    throw new Error('Invalid candle data');
  }

  const ema20 = calculateEMA(closes, 20).at(-1);
  const ema50 = calculateEMA(closes, 50).at(-1);
  const ema200 = calculateEMA(closes, 200).at(-1);

  const rsi = calculateRSI(closes, 14).at(-1);
  const adx = calculateADX(candles, 14).at(-1);
  const atr = calculateATR(candles, 14).at(-1);
  const macd = calculateMACD(closes).at(-1);

  if (
    !adx ||
    !macd ||
    !Number.isFinite(atr) ||
    atr <= 0
  ) {
    return {
      signal: 'NO_TRADE',
      reason: 'Indicator calculation failed'
    };
  }

  const price = closes.at(-1);

  const bullishTrend =
    price > ema200 &&
    ema20 > ema50;

  const bearishTrend =
    price < ema200 &&
    ema20 < ema50;

  const strongTrend = adx.adx >= 20;

  const bullishMomentum =
    rsi >= 50 &&
    rsi <= 68 &&
    adx.plusDI > adx.minusDI &&
    macd.histogram > 0 &&
    macd.macd > macd.signal;

  const bearishMomentum =
    rsi <= 50 &&
    rsi >= 32 &&
    adx.minusDI > adx.plusDI &&
    macd.histogram < 0 &&
    macd.macd < macd.signal;

  const stopDistance = atr * 1.5;
  const targetDistance = stopDistance * 2;

  if (bullishTrend && strongTrend && bullishMomentum) {
    return {
      signal: 'LONG',
      entry: price,
      stopLoss: price - stopDistance,
      takeProfit: price + targetDistance,
      riskReward: 2,
      indicators: {
        ema20,
        ema50,
        ema200,
        rsi,
        adx: adx.adx,
        atr,
        macd: macd.macd,
        macdSignal: macd.signal
      }
    };
  }

  if (bearishTrend && strongTrend && bearishMomentum) {
    return {
      signal: 'SHORT',
      entry: price,
      stopLoss: price + stopDistance,
      takeProfit: price - targetDistance,
      riskReward: 2,
      indicators: {
        ema20,
        ema50,
        ema200,
        rsi,
        adx: adx.adx,
        atr,
        macd: macd.macd,
        macdSignal: macd.signal
      }
    };
  }

  return {
    signal: 'NO_TRADE',
    reason: 'Market conditions do not meet strategy requirements'
  };
}
