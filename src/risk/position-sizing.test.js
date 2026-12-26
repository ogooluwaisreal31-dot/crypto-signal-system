import { describe, it, expect } from 'vitest';
import { calculatePositionSize } from './position-sizing.js';

describe('calculatePositionSize', () => {
  const baseTrade = {
    equity: 1000,
    entry: 100,
    stopLoss: 98
  };

  it('should calculate the correct risk amount', () => {
    const result = calculatePositionSize(baseTrade);

    expect(result.accepted).toBe(true);
    expect(result.riskAmount).toBe(5);
  });

  it('should calculate position quantity from stop distance', () => {
    const result = calculatePositionSize(baseTrade);

    expect(result.quantity).toBe(2.5);
    expect(result.positionValue).toBe(250);
  });

  it('should identify a LONG trade', () => {
    const result = calculatePositionSize(baseTrade);

    expect(result.direction).toBe('LONG');
  });

  it('should identify a SHORT trade', () => {
    const result = calculatePositionSize({
      equity: 1000,
      entry: 100,
      stopLoss: 102
    });

    expect(result.direction).toBe('SHORT');
  });

  it('should reject trades requiring excessive leverage', () => {
    const result = calculatePositionSize({
      equity: 1000,
      entry: 100,
      stopLoss: 99.99,
      maxLeverage: 10
    });

    expect(result.accepted).toBe(false);
  });

  it('should reject invalid account equity', () => {
    expect(() =>
      calculatePositionSize({
        ...baseTrade,
        equity: 0
      })
    ).toThrow();
  });

  it('should reject invalid stop-loss distance', () => {
    expect(() =>
      calculatePositionSize({
        ...baseTrade,
        stopLoss: 100
      })
    ).toThrow();
  });
});
