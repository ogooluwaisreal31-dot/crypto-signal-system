import { describe, it, expect } from 'vitest';
import { analyzeMarket } from './analyze.js';

describe('analyzeMarket', () => {
  it('should reject insufficient candle data', () => {
    const result = analyzeMarket([]);

    expect(result.signal).toBe('NO_TRADE');
    expect(result.reason).toBe('Insufficient candle data');
  });

  it('should reject insufficient data even when candles are provided', () => {
    const candles = Array.from({ length: 100 }, (_, i) => ({
      timestamp: i,
      open: 100,
      high: 102,
      low: 98,
      close: 101,
      volume: 1000
    }));

    const result = analyzeMarket(candles);

    expect(result.signal).toBe('NO_TRADE');
    expect(result.reason).toBe('Insufficient candle data');
  });

  it('should reject invalid candle data', () => {
    const candles = Array.from({ length: 220 }, (_, i) => ({
      timestamp: i,
      open: 100,
      high: 102,
      low: 98,
      close: 101,
      volume: 1000
    }));

    candles[100].close = NaN;

    expect(() => analyzeMarket(candles)).toThrow('Invalid candle data');
  });

  it('should return a valid decision for sufficient candle data', () => {
    const candles = Array.from({ length: 250 }, (_, i) => {
      const close = 100 + i * 0.1;

      return {
        timestamp: i,
        open: close - 0.05,
        high: close + 0.2,
        low: close - 0.2,
        close,
        volume: 1000
      };
    });

    const result = analyzeMarket(candles);

    expect(['LONG', 'SHORT', 'NO_TRADE']).toContain(result.signal);
  });
});
