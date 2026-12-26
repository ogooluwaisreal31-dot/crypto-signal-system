import { describe, it, expect } from 'vitest';
import { filterClosedCandles } from './market-data.js';

describe('filterClosedCandles', () => {
  const now = Date.UTC(2026, 11, 26, 12, 30);

  const candles = [
    { timestamp: Date.UTC(2026, 11, 26, 11, 0), close: 100 },
    { timestamp: Date.UTC(2026, 11, 26, 12, 0), close: 101 },
    { timestamp: Date.UTC(2026, 11, 26, 12, 30), close: 102 }
  ];

  it('should remove unfinished candles', () => {
    const result = filterClosedCandles(candles, '60', now);

    expect(result).toHaveLength(1);
    expect(result[0].close).toBe(100);
  });

  it('should retain candles whose closing time has passed', () => {
    const result = filterClosedCandles(candles, '15', now);

    expect(result).toHaveLength(2);
  });

  it('should reject unsupported intervals', () => {
    expect(() =>
      filterClosedCandles(candles, 'D', now)
    ).toThrow('Unsupported candle interval');
  });

  it('should reject invalid candle input', () => {
    expect(() =>
      filterClosedCandles(null, '60', now)
    ).toThrow('Candles must be an array');
  });
});
