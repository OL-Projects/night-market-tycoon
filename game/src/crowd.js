// crowd.js — the evening crowd: who walks in, where they queue, and when they give up.
// A customer is drawn as a small hooded figure; the mood bubble above it is the only HUD the
// world needs, and the yard's reviews move with the queue it sees.

import { crowdNow, bookServe, bookWalkout, servePrice } from './yard.js';

const MOODS = ['happy', 'content', 'impatient', 'leaving'];

export function createCrowd() {
  return { people: [], nextId: 1, spawnBudget: 0 };
}

/** One customer arriving at the wharf gate, in yard coordinates. */
function spawnPerson(yard, rng) {
  const built = yard.slots.map((slot, index) => (slot.stall ? index : -1)).filter((i) => i >= 0);
  if (built.length === 0) return null;
  const target = built[Math.floor(rng() * built.length)];
  return {
    id: `guest-${Math.floor(rng() * 1e6)}`,
    x: rng() * 120 - 60,
    y: 0,
    target,
    state: 'walking',
    timer: 0,
    patience: 14 + rng() * 16,
    mood: 'content',
    colour: hoodColour(rng),
    bob: rng() * Math.PI * 2,
    paid: 0,
  };
}

function hoodColour(rng) {
  const palette = ['#e8b04b', '#e2725b', '#7fb3d5', '#9ad1a0', '#d5a6e0', '#f2d0a4'];
  return palette[Math.floor(rng() * palette.length)];
}

/** Advance the crowd by `dt` seconds; `rng` keeps the night reproducible. */
export function updateCrowd(yard, crowd, dt, rng, layout) {
  const busy = crowdNow(yard);
  crowd.spawnBudget += busy * dt * 1.5;
  while (crowd.spawnBudget >= 1) {
    crowd.spawnBudget -= 1;
    const person = spawnPerson(yard, rng);
    if (person) crowd.people.push(person);
  }

  for (const person of crowd.people) {
    const stall = yard.slots[person.target] && yard.slots[person.target].stall;
    if (!stall || person.state === 'gone') {
      person.state = 'gone';
      continue;
    }
    const spot = layout.slotCentre(person.target);
    if (person.state === 'walking') {
      const dx = spot.x - person.x;
      const dy = spot.y - person.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) {
        person.state = 'queueing';
        person.timer = 0;
      } else {
        person.x += (dx / dist) * 34 * dt;
        person.y += (dy / dist) * 34 * dt;
        person.bob += dt * 6;
      }
      continue;
    }
    if (person.state === 'queueing') {
      person.timer += dt;
      const serveTime = stall.serveSeconds * (1 - 0.18 * yard.runners);
      const patienceLeft = person.patience - person.timer;
      person.mood = patienceLeft < 4 ? 'impatient' : 'happy';
      if (person.timer >= serveTime) {
        person.paid = servePrice(yard, stall);
        bookServe(yard, stall);
        person.state = 'leaving';
        person.timer = 0;
      } else if (patienceLeft <= 0) {
        person.state = 'leaving';
        person.mood = 'leaving';
        person.timer = 0;
        bookWalkout(yard);
      }
      continue;
    }
    if (person.state === 'leaving') {
      person.y += 40 * dt;
      person.x += Math.sin(person.bob + person.timer * 3) * 8 * dt;
      person.timer += dt;
      if (person.timer > 2.2) person.state = 'gone';
    }
  }

  crowd.people = crowd.people.filter((p) => p.state !== 'gone');
  return crowd;
}
