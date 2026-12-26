import { TRADING_PAIRS } from '../api/bybit.js';
import { getClosedKlines } from '../api/market-data.js';
import { analyzeMarket } from '../strategy/analyze.js';
import { calculatePositionSize } from '../risk/position-sizing.js';

export async function generateSignal({
  symbol,
  equity,
  interval = '60',
  riskPercent = 0.5,
  maxLeverage = 50
}) {
  if (!TRADING_PAIRS.includes(symbol)) {
    throw new Error('Unsupported trading pair');
  }

  if (!Number.isFinite(equity) || equity <= 0) {
    throw new Error('Invalid account equity');
  }

  const candles = await getClosedKlines(symbol, interval, 300);

  if (candles.length < 220) {
    return {
      symbol,
      signal: 'NO_TRADE',
      reason: 'Insufficient completed candles'
    };
  }

  const analysis = analyzeMarket(candles);

  if (analysis.signal === 'NO_TRADE') {
    return {
      symbol,
      signal: 'NO_TRADE',
      reason: analysis.reason
    };
  }

  const risk = calculatePositionSize({
    equity,
    entry: analysis.entry,
    stopLoss: analysis.stopLoss,
    riskPercent,
    maxLeverage
  });

  if (!risk.accepted) {
    return {
      symbol,
      signal: 'REJECTED',
      reason: risk.reason,
      risk
    };
  }

  return {
    symbol,
    signal: analysis.signal,
    timeframe: interval,
    entry: analysis.entry,
    stopLoss: analysis.stopLoss,
    takeProfit: analysis.takeProfit,
    riskReward: analysis.riskReward,
    position: {
      quantity: risk.quantity,
      positionValue: risk.positionValue,
      riskAmount: risk.riskAmount,
      leverage: risk.leverage,
      estimatedMargin: risk.estimatedMargin
    },
    indicators: analysis.indicators,
    status: 'AWAITING_MANUAL_APPROVAL',
    generatedAt: new Date().toISOString()
  };
}
