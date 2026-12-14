// Seeded goals for the Module 3 mechanic: goal progress bars.
// Each goal tracks one product toward a target, with the changes the owner logged.
export const GOAL_TYPES = {
  profit: { label: 'Profit ($/mo)', unit: '$' },
  sales: { label: 'Sales ($/mo)', unit: '$' },
  margin: { label: 'Margin (%)', unit: '%' },
};

export const CHANGE_TYPES = [
  'Raised the price',
  'Lowered the price',
  'Put it on sale',
  'Moved it in the store',
  'Featured it on the website',
  'Promoted it (email, social, ads)',
  'Found a cheaper supplier',
  'Bundled it with another product',
  'Something else',
];

export const SEED_GOALS = [
  {
    id: 1,
    product: 'Throw pillows',
    type: 'sales',
    start: 4770,
    target: 6000,
    current: 5850,
    changes: [{ what: 'Featured it on the website', when: 'Nov 25' }],
    result: { tone: 'good', text: 'Since you featured them online, pillow sales are up 23%. You\'re $150 away from your goal.' },
  },
  {
    id: 2,
    product: 'Soy candles',
    type: 'profit',
    start: 1070,
    target: 1500,
    current: 1370,
    changes: [
      { what: 'Raised the price', when: 'Dec 2' },
      { what: 'Moved it in the store', when: 'Dec 9' },
    ],
    result: { tone: 'good', text: 'Since the $4 price increase, margin went from 17% to 24% and you sell only 8% fewer candles. Profit is up.' },
  },
  {
    id: 3,
    product: 'Reed diffusers',
    type: 'margin',
    start: 10.7,
    target: 25,
    current: 12.1,
    changes: [{ what: 'Put it on sale', when: 'Dec 1' }],
    result: { tone: 'bad', text: 'The 15% sale sold 30% more diffusers, but margin fell to 4% while it ran, so profit dropped. Try a cheaper supplier instead?' },
  },
  {
    id: 4,
    product: 'Ceramic mugs',
    type: 'profit',
    start: 1650,
    target: 2000,
    current: 2060,
    changes: [{ what: 'Bundled it with another product', when: 'Nov 18' }],
    result: { tone: 'done', text: 'Goal hit on Dec 8! Bundling mugs with candles lifted mug profit 25%.' },
  },
];

export const fmtGoal = (type, n) =>
  GOAL_TYPES[type].unit === '%'
    ? `${n.toFixed(1)}%`
    : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

// Progress from where the goal started to the target, capped at 100.
export const progressOf = (g) =>
  Math.max(0, Math.min(100, ((g.current - g.start) / (g.target - g.start)) * 100));
