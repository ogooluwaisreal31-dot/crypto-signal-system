import { describe, it, expect } from 'vitest';
import { calculateRSI } from './rsi.js';

describe('calculateRSI', () => {
  it('should return 100 when prices only increase', () => {
    const prices = Array.from({ length: 20 }, (_, i) => 100 + i);

    const result = calculateRSI(prices, 14);

    expect(result.at(-1)).toBe(100);
  });

  it('should return 0 when prices only decrease', () => {
    const prices = Array.from({ length: 20 }, (_, i) => 120 - i);

    const result = calculateRSI(prices, 14);

    expect(result.at(-1)).toBe(0);
  });

  it('should return an empty array when data is insufficient', () => {
    expect(calculateRSI([10, 20], 14)).toEqual([]);
  });

  it('should reject non-array input', () => {
    expect(() => calculateRSI(null, 14)).toThrow();
  });

  it('should reject invalid periods', () => {
    expect(() => calculateRSI([10, 20, 30], 0)).toThrow();
  });

  it('should return the expected number of values', () => {
    const prices = Array.from({ length: 30 }, (_, i) => 100 + i);

    expect(calculateRSI(prices, 14)).toHaveLength(16);
  });
});
