// render.js — everything the eye sees of the yard: the river sky, the strung lanterns,
// the wharf planks, the stalls and the crowd. Drawn with the canvas 2D API and flat colours,
// at a fixed 1280x720 stage that the page scales to fit.

export const STAGE = { width: 1280, height: 720 };

/** The lot grid's geometry: four across and three deep, on the wharf's upper deck. */
export function createLayout() {
  const lotW = 196;
  const lotH = 132;
  const gapX = 24;
  const gapY = 20;
  const gridW = 4 * lotW + 3 * gapX;
  const originX = (STAGE.width - gridW) / 2;
  const originY = 258;
  return {
    lotW,
    lotH,
    originX,
    originY,
    gapX,
    gapY,
    rect(index) {
      const col = index % 4;
      const row = Math.floor(index / 4);
      return {
        x: originX + col * (lotW + gapX),
        y: originY + row * (lotH + gapY),
        w: lotW,
        h: lotH,
      };
    },
    slotCentre(index) {
      const r = this.rect(index);
      return { x: r.x + r.w / 2, y: r.y + r.h - 18 };
    },
  };
}

export function drawSky(ctx, t, day) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  sky.addColorStop(0, '#0b1230');
  sky.addColorStop(0.45, '#1b2450');
  sky.addColorStop(0.72, '#3a2a55');
  sky.addColorStop(1, '#120f22');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);

  // Stars thin out as the night deepens; the same seed keeps the sky still between frames.
  const stars = 90;
  for (let i = 0; i < stars; i += 1) {
    const x = ((i * 733) % STAGE.width) + 4;
    const y = ((i * 271) % 240) + 10;
    const twinkle = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + i));
    ctx.fillStyle = `rgba(232, 240, 255, ${twinkle * (1 - (day % 7) * 0.04)})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // A low moon over the river, and its broken reflection on the water.
  ctx.fillStyle = 'rgba(247, 240, 214, 0.92)';
  ctx.beginPath();
  ctx.arc(1092, 126, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 240, 214, 0.10)';
  ctx.beginPath();
  ctx.arc(1092, 126, 58, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 9; i += 1) {
    const y = 196 + i * 9;
    const w = 70 - i * 4 + Math.sin(t * 1.3 + i) * 6;
    ctx.fillStyle = `rgba(247, 240, 214, ${0.13 - i * 0.012})`;
    ctx.fillRect(1092 - w / 2, y, w, 3);
  }
}

export function drawLanternLine(ctx, t) {
  // Two strings of paper lanterns across the top of the wharf, swaying a little.
  const strings = [
    { y: 84, from: 60, to: 760, count: 9, colour: '#ff6b5a' },
    { y: 118, from: 420, to: 1220, count: 11, colour: '#ffd166' },
  ];
  for (const string of strings) {
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(string.from, string.y);
    for (let i = 1; i <= string.count; i += 1) {
      const x = string.from + ((string.to - string.from) * i) / string.count;
      const sag = Math.sin((Math.PI * i) / string.count) * 14;
      ctx.lineTo(x, string.y + sag);
    }
    ctx.stroke();
    for (let i = 1; i <= string.count; i += 1) {
      const x = string.from + ((string.to - string.from) * i) / string.count;
      const sag = Math.sin((Math.PI * i) / string.count) * 14;
      drawLantern(ctx, x, string.y + sag + 12 + Math.sin(t + i) * 1.5, string.colour);
    }
  }
}

export function drawLantern(ctx, x, y, colour) {
  ctx.fillStyle = 'rgba(255, 214, 150, 0.08)';
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 245, 220, 0.55)';
  ctx.fillRect(x - 2, y - 13, 4, 3);
  ctx.fillRect(x - 2, y + 10, 4, 3);
}

export function drawWharf(ctx) {
  const deckY = 236;
  ctx.fillStyle = '#1b1626';
  ctx.fillRect(0, deckY, STAGE.width, STAGE.height - deckY);
  for (let y = deckY; y < STAGE.height; y += 26) {
    ctx.fillStyle = y % 52 === deckY % 52 ? '#241c31' : '#201828';
    ctx.fillRect(0, y, STAGE.width, 13);
    ctx.fillStyle = 'rgba(255, 220, 180, 0.035)';
    ctx.fillRect(0, y + 13, STAGE.width, 2);
  }
  // The river edge, and the water it hides.
  ctx.fillStyle = '#0d1830';
  ctx.fillRect(0, deckY - 14, STAGE.width, 14);
  ctx.fillStyle = 'rgba(140, 180, 255, 0.10)';
  ctx.fillRect(0, deckY - 12, STAGE.width, 3);
}

/** An empty lot: a chalked outline, its price, and the stall it would hold. */
export function drawEmptySlot(ctx, rect, index, selected, highlight) {
  ctx.save();
  ctx.setLineDash([8, 7]);
  ctx.lineWidth = selected ? 3 : 2;
  ctx.strokeStyle = selected ? '#ffd166' : highlight ? 'rgba(255, 209, 102, 0.55)' : 'rgba(200, 210, 240, 0.22)';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = 'rgba(12, 16, 30, 0.55)';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();

  ctx.fillStyle = 'rgba(214, 226, 255, 0.35)';
  ctx.font = '600 15px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`LOT ${index + 1}`, rect.x + rect.w / 2, rect.y + 30);
  ctx.font = '700 26px ui-sans-serif, system-ui';
  ctx.fillStyle = 'rgba(255, 209, 102, 0.55)';
  ctx.fillText('+', rect.x + rect.w / 2, rect.y + rect.h / 2 + 8);
  ctx.font = '500 13px ui-sans-serif, system-ui';
  ctx.fillStyle = 'rgba(214, 226, 255, 0.45)';
  ctx.fillText('empty stall', rect.x + rect.w / 2, rect.y + rect.h - 22);
}

/** A raised stall: awning, posts, counter, lantern, sign and the crowd it is serving. */
export function drawStall(ctx, rect, stall, t, selected) {
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  ctx.save();
  // Pool of warm light under the awning.
  const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 10, x + w / 2, y + h * 0.55, w * 0.72);
  glow.addColorStop(0, hexAlpha(stall.glow, 0.30));
  glow.addColorStop(1, hexAlpha(stall.glow, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(x - 20, y - 10, w + 40, h + 40);

  // Counter body.
  ctx.fillStyle = '#2a2138';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 58, w - 24, h - 70, 8);
  ctx.fill();
  ctx.fillStyle = stall.pot;
  ctx.fillRect(x + 20, y + 64, w - 40, 22);

  // Posts.
  ctx.fillStyle = '#3a2f4a';
  ctx.fillRect(x + 16, y + 30, 8, h - 40);
  ctx.fillRect(x + w - 24, y + 30, 8, h - 40);

  // Awning: striped, scalloped along its lower edge.
  const stripes = 7;
  const step = (w - 24) / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stall.awning : stall.trim;
    ctx.fillRect(x + 12 + i * step, y + 18, step, 26);
    ctx.beginPath();
    ctx.arc(x + 12 + i * step + step / 2, y + 44, step / 2, 0, Math.PI);
    ctx.fill();
  }

  // Sign board with the stall's name.
  ctx.fillStyle = 'rgba(10, 12, 24, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x + 16, y + 52, w - 32, 22, 5);
  ctx.fill();
  ctx.fillStyle = stall.trim;
  ctx.font = '600 11px ui-sans-serif, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(stall.name.toUpperCase(), x + w / 2, y + 67);

  // Counter goods: three little bowls, and the steam over them.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = hexAlpha(stall.trim, 0.8);
    ctx.beginPath();
    ctx.arc(x + 40 + i * 26, y + 100, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 240, 220, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const bx = x + 40 + i * 26;
    ctx.beginPath();
    for (let s = 0; s < 3; s += 1) {
      const yy = y + 92 - s * 8;
      ctx.moveTo(bx, yy);
      ctx.quadraticCurveTo(bx + 6 * Math.sin(t * 2 + i + s), yy - 4, bx, yy - 8);
    }
    ctx.stroke();
  }

  // Lantern hanging from the awning's corner.
  drawLantern(ctx, x + w - 26, y + 56, stall.glow);

  if (selected) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 12);
    ctx.stroke();
  }
  ctx.restore();
}

/** One customer: a hooded figure, with the mood it is in above its head. */
export function drawCustomer(ctx, person, layout, t) {
  const { x, y } = person;
  const bob = Math.sin(t * 4 + person.bob) * 2;
  ctx.save();
  ctx.translate(x, y + bob);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = person.colour;
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.quadraticCurveTo(-12, -16, 0, -18);
  ctx.quadraticCurveTo(12, -16, 10, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f4d7bd';
  ctx.beginPath();
  ctx.arc(0, -14, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(30, 20, 30, 0.85)';
  ctx.beginPath();
  ctx.arc(0, -17, 6, Math.PI, Math.PI * 2);
  ctx.fill();

  // Mood bubble.
  const moods = { happy: '#8ef0a8', content: '#ffd166', impatient: '#ff8f5a', leaving: '#d86a6a' };
  ctx.fillStyle = moods[person.mood] || moods.content;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(11, -30, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (person.state === 'queueing') {
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 16, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

/** A coin that floats up out of the till when a customer pays. */
export function drawCoin(ctx, coin) {
  const life = 1 - coin.age / coin.ttl;
  if (life <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, life);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(coin.x, coin.y - coin.age * 34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a10';
  ctx.font = '700 10px ui-sans-serif, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('$', coin.x, coin.y - coin.age * 34 + 3.5);
  ctx.restore();
}

export function hexAlpha(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
