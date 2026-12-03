// yard.js — the yard's books: the plot, the cash, the clock and the day ledger.
// Everything that changes the yard's money goes through the functions here, so the profit
// screen and the forecast line always read the same numbers the simulation used.

import { STALLS, RUNNER, DAY_MINUTES, STARTING_CASH, STARTING_REVIEWS, forecast, stallById } from './catalog.js';

/** The plot: a wharf of twelve lots, four across and three deep, laid out in reading order. */
export const PLOT_COLUMNS = 4;
export const PLOT_ROWS = 3;

export function createYard(seed = 1) {
  return {
    seed,
    cash: STARTING_CASH,
    day: 1,
    minute: 0,
    reviews: STARTING_REVIEWS,
    crowd: 1,
    runners: 0,
    slots: Array.from({ length: PLOT_COLUMNS * PLOT_ROWS }, () => ({ stall: null, since: 0 })),
    cursor: 0,
    ledger: emptyLedger(),
    history: [],
    served: 0,
    missed: 0,
    phase: 'title', // title | open | closing | profit
    toast: '',
    toastUntil: 0,
  };
}

export function emptyLedger() {
  return { revenue: 0, upkeep: 0, wages: 0, tips: 0, serves: 0, walkouts: 0 };
}

/** The stall a lot holds, or null. */
export function stallAt(yard, index) {
  return yard.slots[index] ? yard.slots[index].stall : null;
}

/** Build the stall of `id` on lot `index`; returns true when it was paid for and raised. */
export function buildStall(yard, index, id) {
  const stall = stallById(id);
  const slot = yard.slots[index];
  if (!stall || !slot || slot.stall) return false;
  if (yard.cash < stall.cost) {
    announce(yard, `The ${stall.name} wants $${stall.cost}; the yard holds $${Math.floor(yard.cash)}.`);
    return false;
  }
  yard.cash -= stall.cost;
  slot.stall = { ...stall, builtDay: yard.day, servesTonight: 0 };
  announce(yard, `${stall.name} raised for $${stall.cost}.`);
  return true;
}

/** Hire a runner: one more pair of hands for every stall, paid a wage each night. */
export function hireRunner(yard) {
  if (yard.cash < RUNNER.cost) {
    announce(yard, `A runner costs $${RUNNER.cost} to hire.`);
    return false;
  }
  if (yard.runners >= 3) {
    announce(yard, 'Three runners is every tray the yard can carry.');
    return false;
  }
  yard.cash -= RUNNER.cost;
  yard.runners += 1;
  announce(yard, `Runner hired. Trays move ${Math.round(RUNNER.speedup * 100)}% faster.`);
  return true;
}

/** What one serve of this stall pays tonight: its price, raised by the yard's reviews. */
export function servePrice(yard, stall) {
  return stall.price * (0.86 + yard.reviews * 0.045);
}

/** A customer paid: book the money and the serve. */
export function bookServe(yard, stall) {
  const paid = servePrice(yard, stall);
  yard.cash += paid;
  yard.ledger.revenue += paid;
  yard.ledger.serves += 1;
  yard.served += 1;
  stall.servesTonight = (stall.servesTonight || 0) + 1;
  const tip = paid > stall.price ? paid - stall.price : 0;
  yard.ledger.tips += tip;
  yard.reviews = Math.min(5, yard.reviews + 0.004);
}

/** A customer gave up waiting: it costs reviews, not cash. */
export function bookWalkout(yard) {
  yard.ledger.walkouts += 1;
  yard.missed += 1;
  yard.reviews = Math.max(1, yard.reviews - 0.02);
}

/** Close the night: charge upkeep and wages, file the ledger, open the profit screen. */
export function closeDay(yard) {
  const upkeep = yard.slots.reduce((sum, slot) => sum + (slot.stall ? slot.stall.upkeep : 0), 0);
  const wages = yard.runners * RUNNER.wage;
  yard.cash -= upkeep + wages;
  yard.ledger.upkeep = upkeep;
  yard.ledger.wages = wages;
  yard.ledger.net = yard.ledger.revenue + yard.ledger.tips - upkeep - wages;
  yard.history.push({ day: yard.day, ...yard.ledger });
  yard.phase = 'profit';
}

/** Start the next night on the same yard, with a crowd that remembers the last one. */
export function startNextDay(yard) {
  const last = yard.history[yard.history.length - 1];
  if (last) {
    const buzz = last.serves >= 40 ? 0.12 : last.walkouts > 12 ? -0.16 : 0.03;
    yard.crowd = Math.max(0.55, Math.min(2.2, yard.crowd + buzz));
  }
  yard.day += 1;
  yard.minute = 0;
  yard.ledger = emptyLedger();
  yard.served = 0;
  yard.missed = 0;
  for (const slot of yard.slots) if (slot.stall) slot.stall.servesTonight = 0;
  yard.phase = 'open';
}

/** How busy the yard is this minute: the crowd peaks around the middle of the night. */
export function crowdNow(yard) {
  const t = (yard.minute - 60) / (DAY_MINUTES - 60);
  if (t < 0 || t > 1) return 0;
  const bell = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  return yard.crowd * (0.35 + 0.65 * bell);
}

export function announce(yard, text) {
  yard.toast = text;
  yard.toastUntil = performance.now() + 3200;
}

export function stallList() {
  return STALLS;
}

export { forecast, RUNNER, DAY_MINUTES };
