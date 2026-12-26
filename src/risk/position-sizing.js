const DEFAULT_RISK_PERCENT = 0.5;
const MAX_LEVERAGE = 50;
const MAX_MARGIN_PERCENT = 20;

export function calculatePositionSize({
  equity,
  entry,
  stopLoss,
  riskPercent = DEFAULT_RISK_PERCENT,
  maxLeverage = MAX_LEVERAGE,
  maxMarginPercent = MAX_MARGIN_PERCENT
}) {
  const inputs = {
    equity,
    entry,
    stopLoss,
    riskPercent,
    maxLeverage,
    maxMarginPercent
  };

  for (const [key, value] of Object.entries(inputs)) {
    if (!Number.isFinite(value)) {
      throw new Error(`Invalid ${key}`);
    }
  }

  if (
    equity <= 0 ||
    entry <= 0 ||
    stopLoss <= 0 ||
    riskPercent <= 0 ||
    riskPercent > 100 ||
    maxLeverage < 1 ||
    maxLeverage > 50 ||
    maxMarginPercent <= 0 ||
    maxMarginPercent > 100
  ) {
    throw new Error('Risk parameters are outside allowed limits');
  }

  const stopDistance = Math.abs(entry - stopLoss);

  if (stopDistance === 0 || stopDistance >= entry) {
    throw new Error('Invalid stop-loss distance');
  }

  const riskAmount = equity * (riskPercent / 100);

  // Position quantity is determined by the risk budget,
  // not by the selected leverage.
  const quantity = riskAmount / stopDistance;

  const positionValue = quantity * entry;

  // Limit initial margin to a percentage of account equity.
  const maximumMargin = equity * (maxMarginPercent / 100);

  const requiredLeverage = positionValue / maximumMargin;

  if (requiredLeverage > maxLeverage) {
    return {
      accepted: false,
      reason: 'Required leverage exceeds the configured maximum',
      riskAmount,
      positionValue,
      requiredLeverage,
      maxLeverage
    };
  }

  // Use the lowest whole-number leverage that fits the margin limit.
  const leverage = Math.max(1, Math.ceil(requiredLeverage));

  const estimatedMargin = positionValue / leverage;

  return {
    accepted: true,
    direction: stopLoss < entry ? 'LONG' : 'SHORT',
    entry,
    stopLoss,
    quantity,
    positionValue,
    riskAmount,
    riskPercent,
    leverage,
    estimatedMargin,
    marginPercent: (estimatedMargin / equity) * 100
  };
}
