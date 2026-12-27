import { describe, it, expect } from 'vitest';
import { calculateATR } from './atr.js';

describe('calculateATR', () => {
  const candles = Array.from({ length: 30 }, (_, i) => ({
    timestamp: i,
    open: 100 + i,
    high: 103 + i,
    low: 99 + i,
    close: 102 + i,
    volume: 1000
  }));

  it('should calculate ATR values', () => {
    const result = calculateATR(candles, 14);

    expect(result.length).toBeGreaterThan(0);
    expect(result.at(-1)).toBeGreaterThan(0);
  });

  it('should return the expected number of values', () => {
    const result = calculateATR(candles, 14);

    expect(result).toHaveLength(16);
  });

  it('should return an empty array for insufficient data', () => {
    expect(calculateATR(candles.slice(0, 10), 14)).toEqual([]);
  });

  it('should reject non-array input', () => {
    expect(() => calculateATR(null, 14)).toThrow();
  });

  it('should reject invalid periods', () => {
    expect(() => calculateATR(candles, 0)).toThrow();
  });

  it('should return finite positive values', () => {
    const result = calculateATR(candles, 14);

    result.forEach(value => {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThan(0);
    });
  });
});
