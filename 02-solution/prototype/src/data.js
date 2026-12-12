// Realistic sample data for a small home-goods shop: last 90 days of sales.
export const SHOP = {
  name: 'Harbor & Pine',
  period: 'Last 90 days',
  transactions: 1284,
};

export const PRODUCTS = [
  { name: 'Linen throw blankets', revenue: 22600, cost: 11300, units: 251 },
  { name: 'Soy candles', revenue: 18400, cost: 15200, units: 920 },
  { name: 'Throw pillows', revenue: 14300, cost: 8000, units: 318 },
  { name: 'Ceramic mugs', revenue: 9800, cost: 3900, units: 490 },
  { name: 'Reed diffusers', revenue: 8900, cost: 7950, units: 356 },
  { name: 'Wall prints', revenue: 7200, cost: 1800, units: 144 },
  { name: 'Planters', revenue: 6100, cost: 4700, units: 203 },
  { name: 'Cutting boards', revenue: 5400, cost: 2700, units: 108 },
].map((p) => ({
  ...p,
  profit: p.revenue - p.cost,
  margin: (p.revenue - p.cost) / p.revenue,
}));

export const TOTALS = PRODUCTS.reduce(
  (t, p) => ({ revenue: t.revenue + p.revenue, profit: t.profit + p.profit }),
  { revenue: 0, profit: 0 }
);

export const INDUSTRIES = [
  'Retail: home goods',
  'Retail: apparel & accessories',
  'Food & beverage',
  'Beauty & wellness',
  'Professional services',
  'Other',
];

export const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const pct = (n) => `${(n * 100).toFixed(1)}%`;
