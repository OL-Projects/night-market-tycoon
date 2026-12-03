// rng.js — a small seeded generator so the yard's nights replay the same way, wherever a
// screenshot is taken and whatever machine runs it. mulberry32, one 32-bit state.

export function makeRng(seed = 1) {
  let state = (Number(seed) || 1) >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
