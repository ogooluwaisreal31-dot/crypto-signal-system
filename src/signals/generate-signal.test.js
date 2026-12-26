import { describe, it, expect, vi } from 'vitest';

vi.mock('../api/bybit.js', () => ({
  TRADING_PAIRS: ['BTCUSDT', 'ETHUSDT']
}));

vi.mock('../api/market-data.js', () => ({
  getClosedKlines: vi.fn()
}));

vi.mock('../strategy/analyze.js', () => ({
  analyzeMarket: vi.fn()
}));

vi.mock('../risk/position-sizing.js', () => ({
  calculatePositionSize: vi.fn()
}));

import { generateSignal } from './generate-signal.js';

describe('generateSignal', () => {
  it('should reject unsupported trading pairs', async () => {
    await expect(
      generateSignal({
        symbol: 'INVALIDUSDT',
        equity: 1000
      })
    ).rejects.toThrow('Unsupported trading pair');
  });

  it('should reject invalid account equity', async () => {
    await expect(
      generateSignal({
        symbol: 'BTCUSDT',
        equity: 0
      })
    ).rejects.toThrow('Invalid account equity');
  });
});
