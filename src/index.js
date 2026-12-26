import { Hono } from 'hono';

const app = new Hono();

app.get('/', (c) => {
  return c.json({
    name: 'Crypto Signal System',
    version: '1.0.0',
    status: 'operational',
    exchange: 'Bybit',
    market: 'USDT Perpetual',
    trading_style: 'Swing Trading',
    supported_pairs: 15,
    risk_per_trade: 0.5,
    leverage: {
      minimum: 1,
      maximum: 50
    },
    execution: 'Manual Approval'
  });
});

app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

export default app;
