/* =============================================
   AgriBridge Price Service
   Manages commodity price data (demo + Supabase)
   ============================================= */

export const CROP_EMOJI = {
  Wheat: '🌾', Rice: '🍚', Tomato: '🍅', Onion: '🧅', Potato: '🥔',
  Soybean: '🫘', Cotton: '🏵️', Sugarcane: '🎋', Maize: '🌽', Chilli: '🌶️'
};

export const DEMO_PRICES = [
  { commodity: 'Wheat', price: 2520, previousPrice: 2490, unit: 'per_quintal', market: 'Delhi', emoji: '🌾' },
  { commodity: 'Rice', price: 3260, previousPrice: 3180, unit: 'per_quintal', market: 'Delhi', emoji: '🍚' },
  { commodity: 'Tomato', price: 2800, previousPrice: 2400, unit: 'per_quintal', market: 'Delhi', emoji: '🍅' },
  { commodity: 'Onion', price: 1250, previousPrice: 1100, unit: 'per_quintal', market: 'Delhi', emoji: '🧅' },
  { commodity: 'Potato', price: 1180, previousPrice: 1050, unit: 'per_quintal', market: 'Delhi', emoji: '🥔' },
  { commodity: 'Soybean', price: 4300, previousPrice: 4400, unit: 'per_quintal', market: 'Indore', emoji: '🫘' },
  { commodity: 'Cotton', price: 6280, previousPrice: 6350, unit: 'per_quintal', market: 'Rajkot', emoji: '🏵️' },
  { commodity: 'Sugarcane', price: 360, previousPrice: 355, unit: 'per_quintal', market: 'Lucknow', emoji: '🎋' },
  { commodity: 'Maize', price: 1980, previousPrice: 2020, unit: 'per_quintal', market: 'Delhi', emoji: '🌽' },
  { commodity: 'Chilli', price: 12800, previousPrice: 13500, unit: 'per_quintal', market: 'Guntur', emoji: '🌶️' },
];

/* Historical price data - 12 months per commodity */
const HISTORY_DATA = {
  Wheat:     [2180, 2210, 2275, 2340, 2410, 2485, 2520, 2490, 2430, 2350, 2150, 2100],
  Rice:      [3250, 3300, 3190, 3150, 3420, 3510, 3480, 3350, 3280, 3210, 3180, 3260],
  Tomato:    [1800, 3200, 4500, 3800, 2100, 1500, 1200, 1400, 1600, 2000, 2400, 2800],
  Onion:     [1200, 1450, 1800, 2600, 3200, 2800, 2200, 1800, 1500, 1300, 1100, 1250],
  Potato:    [1100, 1250, 1380, 1200, 1050, 950, 880, 820, 780, 900, 1050, 1180],
  Soybean:   [4200, 4350, 4100, 3900, 4000, 4250, 4500, 4700, 4800, 4600, 4400, 4300],
  Cotton:    [6200, 6100, 5900, 5800, 6000, 6300, 6600, 6800, 6750, 6500, 6350, 6280],
  Sugarcane: [315, 315, 320, 325, 330, 340, 345, 350, 350, 355, 355, 360],
  Maize:     [1850, 1920, 1800, 1750, 1680, 1720, 1780, 1830, 1880, 1950, 2020, 1980],
  Chilli:    [12000, 11500, 10800, 10200, 10500, 11000, 11800, 12500, 13200, 14000, 13500, 12800],
};

const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];

export function getHistoricalPrices(commodity) {
  const prices = HISTORY_DATA[commodity] || HISTORY_DATA.Wheat;
  const now = new Date();
  return prices.map((price, i) => {
    const date = new Date(now);
    date.setMonth(date.getMonth() - (12 - i));
    return {
      price,
      recorded_at: date.toISOString(),
      month: MONTHS[i],
      label: MONTHS[i] + ' ' + date.getFullYear().toString().slice(2)
    };
  });
}

export function getCurrentPrices() {
  return DEMO_PRICES.map(p => ({
    ...p,
    change: calculateChange(p.price, p.previousPrice)
  }));
}

export function calculateChange(current, previous) {
  const amount = current - previous;
  const percentage = ((amount / previous) * 100).toFixed(1);
  let direction = 'stable';
  if (amount > 0) direction = 'up';
  else if (amount < 0) direction = 'down';
  return { amount, percentage: Math.abs(percentage), direction };
}

export function formatPrice(price) {
  return '₹' + Number(price).toLocaleString('en-IN');
}

export function getCropEmoji(cropName) {
  return CROP_EMOJI[cropName] || '🌿';
}
