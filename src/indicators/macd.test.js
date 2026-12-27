import { describe, it, expect } from 'vitest';
import { calculateMACD } from './macd.js';

describe('calculateMACD', () => {
  const prices = Array.from(
    { length: 100 },
    (_, i) => 100 + i
  );

  it('should calculate MACD values', () => {
    const result = calculateMACD(prices);

    expect(result.length).toBeGreaterThan(0);
  });

  it('should return finite MACD, signal and histogram values', () => {
    const result = calculateMACD(prices);
    const latest = result.at(-1);

    expect(Number.isFinite(latest.macd)).toBe(true);
    expect(Number.isFinite(latest.signal)).toBe(true);
    expect(Number.isFinite(latest.histogram)).toBe(true);
  });

  it('should return zero values for constant prices', () => {
    const result = calculateMACD(
      Array(100).fill(50)
    );

    const latest = result.at(-1);

    expect(latest.macd).toBe(0);
    expect(latest.signal).toBe(0);
    expect(latest.histogram).toBe(0);
  });

  it('should return an empty array for insufficient data', () => {
    expect(calculateMACD([10, 20, 30], 12, 26, 9)).toEqual([]);
  });

  it('should reject non-array input', () => {
    expect(() => calculateMACD(null)).toThrow();
  });

  it('should reject invalid periods', () => {
    expect(() => calculateMACD(prices, 26, 12, 9)).toThrow();
  });

  it('should reject non-finite price values', () => {
    const invalidPrices = [...prices];
    invalidPrices[10] = NaN;

    expect(() => calculateMACD(invalidPrices)).toThrow();
  });
});
