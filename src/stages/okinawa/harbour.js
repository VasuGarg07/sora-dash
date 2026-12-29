import * as THREE from 'three';
import { add, box, soft, cyl, ball, ring, group, wire, sign, lathe, lampGlow, pane } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, rand } from '../../art/random.js';
import { beam, lump } from './build.js';
import { hull } from './beach.js';
import { timber, lime, coral } from './materials.js';
import { CHUNK } from '../../config.js';

const EDGE = 10.4, SEA = -0.75;
const white = on('plastic', '#e8e0d0');
const flagColors = ['#e8281c', '#1470c4', '#ffc01c', '#18a060', '#ff6aa0'];

export function quay(p) {
  box(p, EDGE - 6.9, 2.2, CHUNK, on('concrete', '#f0e6d2'), (EDGE + 6.9) / 2, -0.96, 0);
  for (let z = -10; z < 12; z += 4) {
    soft(p, 0.42, 0.24, 3.4, on('concrete', '#fff4dc'), EDGE - 0.24, 0.24, z, 0.05);
    for (const dz of [-1.2, 0, 1.2]) box(p, 0.43, 0.25, 0.3, on('plastic', '#ffbe1c'), EDGE - 0.24, 0.24, z + dz);
    ring(p, 0.36, 0.13, on('rubber', '#202024'), EDGE + 0.12, -0.4, z).rotation.y = Math.PI / 2;
  }
  for (const z of [-8, 0, 8]) {
    lathe(p, [[0.17, 0], [0.12, 0.1], [0.12, 0.3], [0.22, 0.36], [0.2, 0.46], [0, 0.5]], on('metalPlate', '#e8a020'), EDGE - 0.8, 0.14, z);
  }
}

export function fishingBoat(p, x, z) {
  const boat = group(p, x, SEA + 0.62, z), trim = pick(['#1470c4', '#e8402c', '#12a090']);
  boat.rotation.set(0.02, pick([0, Math.PI]) + rand(-0.05, 0.05), rand(-0.04, 0.04));
  hull(boat, 8, 2.7, 1.2, on('carPaint', '#fffaf4'), timber('#d8b080'));
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const at = (k) => { const t = k / 12, w = 1.35 * (0.78 + 0.5 * t - 1.27 * t ** 4); return [s * (w * 0.985 + 0.02), 0.41 * t ** 2.4 - 0.16, -4 + t * 8]; };
    beam(boat, at(i), at(i + 1), 0.075, on('carPaint', trim), 0.075, 6);
  }
  soft(boat, 1.7, 1.5, 2, white, 0, 0.5, -0.9, 0.06);
  for (const s of [-1, 1]) pane(boat, 1.4, 0.55, on('glass', '#40788c'), s * 0.86, 0.85, -0.9).rotation.y = s * Math.PI / 2;
  pane(boat, 1.4, 0.55, on('room'), 0, 0.85, 0.11);
  soft(boat, 2, 0.12, 2.5, on('carPaint', trim), 0, 1.31, -0.8, 0.04);
  cyl(boat, 0.05, 0.07, 3.4, white, 0, 2.6, -0.9, 10);
  beam(boat, [0, 1.8, -0.9], [0, 2.7, -3.6], 0.04, white);
  for (const y of [0, 1]) for (const s of [-1, 1]) ball(boat, 0.13, glow('#fff0c8', 1.1), s * 0.55, 1.6 + y * 0.9, 0.2 - y * 1.1);
  const lines = [[[0, 4.2, -0.9], [0, 0.6, 3.6]], [[0, 4.2, -0.9], [0, 0.4, -3.8]]];
  for (const [a, b] of lines) {
    wire(boat, a, b, 0.1, white, 0.012);
    for (let i = 1; i < 9; i++) {
      const t = i / 9, at = a.map((v, k) => v + (b[k] - v) * t);
      const flag = box(boat, 0.02, 0.42, 0.34, on('okinawaCloth', flagColors[i % 5]), at[0], at[1] - 0.28 - 0.2 * t * (1 - t), at[2]);
      flag.rotation.y = rand(-0.4, 0.4);
    }
  }
  for (const s of [-1, 1]) for (const dz of [-2.6, 1.2]) ball(boat, 0.2, on('plastic', '#ff7a1c'), s * 1.3, -0.25, dz).scale.y = 1.4;
  netPile(boat, 0, 0.02, 1.9, 0.6);
  wire(p, [x - 1.1, 0.3, z + 3], [EDGE - 0.8, 0.45, z + 4], 0.12, '#d8c49c', 0.03);
}

