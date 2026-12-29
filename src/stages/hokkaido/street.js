import { box, soft, cyl, lathe, group, wire, sign, lantern } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { darkIron, timber, planks } from './materials.js';
import { snowCap, snowball } from './snow.js';
import { twinkle, bloom } from './moving.js';
import { pick } from '../../art/random.js';

const flame = glow('#ffc061', 1.35);

export function gasLamp(g, x, z, base = 0.3) {
  lathe(g, [[0.26, 0], [0.26, 0.16], [0.17, 0.26], [0.13, 0.7], [0.16, 0.76], [0.07, 0.86], [0.055, 3.3], [0.12, 3.36], [0.05, 3.44]], darkIron, x, base, z);
  const head = group(g, x, base + 3.45, z);
  cyl(head, 0.25, 0.15, 0.56, flame, 0, 0.3, 0, 6);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6;
    cyl(head, 0.018, 0.018, 0.6, darkIron, Math.sin(a) * 0.21, 0.3, Math.cos(a) * 0.21, 5).rotation.set(Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17);
  }
  cyl(head, 0.09, 0.34, 0.24, darkIron, 0, 0.7, 0, 6);
  snowCap(head, 0.74, 0.3, 0.74, 0, 0.68, 0);
  soft(g, 0.8, 0.05, 0.05, darkIron, x, base + 3.1, z, 0.02);
  bloom(g, 3.4, 3.4, x, base + 3.75, z + 0.3, '#ffa844', 0.75);
  bloom(g, 6.4, 7.4, x - Math.sign(x) * 1.3, 0.026, z, '#ff9a3c', 0.5, true);
}

export function timberLamp(g, side, z) {
  const x = side * 4.6;
  box(g, 0.18, 4, 0.18, timber(), x, 2.1, z);
  box(g, 1.2, 0.14, 0.14, timber(), x - side * 0.4, 3.9, z);
  cyl(g, 0.05, 0.05, 0.8, timber(), x - side * 0.28, 3.6, z, 8).rotation.z = side * 0.8;
  snowCap(g, 1.4, 0.24, 0.36, x - side * 0.4, 3.95, z);
  lantern(g, x - side * 0.8, 3.3, z, 0.24);
  bloom(g, 3, 3, x - side * 0.8, 3.3, z + 0.3, '#ff9a40', 0.7);
  bloom(g, 6, 7, x - side * 1.3, 0.026, z, '#ff9a3c', 0.5, true);
}

export function arrowPole(g, side, z) {
  const x = side * 4.5;
  cyl(g, 0.06, 0.07, 4.6, on('metal', '#c4ccd6'), x, 2.3, z, 12);
  cyl(g, 0.05, 0.05, 1.3, on('metal', '#c4ccd6'), x - side * 0.6, 4.5, z, 10).rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) soft(g, 0.24, 0.26, 0.06, on('plastic', i % 2 ? '#f0f0f0' : '#d01c24'), x - side * 1.15, 4.35 - i * 0.26, z, 0.01);
  const tip = cyl(g, 0.27, 0, 0.34, on('plastic', '#d01c24'), x - side * 1.15, 3.25, z, 3);
  tip.scale.z = 0.2;
  snowCap(g, 1.5, 0.18, 0.28, x - side * 0.6, 4.55, z);
}

export function bulbs(g, from, to, sag) {
  wire(g, from, to, sag, '#1c2026', 0.015);
  for (let i = 1; i < 12; i++) {
    const t = i / 12, at = from.map((v, k) => v + (to[k] - v) * t);
    soft(g, 0.12, 0.16, 0.12, twinkle(pick(['#ffb648', '#ffd48a'])), at[0], at[1] - 4 * sag * t * (1 - t) - 0.1, at[2], 0.05);
  }
}

export function snowman(g, x, y, z, size = 1, color = '#d02430') {
  const m = group(g, x, y, z);
  m.scale.setScalar(size);
  snowball(m, 0.42, 0, 0.36, 0);
  snowball(m, 0.29, 0, 0.94, 0);
  const cloth = on('fabric', color);
  cyl(m, 0.25, 0.27, 0.13, cloth, 0, 0.74, 0, 20);
  soft(m, 0.13, 0.42, 0.06, cloth, 0.14, 0.55, 0.4, 0.02).rotation.x = -0.2;
  for (const s of [-1, 1]) {
    soft(m, 0.055, 0.075, 0.04, '#14141a', s * 0.1, 1.01, 0.27, 0.02);
    cyl(m, 0.018, 0.012, 0.5, timber('#5a3a28'), s * 0.55, 0.62, 0, 6).rotation.z = -s * 1;
  }
  cyl(m, 0, 0.045, 0.28, on('plastic', '#ff7a1c'), 0, 0.93, 0.4, 10).rotation.x = Math.PI / 2;
  cyl(m, 0.15, 0.22, 0.26, on('plastic', color), 0.04, 1.28, -0.02, 20).rotation.z = -0.15;
}

export function crates(g, x, z) {
  for (const [dx, dy, dz] of [[0, 0, 0], [0.1, 0, 0.8], [0.05, 0.6, 0.35]]) {
    soft(g, 0.7, 0.58, 0.7, planks('#a87444'), x + dx, 0.5 + dy, z + dz, 0.03);
    if (dy) snowCap(g, 0.8, 0.24, 0.8, x + dx, 0.78 + dy, z + dz);
  }
}

export function hangingBoard(p, text, x, y, z, w, h, background = '#3a2218', ink = '#ffe6b4') {
  soft(p, w + 0.16, h + 0.16, 0.12, timber('#4a2c20'), x, y, z, 0.03);
  sign(p, text, w, h, background, ink, x, y, z + 0.07, 0.75);
  snowCap(p, w + 0.3, 0.2, 0.34, x, y + h / 2 + 0.07, z);
}

