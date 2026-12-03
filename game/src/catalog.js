// catalogue.js — the yard's stalls and the people who run them.
// Money is in whole dollars. Every stall is a small, named business of the Vermilion Yard,
// an invented night market on a river wharf: no commercial game is copied.

/** One buildable stall type. cost is paid once; upkeep is charged every night; price is one serve. */
export const STALLS = [
  {
    id: 'noodle', key: '1', name: 'Lantern Noodle Bar', blurb: 'Hand-pulled noodles under a red lantern',
    cost: 120, price: 9, upkeep: 24, serveSeconds: 2.6, seats: 2,
    awning: '#e2483d', trim: '#ffd9a0', glow: '#ff8f5a', pot: '#2b3548',
  },
  {
    id: 'tea', key: '2', name: 'Jasmine Tea Cart', blurb: 'Iced jasmine by the cup, poured tall',
    cost: 90, price: 6, upkeep: 16, serveSeconds: 1.8, seats: 3,
    awning: '#3f8f7a', trim: '#e8f5c8', glow: '#8fe0b0', pot: '#22303c',
  },
  {
    id: 'skewer', key: '3', name: 'Charcoal Skewer Grill', blurb: 'Cumin smoke, six skewers to a tray',
    cost: 150, price: 12, upkeep: 30, serveSeconds: 3.4, seats: 2,
    awning: '#d98324', trim: '#ffe3b0', glow: '#ffb347', pot: '#33261c',
  },
  {
    id: 'firework', key: '4', name: 'Sparkler Booth', blurb: 'Cold sparks for the last hour of the night',
    cost: 200, price: 17, upkeep: 38, serveSeconds: 2.2, seats: 2,
    awning: '#6b5bd2', trim: '#d9d2ff', glow: '#a99bff', pot: '#241f3d',
  },
];

/** A runner carries trays between stalls, so every stall in the yard serves faster. */
export const RUNNER = { cost: 260, wage: 45, speedup: 0.18, name: 'Yard runner' };

/** The night runs from dusk to the small hours; a day is this many in-game minutes. */
export const DAY_MINUTES = 540;
export const OPEN_MINUTES = 60;

/** What a fresh yard costs to open: cash on hand, and the reviews the yard starts with. */
export const STARTING_CASH = 420;
export const STARTING_REVIEWS = 3.1;

/** A stall's nightly take at full crowd, used by the forecast line on the build panel. */
export function forecast(stall, crowd, runners) {
  const serves = (DAY_MINUTES - OPEN_MINUTES) / (stall.serveSeconds * (1 - RUNNER.speedup * runners));
  return Math.round(serves * stall.price * crowd) - stall.upkeep - RUNNER.wage * runners;
}

export function stallById(id) {
  return STALLS.find((s) => s.id === id) || null;
}
