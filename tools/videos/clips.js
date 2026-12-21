// KidZone's own animated video clips. Everything here is drawn and composed for KidZone: canvas drawings, the
// Fluent Emoji 3D pictures the app already ships (MIT, public/art3d), captions written for KidZone and simple
// synth music. "Twinkle, Twinkle" uses Jane Taylor's 1806 words and the traditional French tune (both public domain).
// tools/render-videos.mjs plays each clip in headless Chrome and records it to public/videos/<id>.mp4.

export const W = 640;
export const H = 360;

// --- helpers --------------------------------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const bounce = (v) => { v = clamp(v); return 1 - Math.abs(Math.cos(v * Math.PI * 2.5)) * (1 - v); };
const C4 = 60;

function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
function ground(ctx, color, y = 290) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.bezierCurveTo(W * 0.3, y - 14, W * 0.7, y + 14, W, y - 6);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
}
function pic(ctx, img, x, y, size, rot = 0, flip = false) {
  if (!img) return;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}
function text(ctx, s, x, y, size, color = '#1E2340', align = 'center', outline = '#fff') {
  ctx.font = `900 ${size}px "BT Emoji", "Arial Rounded MT Bold", "Nunito", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, size / 6);
    ctx.strokeStyle = outline;
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
/** The caption bar at the bottom, showing whichever caption is current. */
function caption(ctx, clip, t) {
  const c = clip.captions.find(([a, b]) => t >= a && t < b);
  if (!c) return;
  const fade = Math.min(ease((t - c[0]) / 0.3), ease((c[1] - t) / 0.3));
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.font = '900 26px "BT Emoji", "Arial Rounded MT Bold", Arial, sans-serif';
  const w = Math.min(W - 24, ctx.measureText(c[2]).width + 44);
  ctx.fillStyle = 'rgba(20,24,52,0.78)';
  roundRect(ctx, (W - w) / 2, H - 58, w, 46, 23);
  ctx.fill();
  text(ctx, c[2], W / 2, H - 35, 26, '#fff', 'center', null);
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function titleCard(ctx, title, t, from, to, bg = 'rgba(52,70,181,0.92)') {
  const a = Math.min(ease((t - from) / 0.4), ease((to - t) / 0.4));
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = bg;
  roundRect(ctx, 60, 120, W - 120, 110, 30);
  ctx.fill();
  text(ctx, title, W / 2, 162, 38, '#fff', 'center', null);
  text(ctx, 'KidZone', W / 2, 205, 20, '#FFE27A', 'center', null);
  ctx.restore();
}

// --- clip 1: counting mangoes -----------------------------------------------------------------------------------
const NUMS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const mangoLand = (i) => 3.2 + i * 1.9; // second the i-th mango lands
const counting = {
  id: 'count-mangoes',
  title: 'Counting Mangoes',
  blurb: 'Ten mangoes drop from the tree into the basket. Count along from one to ten.',
  kind: 'Counting',
  duration: 25,
  pics: { tree: '1f333', mango: '1f96d', basket: '1f9fa', sun: '2600-fe0f', bird: '1f426' },
  captions: [
    [0.3, 2.6, 'The mango tree is full of mangoes!'],
    ...NUMS.map((n, i) => [mangoLand(i) - 0.2, mangoLand(i) + 1.6, i === 0 ? 'One mango!' : `${n} mangoes!`]),
    [22.4, 25, 'Ten mangoes. Well counted!'],
  ],
  notes() {
    const out = [];
    const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
    NUMS.forEach((_, i) => out.push({ t: mangoLand(i), n: C4 + 12 + scale[i], d: 0.35, type: 'triangle', v: 0.32 }));
    // a soft walking bass under everything
    for (let b = 0; b < 24; b += 1) out.push({ t: b + 0.05, n: [C4 - 12, C4 - 5, C4 - 3, C4 - 5][b % 4], d: 0.5, type: 'sine', v: 0.18 });
    [0, 4, 7, 12].forEach((s, k) => out.push({ t: 22.6 + k * 0.18, n: C4 + 12 + s, d: 0.6, type: 'triangle', v: 0.3 }));
    return out;
  },
  draw(ctx, t, img) {
    sky(ctx, '#9FD8F5', '#E3F4FC');
    pic(ctx, img.sun, 560, 60, 70, t * 0.2);
    pic(ctx, img.bird, ((t * 40) % (W + 100)) - 50, 70 + Math.sin(t * 3) * 8, 34, 0, true);
    ground(ctx, '#8CCB6A');
    pic(ctx, img.tree, 150, 170, 290);
    // mangoes still on the tree
    const spots = [[95, 110], [140, 85], [190, 105], [120, 145], [175, 140], [215, 150], [85, 160], [150, 120], [205, 80], [110, 95]];
    spots.forEach(([x, y], i) => { if (t < mangoLand(i) - 1.2) pic(ctx, img.mango, x, y + Math.sin(t * 2 + i) * 2, 30, Math.sin(t + i) * 0.1); });
    // basket
    const bx = 420, by = 262;
    let count = 0;
    spots.forEach(([x, y], i) => {
      const s = mangoLand(i) - 1.2, e = mangoLand(i);
      if (t < s) return;
      if (t >= e) { count++; return; }
      const k = (t - s) / (e - s);
      const tx = bx - 34 + (i % 5) * 17, ty = by - 26 - Math.floor(i / 5) * 12;
      const px = x + (tx - x) * k;
      const py = y + (ty - y) * k - Math.sin(k * Math.PI) * 90;
      pic(ctx, img.mango, px, py, 34, k * 6);
    });
    for (let i = 0; i < count; i++) pic(ctx, img.mango, bx - 34 + (i % 5) * 17, by - 26 - Math.floor(i / 5) * 12, 30, (i % 3 - 1) * 0.3);
    pic(ctx, img.basket, bx, by, 130);
    // the big number
    if (count > 0) {
      const since = t - mangoLand(count - 1);
      const sc = 1 + 0.35 * (1 - ease(since / 0.4));
      ctx.save();
      ctx.translate(560, 170);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#FFB020';
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, String(count), 0, 3, 62, '#fff', 'center', '#C0622B');
      ctx.restore();
    }
    caption(ctx, this, t);
  },
};

// --- clip 2: Twinkle, Twinkle (public-domain words and tune) ----------------------------------------------------
const TW_LINES = [
  ['Twin', 'kle, ', 'twin', 'kle, ', 'lit', 'tle ', 'star,'],
  ['How ', 'I ', 'won', 'der ', 'what ', 'you ', 'are!'],
  ['Up ', 'a', 'bove ', 'the ', 'world ', 'so ', 'high,'],
  ['Like ', 'a ', 'dia', 'mond ', 'in ', 'the ', 'sky.'],
  ['Twin', 'kle, ', 'twin', 'kle, ', 'lit', 'tle ', 'star,'],
  ['How ', 'I ', 'won', 'der ', 'what ', 'you ', 'are!'],
];
const TW_TUNE = [
  [0, 0, 7, 7, 9, 9, 7],
  [5, 5, 4, 4, 2, 2, 0],
  [7, 7, 5, 5, 4, 4, 2],
  [7, 7, 5, 5, 4, 4, 2],
  [0, 0, 7, 7, 9, 9, 7],
  [5, 5, 4, 4, 2, 2, 0],
];
const TW_START = 2.4, BEAT = 0.5, LINE = 4; // each line: six quarter notes and a half note
const twNote = (l, s) => TW_START + l * LINE + s * BEAT;
const twinkle = {
  id: 'twinkle',
  title: 'Twinkle, Twinkle, Little Star',
  blurb: 'Sing along with the stars. The words light up with the tune.',
  kind: 'Rhyme',
  duration: 28,
  pics: { moon: '1f319', star: '2b50', glow: '1f31f', cloud: '2601-fe0f' },
  captions: [],
  lyrics: TW_LINES.map((l) => l.join('').replace(/\s+$/, '')),
  notes() {
    const out = [];
    TW_TUNE.forEach((line, l) => line.forEach((n, s) => out.push({ t: twNote(l, s), n: C4 + 12 + n, d: s === 6 ? 0.9 : 0.42, type: 'triangle', v: 0.34 })));
    // chords on each beat pair
    const roots = [[0, 9, 5, 0], [5, 0, 7, 0], [0, 5, 0, 7], [0, 5, 0, 7], [0, 9, 5, 0], [5, 0, 7, 0]];
    roots.forEach((r, l) => r.forEach((root, k) => out.push({ t: TW_START + l * LINE + k * 1, n: C4 - 12 + root, d: 0.9, type: 'sine', v: 0.16 })));
    [0, 0.25, 0.5, 0.75].forEach((dt, k) => out.push({ t: 0.6 + dt * 2, n: C4 + 24 + [0, 4, 7, 12][k], d: 0.5, type: 'sine', v: 0.18 }));
    return out;
  },
  draw(ctx, t, img) {
    sky(ctx, '#141C48', '#3A4C8C');
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % W, y = (i * 53) % 230;
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    pic(ctx, img.moon, 80, 70, 80, -0.2);
    pic(ctx, img.cloud, ((t * 18) % (W + 200)) - 100, 210, 90);
    ground(ctx, '#2E4A3A', 318);
    // the little star pulses on every note
    let pulse = 0;
    TW_TUNE.forEach((line, l) => line.forEach((_, s) => { const d = t - twNote(l, s); if (d >= 0 && d < 0.4) pulse = Math.max(pulse, 1 - d / 0.4); }));
    const sx = W / 2 + Math.sin(t * 0.7) * 120, sy = 95 + Math.cos(t * 0.9) * 18;
    pic(ctx, img.glow, sx, sy, 90 + pulse * 40, Math.sin(t) * 0.2);
    // karaoke lyrics
    const l = Math.floor((t - TW_START) / LINE);
    if (t < TW_START - 0.2) titleCard(ctx, 'Twinkle, Twinkle', t, 0, TW_START - 0.2, 'rgba(255,176,32,0.95)');
    if (l >= 0 && l < TW_LINES.length) {
      const parts = TW_LINES[l];
      ctx.font = '900 30px "BT Emoji", "Arial Rounded MT Bold", Arial, sans-serif';
      const total = ctx.measureText(parts.join('')).width;
      let x = (W - total) / 2;
      ctx.fillStyle = 'rgba(10,14,40,0.7)';
      roundRect(ctx, x - 22, H - 62, total + 44, 50, 25);
      ctx.fill();
      parts.forEach((p, s) => {
        const on = t >= twNote(l, s);
        ctx.font = '900 30px "BT Emoji", "Arial Rounded MT Bold", Arial, sans-serif';
        const w = ctx.measureText(p).width;
        text(ctx, p, x, H - 37, 30, on ? '#FFE27A' : '#fff', 'left', null);
        x += w;
      });
    }
    if (t > TW_START + LINE * 6 + 0.3) titleCard(ctx, 'Sing it again!', t, TW_START + LINE * 6 + 0.3, 40, 'rgba(255,176,32,0.95)');
  },
};

// --- clip 3: colours with a parrot ------------------------------------------------------------------------------
const COLOURS = [
  ['Red', '#E5484D', 'apple', 'A red apple!'],
  ['Yellow', '#F5B400', 'banana', 'A yellow banana!'],
  ['Green', '#3FA34D', 'leaf', 'A green leaf!'],
  ['Blue', '#2F7FD8', 'fish', 'A blue fish!'],
  ['Orange', '#F27B1F', 'orange', 'An orange orange!'],
  ['Purple', '#7D4CC2', 'grapes', 'Purple grapes!'],
];
const COL_START = 2.5, COL_LEN = 3.5;
const colours = {
  id: 'colours',
  title: 'Colours with the Parrot',
  blurb: 'A friendly parrot finds six colours: red, yellow, green, blue, orange and purple.',
  kind: 'Colours',
  duration: COL_START + COLOURS.length * COL_LEN + 2.5,
  pics: { parrot: '1f99c', apple: '1f34e', banana: '1f34c', leaf: '1f343', fish: '1f41f', orange: '1f34a', grapes: '1f347', rainbow: '1f308' },
  captions: [
    [0.3, COL_START - 0.1, 'Let’s find colours!'],
    ...COLOURS.map(([, , , say], i) => [COL_START + i * COL_LEN + 0.4, COL_START + (i + 1) * COL_LEN - 0.1, say]),
    [COL_START + COLOURS.length * COL_LEN + 0.1, COL_START + COLOURS.length * COL_LEN + 2.5, 'Colours everywhere!'],
  ],
  notes() {
    const out = [];
    const tunes = [[0, 4, 7], [2, 5, 9], [4, 7, 11], [5, 9, 12], [7, 11, 14], [9, 12, 16]];
    COLOURS.forEach((_, i) => tunes[i].forEach((n, k) => out.push({ t: COL_START + i * COL_LEN + 0.3 + k * 0.15, n: C4 + 12 + n, d: 0.3, type: 'triangle', v: 0.3 })));
    for (let b = 0; b < this.duration - 1; b += 0.5) out.push({ t: b, n: [C4 - 12, C4 - 5][Math.floor(b * 2) % 2], d: 0.25, type: 'sine', v: 0.14 });
    [0, 4, 7, 12, 16].forEach((s, k) => out.push({ t: COL_START + COLOURS.length * COL_LEN + 0.2 + k * 0.14, n: C4 + 12 + s, d: 0.5, type: 'triangle', v: 0.28 }));
    return out;
  },
  draw(ctx, t, img) {
    const i = Math.floor((t - COL_START) / COL_LEN);
    const c = COLOURS[i];
    sky(ctx, '#FFF7E6', '#FFE9C2');
    if (c) {
      const k = ease((t - COL_START - i * COL_LEN) / 0.5);
      ctx.fillStyle = c[1];
      ctx.beginPath();
      ctx.arc(400, 160, 20 + k * 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(400, 160, k * 88, 0, Math.PI * 2);
      ctx.fill();
      const b = bounce((t - COL_START - i * COL_LEN) / 0.9);
      pic(ctx, img[c[2]], 400, 160 - (1 - b) * 120, 150, Math.sin(t * 2) * 0.08);
      text(ctx, c[0], 400, 50, 46, c[1]);
    } else if (t >= COL_START) {
      pic(ctx, img.rainbow, 400, 150, 220 * ease((t - COL_START - COLOURS.length * COL_LEN) / 0.6));
    }
    // the parrot bobs and turns towards the colour
    const hop = Math.abs(Math.sin(t * 4)) * 10;
    pic(ctx, img.parrot, 130, 200 - hop, 150, Math.sin(t * 2) * 0.06, true);
    ctx.fillStyle = '#8E5A2B';
    ctx.fillRect(40, 268, 180, 14);
    caption(ctx, this, t);
  },
};

// --- clip 4: the thirsty crow (an old public-domain fable, told in new words) ------------------------------------
const crow = {
  id: 'thirsty-crow',
  title: 'The Thirsty Crow',
  blurb: 'A short cartoon of the old fable: a clever crow drops pebbles into a pot until the water comes up.',
  kind: 'Story',
  duration: 30,
  pics: { crow: '1f426-200d-2b1b', sun: '2600-fe0f', rock: '1faa8', tree: '1f333', drop: '1f4a7' },
  captions: [
    [0.3, 4.6, 'It was a hot, hot day.'],
    [4.6, 8.6, 'Crow was very thirsty.'],
    [8.6, 12.6, 'She found a pot with a little water.'],
    [12.6, 15.8, 'But her beak could not reach it!'],
    [15.8, 20.8, 'Crow had an idea. Plop, plop, plop!'],
    [20.8, 25.4, 'Up, up came the water.'],
    [25.4, 30, 'Crow drank and drank. Clever crow!'],
  ],
  notes() {
    const out = [];
    const mel = [0, 2, 4, 7, 4, 2, 0, -3];
    for (let b = 0; b < 15; b++) out.push({ t: b * 1, n: C4 + mel[b % 8], d: 0.6, type: 'sine', v: 0.16 });
    for (let p = 0; p < 7; p++) out.push({ t: 16.4 + p * 0.65 + 0.45, n: C4 + 12 + p * 2, d: 0.18, type: 'square', v: 0.12 }); // plops
    [0, 4, 7, 12, 7, 12, 16].forEach((s, k) => out.push({ t: 25.6 + k * 0.3, n: C4 + 12 + s, d: 0.4, type: 'triangle', v: 0.28 }));
    return out;
  },
  draw(ctx, t, img) {
    sky(ctx, '#FFD27A', '#FFF1CF');
    pic(ctx, img.sun, 560, 64, 100 + Math.sin(t * 3) * 6, t * 0.3);
    ground(ctx, '#D9B57E');
    pic(ctx, img.tree, 70, 200, 200);
    // pot (drawn), with a window to show the water level
    const px = 400, py = 215;
    const pebbles = clamp(Math.floor((t - 16.4) / 0.65) + 1, 0, 7);
    const level = t < 16.4 ? 0.18 : clamp(0.18 + pebbles * 0.1 + (t > 20.8 ? (t - 20.8) * 0.03 : 0), 0, 0.9);
    ctx.save();
    ctx.fillStyle = '#C0622B';
    ctx.beginPath();
    ctx.moveTo(px - 36, py - 80);
    ctx.lineTo(px + 36, py - 80);
    ctx.lineTo(px + 36, py - 62);
    ctx.bezierCurveTo(px + 90, py - 40, px + 96, py + 40, px + 50, py + 66);
    ctx.lineTo(px - 50, py + 66);
    ctx.bezierCurveTo(px - 96, py + 40, px - 90, py - 40, px - 36, py - 62);
    ctx.closePath();
    ctx.fill();
    // window
    ctx.fillStyle = '#7A3A16';
    roundRect(ctx, px - 22, py - 60, 44, 120, 14);
    ctx.fill();
    const wh = 116 * level;
    ctx.fillStyle = '#4AA3D8';
    roundRect(ctx, px - 20, py + 58 - wh, 40, wh, 12);
    ctx.fill();
    for (let p = 0; p < pebbles; p++) { ctx.fillStyle = '#8A8A8A'; ctx.beginPath(); ctx.arc(px - 10 + (p % 3) * 10, py + 50 - Math.floor(p / 3) * 9, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#A24F1F';
    ctx.fillRect(px - 42, py - 86, 84, 12);
    ctx.restore();
    // pebbles waiting on the ground
    for (let p = pebbles; p < 7; p++) pic(ctx, img.rock, 520 + (p % 4) * 26, 300 - Math.floor(p / 4) * 16, 30);
    // the crow
    let cx, cy, rot = 0, size = 110;
    if (t < 8.6) { const k = ease(t / 8); cx = -60 + k * 300; cy = 90 + Math.sin(t * 5) * 10; }
    else if (t < 12.6) { const k = ease((t - 8.6) / 2.4); cx = 240 + k * 110; cy = 90 + k * 30; }
    else if (t < 16) { cx = 352; cy = 122; rot = 0.4 + Math.sin(t * 6) * 0.15; }
    else if (t < 21) {
      // fly to the pebbles and back with one in the beak
      const cyc = (t - 16.4) / 0.65, k = cyc - Math.floor(cyc);
      cx = 470 + Math.sin(k * Math.PI) * 70; cy = 110 - Math.sin(k * Math.PI) * 40;
      if (t > 16.4 && pebbles < 7) pic(ctx, img.rock, cx - 30, cy + 22, 18);
    } else { cx = 362; cy = 120 + (1 - level) * 10; rot = t > 25.4 ? 0.5 + Math.sin(t * 8) * 0.2 : 0.2; }
    pic(ctx, img.crow, cx, cy, size, rot, true);
    if (t > 25.4) for (let d = 0; d < 3; d++) { const k = ((t - 25.4) * 1.2 + d / 3) % 1; pic(ctx, img.drop, px + 30 + d * 20, 120 - k * 50, 24); }
    if (t < 1.2) titleCard(ctx, 'The Thirsty Crow', t + 0.4, 0, 1.6);
    caption(ctx, this, t);
  },
};

// --- clip 5: shapes ---------------------------------------------------------------------------------------------
const SHAPES = [
  ['Circle', '#E5484D', 'A circle is round, like the moon.'],
  ['Square', '#2F7FD8', 'A square has four equal sides.'],
  ['Triangle', '#3FA34D', 'A triangle has three sides.'],
  ['Rectangle', '#F27B1F', 'A rectangle is long, like a door.'],
  ['Star', '#F5B400', 'A star has five points.'],
];
const SH_START = 2, SH_LEN = 4;
function shapePath(ctx, name, cx, cy, r) {
  ctx.beginPath();
  if (name === 'Circle') ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5);
  else if (name === 'Square') ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
  else if (name === 'Rectangle') ctx.rect(cx - r * 0.65, cy - r, r * 1.3, r * 2);
  else if (name === 'Triangle') { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy + r * 0.75); ctx.lineTo(cx - r, cy + r * 0.75); ctx.closePath(); }
  else for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
}
const SIDES = { Circle: 0, Square: 4, Triangle: 3, Rectangle: 4, Star: 10 };
const shapes = {
  id: 'shapes',
  title: 'Shape Parade',
  blurb: 'Watch five shapes draw themselves: circle, square, triangle, rectangle and star.',
  kind: 'Shapes',
  duration: SH_START + SHAPES.length * SH_LEN + 3,
  pics: { moon: '1f319', butterfly: '1f98b' },
  captions: [
    [0.3, SH_START - 0.1, 'Here come the shapes!'],
    ...SHAPES.map(([, , say], i) => [SH_START + i * SH_LEN + 0.3, SH_START + (i + 1) * SH_LEN - 0.1, say]),
    [SH_START + SHAPES.length * SH_LEN + 0.1, SH_START + SHAPES.length * SH_LEN + 3, 'Can you find shapes at home?'],
  ],
  notes() {
    const out = [];
    SHAPES.forEach((s, i) => {
      const n = SIDES[s[0]] || 6;
      for (let k = 0; k < Math.min(n, 6); k++) out.push({ t: SH_START + i * SH_LEN + 0.2 + k * (1.4 / Math.min(n, 6)), n: C4 + 12 + [0, 2, 4, 7, 9, 12][k], d: 0.22, type: 'triangle', v: 0.26 });
      out.push({ t: SH_START + i * SH_LEN + 1.8, n: C4 + 24, d: 0.5, type: 'sine', v: 0.2 });
    });
    for (let b = 0; b < this.duration - 1; b += 1) out.push({ t: b, n: [C4 - 12, C4 - 8, C4 - 5, C4 - 8][b % 4], d: 0.8, type: 'sine', v: 0.14 });
    return out;
  },
  draw(ctx, t, img) {
    sky(ctx, '#EEF8F1', '#D4EEDD');
    // little parade of the shapes already met, along the bottom
    const i = Math.floor((t - SH_START) / SH_LEN);
    for (let j = 0; j < Math.min(i, SHAPES.length); j++) {
      ctx.save();
      shapePath(ctx, SHAPES[j][0], 60 + j * 52, 70 + Math.sin(t * 3 + j) * 4, 20);
      ctx.fillStyle = SHAPES[j][1];
      ctx.fill();
      ctx.restore();
    }
    pic(ctx, img.butterfly, 560 + Math.sin(t * 1.3) * 40, 70 + Math.cos(t * 2.1) * 20, 50, Math.sin(t * 6) * 0.2);
    const s = SHAPES[i];
    if (s) {
      const k = (t - SH_START - i * SH_LEN) / 1.6;
      ctx.save();
      shapePath(ctx, s[0], W / 2, 165, 95);
      ctx.lineWidth = 12;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = s[1];
      ctx.setLineDash([1400 * clamp(k), 1400]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (k > 1) { ctx.globalAlpha = ease((k - 1) / 0.4) * 0.85; ctx.fillStyle = s[1]; ctx.fill(); }
      ctx.restore();
      if (k > 1.05) text(ctx, s[0], W / 2, 168, 44, '#fff', 'center', s[1]);
    } else if (t > SH_START) {
      SHAPES.forEach(([n, col], j) => { ctx.save(); shapePath(ctx, n, 120 + j * 100, 165 + Math.sin(t * 4 + j) * 14, 38); ctx.fillStyle = col; ctx.fill(); ctx.restore(); });
    }
    caption(ctx, this, t);
  },
};

export const CLIPS = [counting, twinkle, colours, crow, shapes];
