import { describe, it, expect } from 'vitest';
import { calculateADX } from './adx.js';

describe('calculateADX', () => {
  const candles = Array.from({ length: 100 }, (_, i) => ({
    timestamp: i,
    open: 100 + i,
    high: 102 + i,
    low: 99 + i,
    close: 101 + i,
    volume: 1000
  }));

  it('should return ADX results for sufficient candle data', () => {
    const result = calculateADX(candles, 14);

    expect(result.length).toBeGreaterThan(0);
  });

  it('should return valid ADX and directional indicator values', () => {
    const result = calculateADX(candles, 14);
    const latest = result.at(-1);

    expect(Number.isFinite(latest.adx)).toBe(true);
    expect(Number.isFinite(latest.plusDI)).toBe(true);
    expect(Number.isFinite(latest.minusDI)).toBe(true);
  });

  it('should keep indicator values between 0 and 100', () => {
    const result = calculateADX(candles, 14);
    const latest = result.at(-1);

    expect(latest.adx).toBeGreaterThanOrEqual(0);
    expect(latest.adx).toBeLessThanOrEqual(100);
    expect(latest.plusDI).toBeGreaterThanOrEqual(0);
    expect(latest.plusDI).toBeLessThanOrEqual(100);
    expect(latest.minusDI).toBeGreaterThanOrEqual(0);
    expect(latest.minusDI).toBeLessThanOrEqual(100);
  });

  it('should return an empty array for insufficient data', () => {
    expect(calculateADX(candles.slice(0, 10), 14)).toEqual([]);
  });

  it('should reject non-array input', () => {
    expect(() => calculateADX(null, 14)).toThrow();
  });

  it('should reject invalid periods', () => {
    expect(() => calculateADX(candles, 0)).toThrow();
  });
});
