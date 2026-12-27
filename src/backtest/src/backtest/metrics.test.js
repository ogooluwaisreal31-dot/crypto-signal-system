import { describe, it, expect } from 'vitest';
import { calculateMetrics } from './metrics.js';

describe('calculateMetrics', () => {
  it('should calculate the win rate correctly', () => {
    const trades = [
      { netPnl: 50 },
      { netPnl: -20 },
      { netPnl: 30 },
      { netPnl: -10 }
    ];

    const result = calculateMetrics(trades, 1000);

    expect(result.winRate).toBe(50);
    expect(result.winningTrades).toBe(2);
    expect(result.losingTrades).toBe(2);
  });

  it('should calculate net profit correctly', () => {
    const trades = [
      { netPnl: 50 },
      { netPnl: -20 },
      { netPnl: 30 }
    ];

    const result = calculateMetrics(trades, 1000);

    expect(result.netProfit).toBe(60);
    expect(result.totalReturnPercent).toBe(6);
  });

  it('should calculate profit factor correctly', () => {
    const trades = [
      { netPnl: 100 },
      { netPnl: -50 }
    ];

    const result = calculateMetrics(trades, 1000);

    expect(result.profitFactor).toBe(2);
  });

  it('should calculate expectancy correctly', () => {
    const trades = [
      { netPnl: 100 },
      { netPnl: -50 },
      { netPnl: 50 }
    ];

    const result = calculateMetrics(trades, 1000);

    expect(result.expectancy).toBeCloseTo(33.3333, 3);
  });

  it('should calculate maximum drawdown correctly', () => {
    const trades = [
      { netPnl: 100 },
      { netPnl: -50 },
      { netPnl: -30 },
      { netPnl: 80 }
    ];

    const result = calculateMetrics(trades, 1000);

    expect(result.maximumDrawdown).toBe(80);
  });

  it('should handle an empty trade history', () => {
    const result = calculateMetrics([], 1000);

    expect(result.totalTrades).toBe(0);
    expect(result.winRate).toBe(0);
    expect(result.netProfit).toBe(0);
  });

  it('should reject invalid initial equity', () => {
    expect(() => calculateMetrics([], 0)).toThrow();
  });

  it('should reject invalid trade PnL', () => {
    expect(() =>
      calculateMetrics([{ netPnl: NaN }], 1000)
    ).toThrow();
  });
});
