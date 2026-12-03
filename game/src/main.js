// main.js — the yard's clock. A fixed 1280x720 stage is drawn once per frame; the night advances
// in in-game minutes while the yard is open, the crowd is simulated against it, and every scene
// the game is photographed in (see shots.js) is staged before the first frame is drawn.

import { createYard, crowdNow, closeDay, startNextDay, DAY_MINUTES, PLOT_COLUMNS, PLOT_ROWS } from './yard.js';
import { createLayout, STAGE, drawSky, drawLanternLine, drawWharf, drawEmptySlot, drawStall, drawCustomer, drawCoin } from './render.js';
import { drawTopBar, drawBuildPanel, drawLedgerStrip, drawTitle, drawProfitScreen } from './hud.js';
import { createCrowd, updateCrowd } from './crowd.js';
import { createInput, bindInput, moveCursorInPlot } from './input.js';
import { readScene, stageScene } from './shots.js';
import { makeRng } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const scene = readScene();

const input = createInput();

const game = {
  yard: createYard(scene.seed || 1),
  layout: createLayout(),
  crowd: createCrowd(),
  input,
  coins: [],
  rng: makeRng(scene.seed || 1),
  time: 0,
  // The chosen stall type lives on the input, so a click and a key always agree.
  get chosen() {
    return input.chosen;
  },
  set chosen(value) {
    input.chosen = value;
  },
  moveCursor(dc, dr) {
    moveCursorInPlot(this, dc, dr);
  },
};

stageScene(game, scene);

if (scene.shot) {
  // A staged scene holds still: one frame, at the moment the scene was built.
  game.yard.minute = game.yard.minute;
  draw(Math.max(0.4, game.time));
  window.__sceneReady = true;
} else {
  bindInput(canvas, game);
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}

function resize() {
  canvas.width = STAGE.width;
  canvas.height = STAGE.height;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  if (game.yard.phase === 'open') {
    // One real second is twelve minutes of the night: a night lasts about 45 seconds.
    game.yard.minute += dt * 12;
    updateCrowd(game.yard, game.crowd, dt, game.rng, game.layout);
    if (game.yard.minute >= DAY_MINUTES) {
      closeDay(game.yard);
      status.textContent = `Night ${game.yard.day} closed. Press N for the next night.`;
    }
  }
  draw(game.time);
  requestAnimationFrame(frame);
}

function draw(t) {
  const yard = game.yard;
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);

  drawSky(ctx, t, yard.day);
  drawLanternLine(ctx, t);
  drawWharf(ctx);

  if (yard.phase === 'title') {
    drawTitle(ctx, t);
    return;
  }

  // The lots: empty ones chalked, raised ones built, the cursor's lot ringed.
  for (let i = 0; i < PLOT_COLUMNS * PLOT_ROWS; i += 1) {
    const rect = game.layout.rect(i);
    const stall = yard.slots[i].stall;
    if (stall) {
      drawStall(ctx, rect, stall, t, i === yard.cursor);
    } else {
      drawEmptySlot(ctx, rect, i, i === yard.cursor, false);
    }
  }

  // The crowd, behind the panels so no figure hides the ledger.
  if (yard.phase === 'open') {
    for (const person of game.crowd.people) drawCustomer(ctx, person, game.layout, t);
  }

  for (const coin of game.coins) drawCoin(ctx, coin);

  drawTopBar(ctx, yard);
  drawBuildPanel(ctx, yard, yard.cursor);
  drawLedgerStrip(ctx, yard, performance.now());

  if (yard.phase === 'profit') drawProfitScreen(ctx, yard, t);
}
