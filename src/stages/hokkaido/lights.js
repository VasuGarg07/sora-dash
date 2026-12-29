import * as THREE from 'three';
import { add, box, soft, cyl, group, wire, lantern, sign, pane, lathe } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, rand } from '../../art/random.js';
import { timber, planks, packedSnow } from './materials.js';
import { snowCap, snowball, icicles } from './snow.js';
import { bloom, twinkle, smoke } from './moving.js';

export function candle(g, x, y, z, size = 1) {
  snowCap(g, 0.56 * size, 0.2 * size, 0.5 * size, x, y - 0.02, z, packedSnow);
  add(g, new THREE.SphereGeometry(0.13 * size, 8, 6), twinkle(pick(['#ff8a28', '#ffa03c']), 1.5), x, y + 0.24 * size, z);
  bloom(g, 1.5 * size, 1.3 * size, x, y + 0.26 * size, z + 0.2, '#ff8a30', 0.55);
  bloom(g, 1.8 * size, 1.8 * size, x, y + 0.1, z, '#ff8a30', 0.35, true);
}

export function candleRow(g, side, x, y, step = 1.5) {
  for (let z = -11.2; z < 12; z += step) candle(g, side * x, y, z + rand(-0.15, 0.15), rand(0.85, 1.1));
}

function pole(g, side, z) {
  const x = side * 4.85;
  cyl(g, 0.08, 0.11, 6.4, timber('#6a4430'), x, 3.2, z, 10);
  box(g, 0.9, 0.1, 0.1, timber('#6a4430'), x - side * 0.2, 6.1, z);
  snowCap(g, 0.5, 0.26, 0.5, x, 6.36, z);
}

export function overhead(g, z, kind) {
  for (const side of [-1, 1]) pole(g, side, z);
  const count = kind === 'festival' ? 9 : 16, sag = kind === 'festival' ? 0.32 : 0.42;
  for (const shift of kind === 'festival' ? [0] : [-1.5, 1.5]) {
    const from = [-4.85, 6.15, z], to = [4.85, 6.15, z + shift];
    wire(g, from, to, sag, '#1a2028', 0.018);
    for (let i = 1; i < count; i++) {
      const t = i / count, x = -4.85 + 9.7 * t, y = 6.15 - 4 * sag * t * (1 - t), at = z + shift * t;
      if (kind === 'festival') {
        lantern(g, x, y - 0.36, at, 0.2);
        snowCap(g, 0.26, 0.09, 0.26, x, y - 0.09, at);
        bloom(g, 1.3, 1.3, x, y - 0.36, at + 0.2, '#ff7038', 0.3);
      } else {
        add(g, new THREE.IcosahedronGeometry(0.075, 1), twinkle(pick(['#ffb648', '#ffd48a']), 1.8), x, y - 0.1, at);
        bloom(g, 0.8, 0.8, x, y - 0.1, at + 0.1, '#ffa040', 0.38);
      }
    }
  }
}

export function foodStall(g, side, z) {
  const stall = group(g, side * 6.35, 0.15, z), [word, color] = pick([['おでん', '#b01c24'], ['甘酒', '#1c4a84'], ['焼いも', '#a84c14'], ['ラーメン', '#b01c24']]);
  stall.rotation.y = -side * Math.PI / 2;
  soft(stall, 2.5, 0.95, 1.1, planks('#a86c40'), 0, 0.6, 0, 0.03);
  soft(stall, 2.65, 0.08, 1.3, planks('#d8a468'), 0, 1.1, 0.05, 0.02);
  for (const x of [-1.2, 1.2]) for (const dz of [-0.5, 0.6]) box(stall, 0.09, 1.6, 0.09, timber(), x, 1.9, dz);
  pane(stall, 2.3, 1.1, on('shop'), 0, 1.75, -0.45);
  box(stall, 3, 0.1, 1.9, on('metalPlate', color), 0, 2.78, 0.1).rotation.x = 0.12;
  snowCap(stall, 3.1, 0.42, 2, 0, 2.82, 0.1).rotation.x = 0.12;
  icicles(stall, 2.8, 2.66, 1.02);
  soft(stall, 2.4, 0.52, 0.03, on('fabric', color), 0, 2.36, 0.78, 0.01);
  sign(stall, word, 1.9, 0.44, color, '#fff0d0', 0, 2.36, 0.81, 0.8);
  for (const x of [-0.6, 0.35]) lathe(stall, [[0.2, 0], [0.26, 0.05], [0.26, 0.3], [0.22, 0.3], [0.2, 0.24], [0, 0.24]], on('metal', '#b8bcc4'), x, 1.14, 0.2);
  for (const x of [-1.35, 1.35]) {
    lantern(stall, x, 2.1, 0.9, 0.19);
    bloom(stall, 1.7, 1.7, x, 2.1, 1.2, '#ff8a3c', 0.4);
  }
  bloom(stall, 4.6, 4.4, 0, 0.22, 1.6, '#ffa040', 0.6, true);
  smoke(stall, -0.6, 1.5, 0.2, 0.55);
  smoke(stall, 0.35, 1.5, 0.2, 0.45);
}

export function snowLantern(g, x, z) {
  for (const [y, r, n] of [[0.3, 0.42, 6], [0.62, 0.32, 5], [0.92, 0.2, 3]])
    for (let i = 0; i < n; i++) snowball(g, 0.18, x + Math.cos(i / n * 6.28) * r, y, z + Math.sin(i / n * 6.28) * r, packedSnow);
  cyl(g, 0.2, 0.24, 0.6, glow('#ff9a30', 1.5), x, 0.5, z, 10);
  bloom(g, 2.6, 2.4, x, 0.6, z + 0.5, '#ff9a38', 0.5);
}
