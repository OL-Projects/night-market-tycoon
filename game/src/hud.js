// hud.js — the panels a market keeper reads: the till and the clock along the top, the build
// panel down the left, the yard's reviews, the profit screen that closes the night, and the
// title card that opens the first one.

import { STALLS, RUNNER, DAY_MINUTES, forecast } from './catalog.js';
import { STAGE, hexAlpha } from './render.js';

export function drawTopBar(ctx, yard) {
  ctx.fillStyle = 'rgba(8, 10, 20, 0.72)';
  ctx.fillRect(0, 0, STAGE.width, 62);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
  ctx.fillRect(0, 61, STAGE.width, 1);

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(214, 226, 255, 0.62)';
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.fillText('VERMILION YARD · NIGHT MARKET', 28, 24);

  ctx.fillStyle = '#ffd166';
  ctx.font = '700 26px ui-sans-serif, system-ui';
  ctx.fillText(`$${Math.floor(yard.cash).toLocaleString('en-US')}`, 28, 50);

  ctx.fillStyle = 'rgba(214, 226, 255, 0.5)';
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.fillText('TILL', 28 + ctx.measureText(`$${Math.floor(yard.cash).toLocaleString('en-US')}`).width + 12, 49);

  // Day and the hour of the night.
  const hour = 17 + (yard.minute / DAY_MINUTES) * 7;
  const hh = Math.floor(hour);
  const mm = Math.floor((hour - hh) * 60);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '700 22px ui-sans-serif, system-ui';
  ctx.fillText(`Night ${yard.day}`, 300, 44);
  ctx.fillStyle = 'rgba(214, 226, 255, 0.55)';
  ctx.font = '600 13px ui-monospace, monospace';
  ctx.fillText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 300, 60);

  // Reviews and runners.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 16px ui-sans-serif, system-ui';
  ctx.fillText(`${yard.reviews.toFixed(1)} ★`, STAGE.width - 190, 30);
  ctx.fillStyle = 'rgba(214, 226, 255, 0.6)';
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.fillText(`${yard.runners} RUNNER${yard.runners === 1 ? '' : 'S'}`, STAGE.width - 190, 48);

  ctx.fillStyle = 'rgba(214, 226, 255, 0.45)';
  ctx.font = '500 12px ui-sans-serif, system-ui';
  ctx.fillText('ENTER build · 1-4 choose · ←→↑↓ lot · R runner · N close night', STAGE.width - 24, 48);
}

export function drawBuildPanel(ctx, yard, hoveredSlot) {
  const x = 24;
  const y = 84;
  const w = 300;
  const h = 372;
  ctx.fillStyle = 'rgba(9, 12, 24, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(214, 226, 255, 0.55)';
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.fillText('BUILD', x + 18, y + 26);

  STALLS.forEach((stall, i) => {
    const rowY = y + 42 + i * 64;
    const affordable = yard.cash >= stall.cost;
    ctx.fillStyle = affordable ? 'rgba(255, 209, 102, 0.10)' : 'rgba(255, 255, 255, 0.03)';
    ctx.beginPath();
    ctx.roundRect(x + 14, rowY, w - 28, 54, 8);
    ctx.fill();

    ctx.fillStyle = stall.awning;
    ctx.beginPath();
    ctx.roundRect(x + 22, rowY + 12, 30, 30, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(12, 14, 24, 0.85)';
    ctx.font = '700 14px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stall.key, x + 37, rowY + 32);

    ctx.textAlign = 'left';
    ctx.fillStyle = affordable ? '#e8eefc' : 'rgba(214, 226, 255, 0.35)';
    ctx.font = '600 14px ui-sans-serif, system-ui';
    ctx.fillText(stall.name, x + 62, rowY + 24);
    ctx.fillStyle = 'rgba(214, 226, 255, 0.5)';
    ctx.font = '500 11.5px ui-sans-serif, system-ui';
    ctx.fillText(`${stall.blurb}`, x + 62, rowY + 39);

    ctx.textAlign = 'right';
    ctx.fillStyle = affordable ? '#ffd166' : 'rgba(255, 140, 90, 0.7)';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(`$${stall.cost}`, x + w - 22, rowY + 24);
    ctx.fillStyle = 'rgba(214, 226, 255, 0.45)';
    ctx.font = '500 10.5px ui-monospace, monospace';
    ctx.fillText(`$${stall.price}/serve · $${stall.upkeep}/night`, x + w - 22, rowY + 40);
  });

  const fy = y + 42 + STALLS.length * 64 + 6;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(214, 226, 255, 0.5)';
  ctx.font = '500 11px ui-monospace, monospace';
  ctx.fillText(`RUNNER $${RUNNER.cost} · +${Math.round(RUNNER.speedup * 100)}% speed · $${RUNNER.wage}/night`, x + 18, fy + 8);

  // The forecast for the lot under the cursor: what the stall would take tonight.
  const stall = hoveredSlot === null ? null : STALLS[0];
  if (hoveredSlot !== null && stall) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.75)';
    ctx.font = '600 11.5px ui-monospace, monospace';
    ctx.fillText(`LOT ${hoveredSlot + 1} · ${stall.name}`, x + 18, fy + 30);
    ctx.fillStyle = 'rgba(214, 226, 255, 0.55)';
    ctx.fillText(`forecast $${forecast(stall, yard.crowd, yard.runners)} tonight`, x + 18, fy + 46);
  }
}

