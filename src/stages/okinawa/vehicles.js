import * as THREE from 'three';
import { box, soft, cyl, ball, group, lathe, sideProfile, sign, lampGlow } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pineapple } from './shops.js';
import { surfboard, hull } from './beach.js';
import { beam } from './build.js';
import { timber } from './materials.js';

const chrome = on('chrome', '#e8ecee'), dark = on('plastic', '#1c2024'), glass = on('glass', '#54889c'), cream = on('carPaint', '#e0d4b8');

export function wheel(g, x, z, r = 0.34) {
  lathe(g, [[r * 0.6, -0.11], [r * 0.92, -0.11], [r, -0.07], [r, 0.07], [r * 0.92, 0.11], [r * 0.6, 0.11]], on('rubber', '#18181b'), x, r, z).rotation.z = Math.PI / 2;
  cyl(g, r * 0.62, r * 0.62, 0.18, cream, x, r, z, 24).rotation.z = Math.PI / 2;
  cyl(g, r * 0.34, r * 0.34, 0.24, chrome, x, r, z, 18).rotation.z = Math.PI / 2;
}

function body(points, arches, floor, r) {
  const shape = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)));
  for (const z of arches) {
    shape.lineTo(z - r, floor);
    shape.absarc(z, floor, r, Math.PI, 0, true);
  }
  shape.closePath();
  return shape;
}

function roundLight(g, x, y, z, r = 0.15) {
  for (const [size, finish, dz] of [[r * 1.25, chrome, 0], [r, glow('#fff0c8', 1.1), 0.02]]) cyl(g, size, size, 0.06, finish, x, y, z + dz, 24).rotation.x = Math.PI / 2;
  lampGlow(g, 0.95, 0.75, x, y, z + 0.12, 0.6);
  lampGlow(g, 1.6, 4.6, x, 0.026, z + 2.5, 0.38, true);
}

function plate(g, y, z, text) {
  soft(g, 0.5, 0.22, 0.02, '#fff8e8', 0, y, z, 0.01);
  sign(g, text, 0.44, 0.17, '#fff8e8', '#1c5c94', 0, y, z + 0.018, 0.1);
}

export function islandBus(g) {
  const paint = on('carPaint', '#0ea4b0');
  sideProfile(g, body([[1.82, 0.36], [1.9, 0.6], [1.88, 1.18], [-1.84, 1.18], [-1.86, 0.5], [-1.8, 0.32]], [-1.15, 1.15], 0.32, 0.43), 1.92, paint, 0.09);
  sideProfile(g, body([[1.87, 1.16], [1.72, 1.86], [1.56, 2.1], [-1.66, 2.1], [-1.82, 1.9], [-1.86, 1.16]], [], 1.16, 0), 1.86, cream, 0.1);
  soft(g, 1.96, 0.05, 3.76, chrome, 0, 1.18, 0.01, 0.02);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) soft(g, 0.03, 0.46, 0.72, glass, s * 0.935, 1.6, 1.12 - i * 0.84, 0.012);
    const wind = soft(g, 0.78, 0.52, 0.05, glass, s * 0.43, 1.57, 1.86, 0.02);
    wind.rotation.x = -0.21;
    roundLight(g, s * 0.64, 0.82, 1.93);
    for (const z of [-1.15, 1.15]) wheel(g, s * 0.86, z, 0.36);
    soft(g, 0.14, 0.2, 0.06, chrome, s * 1.06, 1.5, 1.62, 0.02);
    ball(g, 0.055, glow('#ff9a28', 1.6), s * 0.78, 1.08, 1.94);
  }
  for (const s of [-1, 1]) box(g, 0.08, 0.62, 0.02, cream, s * 0.2, 0.88, 1.955).rotation.z = -s * 0.55;
  cyl(g, 0.17, 0.17, 0.05, chrome, 0, 0.94, 1.96, 24).rotation.x = Math.PI / 2;
  soft(g, 1.98, 0.17, 0.16, cream, 0, 0.42, 1.95, 0.05);
  plate(g, 0.6, 1.99, '07-30');
  for (const z of [-0.9, 0.9]) box(g, 1.5, 0.06, 0.06, chrome, 0, 2.27, z);
  [['#ff5a3c', '#e8e0d0'], ['#ffc42c', '#1470c4']].forEach(([a, b], i) => {
    const board = surfboard(g, a, b, 2.9);
    board.position.set(-0.36 + i * 0.72, 2.37, 0.1);
    board.rotation.x = Math.PI / 2;
  });
}

