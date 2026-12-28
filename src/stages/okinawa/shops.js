import { box, soft, cyl, ball, pane, group, sign, lantern, lathe } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, chance } from '../../art/random.js';
import { timber } from './materials.js';
import { beam } from './build.js';

const shops = [
  ['かき氷', '#1490c8', '#ffffff'], ['サーフ', '#ff5a3c', '#ece0c4'], ['島そば', '#c8281c', '#fff0c8'], ['マンゴー', '#ff9a10', '#e8e0d0'],
  ['釣具', '#1c5c94', '#ffffff'], ['食堂', '#1c8c74', '#ece0c4'], ['貝がら', '#ff6a94', '#ffffff'],
];
const white = on('plastic', '#e8e0d0');

export function awning(p, width, color, y = 2.75, z = 0.75) {
  const strips = Math.floor(width / 0.42), size = width / strips;
  for (let i = 0; i < strips; i++) {
    const x = -width / 2 + size * (i + 0.5), cloth = on('fabric', i % 2 ? '#e8e0d0' : color);
    box(p, size, 0.03, 1.6, cloth, x, y, z).rotation.x = 0.34;
    cyl(p, size / 2, size / 2, 0.02, cloth, x, y - 0.29, z + 0.75, 14).rotation.x = Math.PI / 2;
  }
}

export function iceFlag(p, x, y, z) {
  cyl(p, 0.025, 0.025, 2.6, white, x, y + 1.3, z, 8);
  box(p, 0.8, 1.15, 0.02, on('fabric', '#e8e0d0'), x + 0.42, y + 1.95, z);
  sign(p, '氷', 0.7, 0.8, '#e8e0d0', '#e02828', x + 0.42, y + 2.08, z + 0.016, 0.35);
  for (let i = 0; i < 4; i++) ball(p, 0.11, on('matte', i % 2 ? '#1c88d0' : '#58bce8'), x + 0.12 + i * 0.2, y + 1.52, z).scale.z = 0.25;
}

export function shavedIce(p, x, y, z, syrup) {
  lathe(p, [[0.05, 0], [0.09, 0.02], [0.03, 0.05], [0.15, 0.2], [0.14, 0.2], [0, 0.08]], on('glass', '#c0f0f8'), x, y, z);
  ball(p, 0.15, on('matte', '#f4fcff'), x, y + 0.24, z).scale.y = 1.15;
  ball(p, 0.125, on('plastic', syrup), x, y + 0.31, z);
}

export function shopFront(p, width) {
  const [name, color, ink] = pick(shops), panes = Math.max(3, Math.round(width / 1.7)), w = (width - 0.4) / panes, door = Math.floor(panes / 2);
  for (let i = 0; i < panes; i++) {
    const x = -width / 2 + 0.2 + w * (i + 0.5), h = i === door ? 2.4 : 1.7;
    pane(p, w - 0.08, h, on('shop'), x, 2.5 - h / 2, 0.06);
    for (const s of [-1, 1]) box(p, 0.09, 2.45, 0.14, white, x + s * w / 2, 1.28, 0.07);
    if (i === door) for (const j of [-1, 0, 1]) soft(p, w / 3 - 0.05, 0.6, 0.02, on('fabric', color), x + j * w / 3, 2.1, 0.18, 0.008);
    else box(p, w - 0.08, 0.7, 0.12, on('plastic', color), x, 0.42, 0.06);
  }
  awning(p, width - 0.2, color);
  soft(p, width - 0.6, 0.85, 0.2, on('plastic', color), 0, 3.3, 0.95, 0.05);
  sign(p, name, Math.min(width - 1.2, 3.6), 0.72, color, ink, 0, 3.3, 1.06, 0.65);
  for (const s of [-1, 1]) lantern(p, s * (width / 2 - 0.35), 2.05, 1.5, 0.19);
  if (chance(0.5)) iceFlag(p, -width / 2 + 0.3, 0.1, 1.95);
  bench(p, width / 4, 1.35);
}

function bench(p, x, z) {
  for (const s of [-1, 1]) box(p, 0.08, 0.42, 0.4, timber('#a87040'), x + s * 0.6, 0.22, z);
  soft(p, 1.5, 0.07, 0.45, on('plastic', pick(['#ff5a3c', '#18a4b8', '#ffc42c'])), x, 0.46, z, 0.03);
}

export function fruitStall(p, x, y, z, turn) {
  const stall = group(p, x, y, z), color = pick(['#ff9a10', '#26b884', '#ff5c98']);
  stall.rotation.y = turn;
  soft(stall, 2.4, 0.75, 1, timber('#d8a468'), 0, 0.4, 0, 0.03);
  for (const s of [-1, 1]) for (const t of [-1, 1]) box(stall, 0.07, 2.5, 0.07, white, s * 1.15, 1.25, t * 0.45);
  awning(stall, 2.7, color, 2.55, 0.1);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) for (let row = 0; row < 2; row++) {
    const px = -0.92 + i * 0.75 + (k - 1) * 0.21, pz = 0.28 - row * 0.34;
    if (i === 1) pineapple(stall, px, 0.78 + row * 0.12, pz);
    else ball(stall, 0.12, on('plastic', i ? pick(['#ff5a2c', '#ff9020']) : pick(['#e02c74', '#f04c8c'])), px, 0.9 + row * 0.12, pz).scale.y = 1.2;
  }
  box(stall, 0.9, 0.05, 0.12, glow('#ffe2a8', 1.1), 0, 2.36, 0.4);
}

export function pineapple(p, x, y, z, size = 1) {
  const fruit = group(p, x, y, z);
  fruit.scale.setScalar(size);
  ball(fruit, 0.12, on('matte', '#e8a020'), 0, 0.15, 0).scale.y = 1.35;
  for (let ring = 0; ring < 3; ring++) cyl(fruit, 0.12, 0.12, 0.012, on('matte', '#a8661c'), 0, 0.08 + ring * 0.07, 0, 10);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.03 + i * 0.012;
    beam(fruit, [0, 0.28, 0], [Math.cos(a) * r, 0.56 - i * 0.016, Math.sin(a) * r], 0.03, on('matte', i % 2 ? '#3c8c34' : '#5cae44'), 0.004, 4);
  }
}