/** The live ledger strip along the bottom, and the toast a build leaves behind. */
export function drawLedgerStrip(ctx, yard, now) {
  const y = STAGE.height - 52;
  ctx.fillStyle = 'rgba(8, 10, 20, 0.72)';
  ctx.fillRect(0, y, STAGE.width, 52);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.18)';
  ctx.fillRect(0, y, STAGE.width, 1);

  const entries = [
    ['SERVED', String(yard.ledger.serves)],
    ['TAKEN', `$${Math.floor(yard.ledger.revenue)}`],
    ['WALKED OUT', String(yard.ledger.walkouts)],
    ['STALLS', String(yard.slots.filter((s) => s.stall).length)],
  ];
  ctx.textAlign = 'left';
  entries.forEach(([label, value], i) => {
    const x = 28 + i * 170;
    ctx.fillStyle = 'rgba(214, 226, 255, 0.42)';
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.fillText(label, x, y + 21);
    ctx.fillStyle = '#e8eefc';
    ctx.font = '700 18px ui-sans-serif, system-ui';
    ctx.fillText(value, x, y + 42);
  });

  if (yard.toast && now < yard.toastUntil) {
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 209, 102, 0.9)';
    ctx.font = '600 13px ui-sans-serif, system-ui';
    ctx.fillText(yard.toast, STAGE.width - 28, y + 30);
  }
}

/** The card that opens the yard. */
export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(6, 8, 18, 0.55)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 209, 102, 0.9)';
  ctx.font = '600 14px ui-monospace, monospace';
  ctx.fillText('AN ORIGINAL NIGHT-MARKET TYCOON', STAGE.width / 2, 236);

  ctx.fillStyle = '#fff4dc';
  ctx.font = '800 78px ui-serif, Georgia, serif';
  ctx.fillText('Vermilion Yard', STAGE.width / 2, 316);

  ctx.fillStyle = 'rgba(232, 238, 252, 0.72)';
  ctx.font = '500 19px ui-sans-serif, system-ui';
  ctx.fillText('Twelve lots on the old wharf. Build the stalls, feed the crowd, close the night in profit.', STAGE.width / 2, 358);

  // Four little stall signs under the title: the yard's whole menu.
  STALLS.forEach((stall, i) => {
    const x = STAGE.width / 2 - 300 + i * 152;
    const y = 400;
    ctx.fillStyle = hexAlpha(stall.awning, 0.9);
    ctx.beginPath();
    ctx.roundRect(x, y, 132, 54, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(10, 12, 24, 0.8)';
    ctx.font = '600 11px ui-sans-serif, system-ui';
    ctx.fillText(stall.name.split(' ')[1] || stall.name, x + 66, y + 22);
    ctx.fillStyle = 'rgba(255, 250, 235, 0.95)';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(`$${stall.cost}`, x + 66, y + 42);
  });

  const pulse = 0.55 + 0.45 * Math.sin(t * 2.2);
  ctx.fillStyle = `rgba(255, 209, 102, ${pulse})`;
  ctx.font = '700 20px ui-sans-serif, system-ui';
  ctx.fillText('PRESS SPACE TO OPEN THE YARD', STAGE.width / 2, 528);

  ctx.fillStyle = 'rgba(214, 226, 255, 0.4)';
  ctx.font = '500 12px ui-monospace, monospace';
  ctx.fillText('keys 1-4 pick a stall · arrows move the lot · ENTER builds · R hires a runner · N closes the night', STAGE.width / 2, 570);
}