export function pineappleTruck(g) {
  const paint = on('carPaint', '#ffc21c');
  sideProfile(g, body([[1.8, 0.4], [1.86, 0.62], [1.82, 1.2], [1.56, 1.96], [1.4, 2.06], [0.68, 2.06], [0.62, 0.4]], [], 0.4, 0), 1.8, paint, 0.08);
  box(g, 1.6, 0.18, 3.4, dark, 0, 0.5, -0.1);
  box(g, 1.62, 0.66, 0.04, glass, 0, 1.58, 1.77).rotation.x = -0.32;
  for (const s of [-1, 1]) {
    soft(g, 0.03, 0.56, 0.6, glass, s * 0.905, 1.58, 1.06, 0.012);
    roundLight(g, s * 0.62, 0.92, 1.88);
    for (const z of [-1.15, 1.15]) wheel(g, s * 0.8, z, 0.36);
    soft(g, 0.15, 0.3, 0.06, dark, s * 1.04, 1.62, 1.72, 0.02);
    box(g, 0.06, 0.42, 2.4, cream, s * 0.92, 0.98, -0.7);
  }
  box(g, 1.9, 0.08, 2.44, cream, 0, 0.76, -0.7);
  for (const z of [-1.9, 0.5]) box(g, 1.9, 0.42, 0.06, cream, 0, 0.98, z);
  for (let layer = 0; layer < 3; layer++)
    for (let i = 0; i < 5 - layer; i++) for (let k = 0; k < 6 - layer; k++) pineapple(g, (i - (4 - layer) / 2) * 0.36, 0.84 + layer * 0.38, -0.7 + (k - (5 - layer) / 2) * 0.37, 1.45);
  soft(g, 1.86, 0.2, 0.16, cream, 0, 0.5, 1.87, 0.05);
  soft(g, 0.8, 0.18, 0.03, dark, 0, 0.92, 1.9, 0.01);
  plate(g, 0.68, 1.92, '54-87');
  sign(g, '島の市', 1.2, 0.3, '#fff4dc', '#d83c1c', 0, 2.24, 1.1, 0.15);
  soft(g, 1.3, 0.36, 0.06, cream, 0, 2.24, 1.06, 0.02);
}

export function trailerBoat(g) {
  const frame = on('metal', '#dce0e4'), boat = group(g, 0, 1.42, 0);
  hull(boat, 3.9, 2, 0.95, on('carPaint', '#ff4c34'), timber('#e0b47c'));
  soft(boat, 1.35, 0.42, 0.7, cream, 0, 0.16, -0.1, 0.05);
  box(boat, 1.3, 0.5, 0.04, glass, 0, 0.56, 0.2).rotation.x = -0.4;
  soft(boat, 0.42, 0.72, 0.42, dark, 0, 0.36, -1.95, 0.08);
  box(boat, 0.12, 1.2, 0.16, dark, 0, -0.4, -2.02);
  cyl(boat, 0.025, 0.025, 1.6, cream, 0.5, 0.9, -0.6, 8);
  box(boat, 0.02, 0.36, 0.5, on('fabric', '#ffc42c'), 0.5, 1.5, -0.86);
  for (const s of [-1, 1]) {
    beam(g, [s * 0.75, 0.46, -1.7], [s * 0.04, 0.46, 1.8], 0.05, frame);
    beam(g, [s * 0.75, 0.46, -1.2], [s * 0.82, 1, -1.2], 0.045, frame);
    wheel(g, s * 0.92, -0.5, 0.34);
    soft(g, 0.3, 0.06, 0.9, cream, s * 0.92, 0.76, -0.5, 0.02);
    ball(boat, 0.17, on('plastic', '#e8e0d0'), s * 0.98, -0.1, 0.5).scale.y = 1.5;
  }
  box(g, 1.8, 0.07, 0.07, frame, 0, 0.42, -0.5);
  cyl(g, 0.04, 0.04, 0.46, frame, 0, 0.23, 1.8, 8);
}
