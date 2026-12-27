import { describe, it, expect, vi, beforeEach } from 'vitest';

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

import { getClosedKlines } from '../api/market-data.js';
import { analyzeMarket } from '../strategy/analyze.js';
import { calculatePositionSize } from '../risk/position-sizing.js';
import { generateSignal } from './generate-signal.js';

describe('generateSignal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

  it('should return NO_TRADE when candle data is insufficient', async () => {
    getClosedKlines.mockResolvedValue(
      Array(100).fill({})
    );

    const result = await generateSignal({
      symbol: 'BTCUSDT',
      equity: 1000
    });

    expect(result.signal).toBe('NO_TRADE');
    expect(analyzeMarket).not.toHaveBeenCalled();
  });

  it('should return NO_TRADE when market analysis finds no opportunity', async () => {
    getClosedKlines.mockResolvedValue(
      Array(250).fill({})
    );

    analyzeMarket.mockReturnValue({
      signal: 'NO_TRADE',
      reason: 'Weak trend'
    });

    const result = await generateSignal({
      symbol: 'BTCUSDT',
      equity: 1000
    });

    expect(result.signal).toBe('NO_TRADE');
    expect(result.reason).toBe('Weak trend');
    expect(calculatePositionSize).not.toHaveBeenCalled();
  });

  it('should return a signal awaiting manual approval', async () => {
    getClosedKlines.mockResolvedValue(
      Array(250).fill({})
    );

    analyzeMarket.mockReturnValue({
      signal: 'LONG',
      entry: 100,
      stopLoss: 98,
      takeProfit: 104,
      riskReward: 2,
      indicators: {}
    });

    calculatePositionSize.mockReturnValue({
      accepted: true,
      quantity: 2.5,
      positionValue: 250,
      riskAmount: 5,
      leverage: 2,
      estimatedMargin: 125
    });

    const result = await generateSignal({
      symbol: 'BTCUSDT',
      equity: 1000
    });

    expect(result.signal).toBe('LONG');
    expect(result.status).toBe('AWAITING_MANUAL_APPROVAL');
    expect(result.position.leverage).toBe(2);
  });

  it('should reject a trade when risk management rejects it', async () => {
    getClosedKlines.mockResolvedValue(
      Array(250).fill({})
    );

    analyzeMarket.mockReturnValue({
      signal: 'LONG',
      entry: 100,
      stopLoss: 98,
      takeProfit: 104,
      riskReward: 2
    });

    calculatePositionSize.mockReturnValue({
      accepted: false,
      reason: 'Required leverage exceeds the configured maximum'
    });

    const result = await generateSignal({
      symbol: 'BTCUSDT',
      equity: 1000
    });

    expect(result.signal).toBe('REJECTED');
  });
});