/** The screen that closes the night: what came in, what went out, and how the week is going. */
export function drawProfitScreen(ctx, yard, t) {
  ctx.fillStyle = 'rgba(6, 8, 18, 0.86)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);

  const x = 150;
  const y = 96;
  const w = 980;
  const h = 528;
  ctx.fillStyle = 'rgba(14, 18, 34, 0.96)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const day = yard.history[yard.history.length - 1] || { revenue: 0, upkeep: 0, wages: 0, tips: 0, serves: 0, walkouts: 0, net: 0 };
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
  ctx.font = '600 12px ui-monospace, monospace';
  ctx.fillText(`NIGHT ${yard.day} CLOSED`, x + 36, y + 44);
  ctx.fillStyle = '#fff4dc';
  ctx.font = '800 42px ui-serif, Georgia, serif';
  ctx.fillText(day.net >= 0 ? `Profit $${Math.round(day.net)}` : `Loss $${Math.round(-day.net)}`, x + 36, y + 94);

  const rows = [
    ['Stall takings', Math.round(day.revenue)],
    ['Tips over menu price', Math.round(day.tips)],
    ['Stall upkeep', -Math.round(day.upkeep)],
    ['Runner wages', -Math.round(day.wages)],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 140 + i * 40;
    ctx.fillStyle = 'rgba(214, 226, 255, 0.6)';
    ctx.font = '500 16px ui-sans-serif, system-ui';
    ctx.fillText(label, x + 36, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = value >= 0 ? '#8ef0a8' : '#ff8f5a';
    ctx.font = '700 18px ui-monospace, monospace';
    ctx.fillText(`${value >= 0 ? '+' : ''}$${Math.abs(value)}`, x + 420, ry);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = 'rgba(255, 209, 102, 0.16)';
  ctx.fillRect(x + 36, y + 310, 384, 1);
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 20px ui-sans-serif, system-ui';
  ctx.fillText('Net for the night', x + 36, y + 348);
  ctx.textAlign = 'right';
  ctx.fillText(`${day.net >= 0 ? '+' : '-'}$${Math.abs(Math.round(day.net))}`, x + 420, y + 348);

  // The week so far: one bar per night, scaled to the best night.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(214, 226, 255, 0.5)';
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.fillText('NIGHTLY NET', x + 520, y + 44);
  const best = Math.max(1, ...yard.history.map((d) => Math.abs(d.net)));
  yard.history.slice(-7).forEach((d, i) => {
    const bx = x + 520 + i * 58;
    const barH = (Math.abs(d.net) / best) * 150;
    ctx.fillStyle = d.net >= 0 ? 'rgba(142, 240, 168, 0.75)' : 'rgba(255, 143, 90, 0.75)';
    ctx.beginPath();
    ctx.roundRect(bx, y + 250 - barH, 34, barH, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 226, 255, 0.45)';
    ctx.font = '500 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`N${d.day}`, bx + 17, y + 268);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(214, 226, 255, 0.62)';
  ctx.font = '500 15px ui-sans-serif, system-ui';
  ctx.fillText(`${day.serves} serves · ${day.walkouts} walked out · ${yard.reviews.toFixed(1)} ★ · crowd ${yard.crowd.toFixed(2)}×`, x + 520, y + 320);
  ctx.fillStyle = 'rgba(214, 226, 255, 0.45)';
  ctx.font = '500 13px ui-sans-serif, system-ui';
  ctx.fillText('A packed night raises tomorrow\'s crowd; a night of walkouts lowers it.', x + 520, y + 348);

  const pulse = 0.55 + 0.45 * Math.sin(t * 2.4);
  ctx.fillStyle = `rgba(255, 209, 102, ${pulse})`;
  ctx.font = '700 18px ui-sans-serif, system-ui';
  ctx.fillText('PRESS N TO OPEN THE NEXT NIGHT', x + 36, y + h - 44);
  ctx.fillStyle = 'rgba(214, 226, 255, 0.35)';
  ctx.font = '500 12px ui-sans-serif, system-ui';
  ctx.fillText('Till carried forward · stalls stay · the crowd remembers', x + 36, y + h - 20);
}
