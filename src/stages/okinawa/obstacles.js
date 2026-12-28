import { box, soft, cyl, ball, pane, sign, group, lantern } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import { beam, lump } from './build.js';
import { timber, coral } from './materials.js';
import { surfboard } from './beach.js';
import { awning, iceFlag, shavedIce, pineapple } from './shops.js';
import { netPile } from './harbour.js';
import { islandBus, pineappleTruck, trailerBoat, wheel } from './vehicles.js';

const pole = timber('#e0b070');

function boardStand(g) {
  for (const s of [-1, 1]) for (const t of [-1, 1]) beam(g, [s * 0.68, 0, t * 0.3], [s * 0.68, 0.84, -t * 0.08], 0.045, pole);
  for (const [y, z, a, b] of [[0.34, 0.24, '#12a8c4', '#e8e0d0'], [0.72, 0.16, '#ff4a3c', '#ffd83c']]) {
    const board = surfboard(g, a, b, 2.15);
    board.position.set(0, y, z);
    board.rotation.z = Math.PI / 2;
  }
}

function fruitCrates(g) {
  for (const [x, y] of [[-0.68, 0], [0, 0], [0.68, 0]]) {
    for (const h of [0.1, 0.27, 0.44]) for (const s of [-1, 1]) {
      box(g, 0.64, 0.13, 0.035, timber('#e8b878'), x, y + h, s * 0.27);
      box(g, 0.035, 0.13, 0.54, timber('#d8a468'), x + s * 0.31, y + h, 0);
    }
    box(g, 0.6, 0.03, 0.52, pole, x, 0.4, 0);
    for (const dx of [-0.19, 0, 0.19]) for (const dz of [-0.13, 0.13])
      if (x) lump(g, 0.13, on('plastic', x < 0 ? '#ff7a20' : '#f03c80'), x + dx, 0.52, dz).scale.y = 1.15;
      else pineapple(g, dx, 0.38, dz);
  }
}

function netAndFloats(g) {
  netPile(g, 0, 0, 0, 0.92);
  for (const s of [-1, 1]) {
    lump(g, 0.33, on('plastic', s < 0 ? '#ff5a28' : '#ffc42c'), s * 0.78, 0.33, 0.15);
    cyl(g, 0.34, 0.34, 0.08, on('plastic', '#e8e0d0'), s * 0.78, 0.33, 0.15, 20);
    cyl(g, 0.02, 0.02, 0.9, pole, s * 0.78, 0.6, 0.15, 6);
    box(g, 0.3, 0.2, 0.02, on('fabric', '#f03c28'), s * 0.62, 0.95, 0.15);
  }
}

function posts(g, height) {
  for (const x of [-1.08, 1.08]) {
    cyl(g, 0.07, 0.09, height, pole, x, height / 2, 0, 10);
    for (let y = 0.4; y < height; y += 0.45) cyl(g, 0.095, 0.095, 0.035, timber('#a87040'), x, y, 0, 10);
    soft(g, 0.36, 0.2, 0.36, coral(), x, 0.1, 0, 0.05);
  }
}

function festivalBanner(g) {
  posts(g, 3.3);
  soft(g, 2.1, 1.3, 0.05, on('fabric', '#e8301c'), 0, 2.2, 0, 0.02);
  sign(g, '海びらき', 1.9, 0.85, '#e8e0d0', '#1470c4', 0, 2.3, 0.032, 0.15);
  for (let i = 0; i < 9; i++) box(g, 0.17, 0.17, 0.03, on('fabric', ['#ffc42c', '#12a8c4', '#e8e0d0'][i % 3]), -0.92 + i * 0.23, 1.55, 0).rotation.z = Math.PI / 4;
  beam(g, [-1.35, 3.05, 0], [1.35, 3.05, 0], 0.06, pole);
  for (const x of [-1.08, 1.08]) lantern(g, x, 2.6, 0.24, 0.17);
}

function hangingNet(g) {
  posts(g, 3);
  beam(g, [-1.3, 2.85, 0], [1.3, 2.85, 0], 0.06, pole);
  pane(g, 2.1, 1.25, on('fabric', '#0c6c78'), 0, 2.2, -0.04);
  const cord = on('fabric', '#5ce4d8');
  for (let i = -6; i <= 6; i++) for (const lean of [-1, 1]) {
    const a = i * 0.32, clamp = (v) => Math.max(-1.05, Math.min(1.05, v)), top = clamp(a), low = clamp(a + lean * 1.25);
    if (top !== low) beam(g, [top, 2.82 - Math.abs(top - a), 0], [low, 1.57 + Math.abs(a + lean * 1.25 - low), 0], 0.018, cord, 0.018, 5);
  }
  for (let i = 0; i < 6; i++) ball(g, 0.14, on('plastic', i % 2 ? '#ffc42c' : '#ff5a28'), -0.9 + i * 0.36, 1.58, 0.04);
  for (const x of [-0.6, 0.55]) lump(g, 0.13, on('chrome', x < 0 ? '#ff8a6c' : '#6cc4e8'), x, 2.2 + x * 0.3, 0.06).scale.set(2, 1, 0.4);
}

function iceCart(g) {
  soft(g, 1.9, 0.9, 1.5, on('carPaint', '#18a8d8'), 0, 0.85, 0, 0.06);
  box(g, 1.92, 0.2, 1.52, on('carPaint', '#e8e0d0'), 0, 0.55, 0);
  soft(g, 2.06, 0.08, 1.66, pole, 0, 1.34, 0, 0.03);
  for (const x of [-0.92, 0.92]) for (const z of [-0.68, 0.68]) cyl(g, 0.035, 0.035, 1.6, on('plastic', '#e8e0d0'), x, 2.1, z, 8);
  const cover = group(g, 0, 0, -0.1);
  awning(cover, 2.2, '#ff4c70', 2.95, 0.1);
  sign(g, 'かき氷', 1.6, 0.55, '#e8e0d0', '#e02848', 0, 0.98, 0.765, 0.15);
  soft(g, 0.44, 0.62, 0.42, on('carPaint', '#1c5cb0'), -0.55, 1.68, -0.2, 0.05);
  cyl(g, 0.17, 0.17, 0.26, on('glass', '#d0f4ff'), -0.55, 2.1, -0.2, 18);
  ball(g, 0.12, on('chrome', '#e8ecee'), -0.55, 2.3, -0.2);
  ['#ff3c5c', '#3cc864', '#3c94ff', '#ffc42c'].forEach((syrup, i) => {
    if (i < 3) shavedIce(g, -0.45 + i * 0.45, 1.38, 0.5, syrup);
    cyl(g, 0.07, 0.07, 0.32, on('plastic', syrup), 0.12 + i * 0.2, 1.54, -0.35, 12);
    cyl(g, 0.02, 0.05, 0.14, on('plastic', '#e8e0d0'), 0.12 + i * 0.2, 1.76, -0.35, 10);
  });
  box(g, 1.6, 0.04, 0.06, glow('#ffe8b8', 1.1), 0, 2.66, 0.6);
  for (const s of [-1, 1]) wheel(g, s * 0.98, 0, 0.42);
  const flag = group(g, 0.86, 0.6, 0.72);
  flag.scale.setScalar(0.72);
  flag.rotation.z = rand(-0.04, 0.04);
  iceFlag(flag, 0, 0, 0);
}

export const obstacles = {
  low: [boardStand, fruitCrates, netAndFloats],
  high: [festivalBanner, hangingNet],
  full: [islandBus, pineappleTruck, trailerBoat, iceCart],
  vehicle: [islandBus, pineappleTruck],
};
