// shots.js — the scenes the game is photographed in. A page opened with ?shot=title|build|crowd|
// profit&seed=N runs that scene deterministically and holds it still, so a screenshot of the game
// is a render of the game's own code, never a composite.

import { createYard, buildStall, hireRunner, closeDay, startNextDay, bookServe, bookWalkout } from './yard.js';
import { createCrowd, updateCrowd } from './crowd.js';
import { makeRng } from './rng.js';

export function readScene() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot') || null;
  const seed = Number(params.get('seed') || 1);
  return { shot, seed };
}

/** Build the yard the way a careful keeper would have it by the scene's night. */
export function stageScene(game, scene) {
  const { yard } = game;
  const rng = makeRng(scene.seed || 1);

  if (scene.shot === 'title') {
    yard.phase = 'title';
    return;
  }

  // A yard a few nights in: three stalls raised, one runner, a crowd that knows the place.
  buildStall(yard, 0, 'noodle');
  buildStall(yard, 1, 'tea');

  if (scene.shot === 'build') {
    yard.phase = 'open';
    yard.cash = 412;
    yard.chosen = 2;
    yard.cursor = 7;
    yard.minute = 150;
    return;
  }

  buildStall(yard, 2, 'skewer');
  hireRunner(yard);

  if (scene.shot === 'crowd') {
    yard.phase = 'open';
    yard.minute = 268;
    yard.reviews = 4.2;
    yard.crowd = 1.35;
    yard.ledger.serves = 61;
    yard.ledger.revenue = 638;
    yard.ledger.walkouts = 3;
    // Run the crowd forward so the yard is full when the frame is taken.
    const crowd = createCrowd();
    for (let i = 0; i < 260; i += 1) {
      updateCrowd(yard, crowd, 1 / 20, rng, game.layout);
      yard.minute += 0.02;
    }
    game.crowd = crowd;
    return;
  }

  // profit: a full night already closed, and the screen that reports it.
  if (scene.shot === 'profit') {
    yard.minute = 380;
    yard.reviews = 4.3;
    yard.crowd = 1.4;
    yard.ledger.revenue = 912;
    yard.ledger.tips = 74;
    yard.ledger.serves = 84;
    yard.ledger.walkouts = 5;
    yard.history.push({ day: 1, revenue: 402, upkeep: 40, wages: 0, tips: 18, serves: 46, walkouts: 19, net: 380 });
    yard.history.push({ day: 2, revenue: 611, upkeep: 70, wages: 45, tips: 41, serves: 62, walkouts: 11, net: 537 });
    closeDay(yard);
    yard.phase = 'profit';
    return;
  }

  yard.phase = 'open';
  yard.minute = 200;
}
