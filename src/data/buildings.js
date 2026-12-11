// Balancing notes: DESIGN.md. cost and income are for level 1; income is per second.
export const BUILDINGS = {
  lemonade:   { name: 'Lemonade Stand', emoji: '🍋', cost: 10,    income: 0.04,  unlockAt: 0 },
  newsstand:  { name: 'Newsstand',      emoji: '📰', cost: 150,   income: 0.3,   unlockAt: 1.5e3 },
  foodtruck:  { name: 'Food Truck',     emoji: '🚚', cost: 2.5e3, income: 2.5,   unlockAt: 2.5e4 },
  cafe:       { name: 'Café',           emoji: '☕', cost: 4e4,   income: 20,    unlockAt: 4e5 },
  bakery:     { name: 'Bakery',         emoji: '🥐', cost: 6e5,   income: 150,   unlockAt: 6e6 },
  boutique:   { name: 'Boutique',       emoji: '👗', cost: 1e7,   income: 1.2e3, unlockAt: 1e8 },
  restaurant: { name: 'Restaurant',     emoji: '🍽️', cost: 1.5e8, income: 9e3,   unlockAt: 1.5e9 },
  office:     { name: 'Office',         emoji: '🏢', cost: 2.5e9, income: 7.5e4, unlockAt: 2.5e10 },
  factory:    { name: 'Factory',        emoji: '🏭', cost: 4e10,  income: 6e5,   unlockAt: 4e11 },
  skyscraper: { name: 'Skyscraper',     emoji: '🏙️', cost: 6e11,  income: 4.5e6, unlockAt: 6e12 },
};