export function netPile(p, x, y, z, size) {
  const pile = group(p, x, y, z), color = pick(['#1c8c8c', '#2c6cb0', '#e08a30']);
  pile.scale.setScalar(size);
  for (let i = 0; i < 26; i++) {
    const r = rand(0.35, 0.85), loop = add(pile, new THREE.TorusGeometry(r, rand(0.03, 0.06), 5, 20), on('fabric', color), rand(-0.2, 0.2), 0.1 + (0.9 - r) * rand(0.2, 1), rand(-0.2, 0.2));
    loop.rotation.set(Math.PI / 2 + rand(-0.3, 0.3), rand(-0.3, 0.3), 0);
  }
  for (let i = 0; i < 9; i++) lump(pile, 0.13, on('plastic', i % 3 ? '#ff8a20' : '#fff4d8'), rand(-0.7, 0.7), rand(0.25, 0.6), rand(-0.7, 0.7));
}

export function fishCrates(p, x, y, z) {
  for (let i = 0; i < 3; i++) for (let k = 0; k <= pick([0, 1, 2]); k++) {
    const at = group(p, x + rand(-0.05, 0.05), y + k * 0.34, z - i * 0.85), shell = on('plastic', pick(['#18a4c0', '#ffc42c', '#f4f4ee']));
    box(at, 0.95, 0.04, 0.66, shell, 0, 0.03, 0);
    for (const s of [-1, 1]) {
      box(at, 0.95, 0.3, 0.04, shell, 0, 0.17, s * 0.33);
      box(at, 0.04, 0.3, 0.66, shell, s * 0.47, 0.17, 0);
    }
    box(at, 0.86, 0.04, 0.58, on('plastic', '#e4f8ff'), 0, 0.2, 0);
    for (let f = 0; f < 5; f++) lump(at, 0.09, on('chrome', pick(['#58a8d8', '#ff7a5c', '#b8d4e0'])), -0.32 + f * 0.16, 0.25, rand(-0.05, 0.05)).scale.set(0.7, 0.5, 2.4);
  }
}

export function dryingNets(p, x, z) {
  const rope = on('fabric', '#2ca0a0');
  for (const s of [-1, 1]) cyl(p, 0.06, 0.07, 2.5, timber('#c08a54'), x, 1.35, z + s * 2, 8);
  beam(p, [x, 2.5, z - 2], [x, 2.5, z + 2], 0.05, timber('#d8a468'));
  for (let i = 0; i <= 13; i++) beam(p, [x, 2.5, z - 1.95 + i * 0.3], [x - 0.35, 0.5 + Math.sin(i) * 0.12, z - 1.95 + i * 0.3], 0.012, rope, 0.012, 4);
  for (let k = 1; k < 7; k++) beam(p, [x - k * 0.05, 2.5 - k * 0.3, z - 1.95], [x - k * 0.05, 2.5 - k * 0.3, z + 1.95], 0.012, rope, 0.012, 4);
  for (let i = 0; i < 7; i++) lump(p, 0.12, on('plastic', pick(['#ff8a20', '#ffd02c', '#ff5038'])), x - 0.05, 2.4, z - 1.8 + i * 0.6);
}

export function lighthouse(p, x, z) {
  for (let i = 0; i < 16; i++) {
    const r = rand(1.2, 2.1), rock = add(p, new THREE.DodecahedronGeometry(r), coral(), x + rand(-3.4, 3.4), SEA - 0.2, z + rand(-3.4, 3.4));
    rock.rotation.set(rand(0, 3), rand(0, 3), 0);
  }
  cyl(p, 2.3, 2.5, 1.4, on('concrete', '#f0e6d2'), x, 0.6, z, 24);
  for (let i = 0; i < 5; i++) cyl(p, 1.32 - i * 0.12, 1.44 - i * 0.12, 1.6, i % 2 ? on('okinawaLimewash', '#f03c28') : lime, x, 2.1 + i * 1.6, z, 24);
  cyl(p, 1.25, 1.1, 0.22, white, x, 9.4, z, 24);
  cyl(p, 0.6, 0.6, 1.1, glow('#fff0b0', 1.3), x, 10, z, 16);
  for (let i = 0; i < 8; i++) cyl(p, 0.03, 0.03, 1.1, white, x + Math.cos(i * 0.785) * 0.66, 10, z + Math.sin(i * 0.785) * 0.66, 6);
  cyl(p, 0.1, 0.85, 0.6, on('okinawaLimewash', '#f03c28'), x, 10.85, z, 20);
  lampGlow(p, 7, 7, x, 10, z + 1, 0.7);
}

export function catchSign(p, x, z) {
  for (const s of [-1, 1]) cyl(p, 0.05, 0.05, 2.6, timber('#b07c48'), x, 1.4, z + s * 0.9, 8);
  const board = group(p, x, 2.2, z);
  board.rotation.y = -Math.PI / 2 + 0.5;
  soft(board, 2.2, 0.85, 0.1, on('plastic', '#1470c4'), 0, 0, 0, 0.03);
  sign(board, pick(['漁港', '市場', '釣具']), 2, 0.72, '#1470c4', '#e8e0d0', 0, 0, 0.06, 0.25);
}
