export function calculateMetrics(trades, initialEquity) {
  if (!Array.isArray(trades)) {
    throw new Error('Trades must be an array');
  }

  if (!Number.isFinite(initialEquity) || initialEquity <= 0) {
    throw new Error('Initial equity must be positive');
  }

  for (const trade of trades) {
    if (!Number.isFinite(trade.netPnl)) {
      throw new Error('Every trade must have a finite netPnl');
    }
  }

  const totalTrades = trades.length;

  if (totalTrades === 0) {
    return {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      grossProfit: 0,
      grossLoss: 0,
      netProfit: 0,
      profitFactor: null,
      averageWin: 0,
      averageLoss: 0,
      expectancy: 0,
      maximumDrawdown: 0,
      maximumDrawdownPercent: 0,
      totalReturnPercent: 0
    };
  }

  const winners = trades.filter(trade => trade.netPnl > 0);
  const losers = trades.filter(trade => trade.netPnl < 0);

  const grossProfit = winners.reduce(
    (sum, trade) => sum + trade.netPnl,
    0
  );

  const grossLoss = Math.abs(
    losers.reduce((sum, trade) => sum + trade.netPnl, 0)
  );

  const netProfit = trades.reduce(
    (sum, trade) => sum + trade.netPnl,
    0
  );

  const winRate = (winners.length / totalTrades) * 100;

  const averageWin = winners.length
    ? grossProfit / winners.length
    : 0;

  const averageLoss = losers.length
    ? grossLoss / losers.length
    : 0;

  const profitFactor = grossLoss > 0
    ? grossProfit / grossLoss
    : grossProfit > 0
      ? null
      : 0;

  const expectancy = netProfit / totalTrades;

  let equity = initialEquity;
  let peakEquity = initialEquity;
  let maximumDrawdown = 0;
  let maximumDrawdownPercent = 0;

  for (const trade of trades) {
    equity += trade.netPnl;

    peakEquity = Math.max(peakEquity, equity);

    const drawdown = peakEquity - equity;
    const drawdownPercent = (drawdown / peakEquity) * 100;

    maximumDrawdown = Math.max(maximumDrawdown, drawdown);
    maximumDrawdownPercent = Math.max(
      maximumDrawdownPercent,
      drawdownPercent
    );
  }

  return {
    totalTrades,
    winningTrades: winners.length,
    losingTrades: losers.length,
    winRate,
    grossProfit,
    grossLoss,
    netProfit,
    profitFactor,
    averageWin,
    averageLoss,
    expectancy,
    maximumDrawdown,
    maximumDrawdownPercent,
    totalReturnPercent: (netProfit / initialEquity) * 100
  };
}
