import { describe, it, expect } from 'vitest';
import { calculateEMA } from './ema.js';

describe('calculateEMA', () => {
  it('should calculate the initial EMA using the SMA', () => {
    const result = calculateEMA([10, 20, 30, 40], 3);

    expect(result[0]).toBe(20);
  });

  it('should calculate subsequent EMA values correctly', () => {
    const result = calculateEMA([10, 20, 30, 40], 3);

    expect(result[1]).toBe(30);
  });

  it('should return an empty array when data is insufficient', () => {
    expect(calculateEMA([10, 20], 3)).toEqual([]);
  });

  it('should reject non-array input', () => {
    expect(() => calculateEMA(null, 3)).toThrow();
  });

  it('should reject invalid periods', () => {
    expect(() => calculateEMA([10, 20, 30], 0)).toThrow();
  });

  it('should return the correct number of values', () => {
    const result = calculateEMA(
      [10, 20, 30, 40, 50, 60],
      3
    );

    expect(result).toHaveLength(4);
  });
});
