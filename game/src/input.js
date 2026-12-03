// input.js — the keeper's hands: a keyboard and a mouse, nothing else.
// Keys pick a stall type, the arrows walk the lots, ENTER raises the stall, R hires a runner,
// N closes the night and opens the next one, and SPACE opens the yard from its title card.

import { STALLS } from './catalog.js';
import { buildStall, hireRunner, closeDay, startNextDay, announce, PLOT_COLUMNS, PLOT_ROWS } from './yard.js';

export function createInput() {
  return { chosen: 0 };
}

export function bindInput(canvas, game) {
  window.addEventListener('keydown', (event) => {
    const { yard } = game;
    const key = event.key.toLowerCase();

    if (yard.phase === 'title') {
      if (key === ' ' || key === 'enter') {
        yard.phase = 'open';
        announce(yard, 'The yard opens. Build a stall on any empty lot.');
        event.preventDefault();
      }
      return;
    }

    if (yard.phase === 'profit') {
      if (key === 'n' || key === 'enter' || key === ' ') {
        startNextDay(yard);
        event.preventDefault();
      }
      return;
    }

    if (key >= '1' && key <= '4') {
      game.chosen = Number(key) - 1;
      const stall = STALLS[game.chosen];
      if (stall) announce(yard, `${stall.name} selected — $${stall.cost}. Choose a lot and press ENTER.`);
      return;
    }

    if (key === 'arrowleft') game.moveCursor(-1, 0);
    else if (key === 'arrowright') game.moveCursor(1, 0);
    else if (key === 'arrowup') game.moveCursor(0, -1);
    else if (key === 'arrowdown') game.moveCursor(0, 1);
    else if (key === 'enter') {
      const stall = STALLS[game.chosen];
      if (stall) buildStall(yard, yard.cursor, stall.id);
    } else if (key === 'r') hireRunner(yard);
    else if (key === 'n') {
      if (yard.slots.some((slot) => slot.stall)) closeDay(yard);
      else announce(yard, 'Nothing to sell yet: build a stall before closing the night.');
    } else return;

    event.preventDefault();
  });

  canvas.addEventListener('click', (event) => {
    const { yard, layout } = game;
    if (yard.phase !== 'open') return;
    const bounds = canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 1280;
    const y = ((event.clientY - bounds.top) / bounds.height) * 720;
    for (let i = 0; i < PLOT_COLUMNS * PLOT_ROWS; i += 1) {
      const rect = layout.rect(i);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        yard.cursor = i;
        const stall = STALLS[game.chosen];
        if (stall && !yard.slots[i].stall) buildStall(yard, i, stall.id);
        return;
      }
    }
  });
}

/** Walk the lot cursor one step, wrapping at the plot's edges. */
export function moveCursorInPlot(game, dc, dr) {
  const yard = game.yard;
  const col = (yard.cursor % PLOT_COLUMNS + dc + PLOT_COLUMNS) % PLOT_COLUMNS;
  const row = (Math.floor(yard.cursor / PLOT_COLUMNS) + dr + PLOT_ROWS) % PLOT_ROWS;
  yard.cursor = row * PLOT_COLUMNS + col;
}
