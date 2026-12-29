import { box, soft, cyl, ball, group, sign } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { leafCards } from '../../flora/leaves.js';
import { standing } from './plants.js';
import { timber } from './road.js';
import { sheaf } from './props.js';
import { farmTruck, tractor } from './vehicles.js';

const straw = (color = '#ffdc8c', strength = 1.6) => ({ surface: 'shirakawaThatch', color, strength });
const bamboo = on('plastic', '#8cb84c'), node = on('plastic', '#5c8430'), rope = on('matte', '#2c2420'), hemp = on('matte', '#b8483a');

function strawBales(g) {
  for (const [x, y] of [[-0.52, 0.22], [0.52, 0.22], [0, 0.65]]) {
    const bale = group(g, x, y, 0);
    bale.rotation.y = rand(-0.07, 0.07);
    soft(bale, 1, 0.42, 0.72, straw(pick(['#ffdc8c', '#ffe6a4'])), 0, 0, 0, 0.09);
    for (const s of [-1, 1]) soft(bale, 0.045, 0.45, 0.75, hemp, s * 0.25, 0, 0, 0.02);
  }
  const wisps = Array.from({ length: 26 }, () => standing(rand(-1, 1), rand(0, 0.2), 0.38, rand(0.07, 0.13), pick(['#ffe08c', '#e8b858'])));
  leafCards(g, 'grass', wisps);
}

function vegetableCrates(g) {
  const leaves = [];
  ['#e8301c', '#8ccc4c', '#f29a1c'].forEach((color, i) => {
    const x = -0.7 + i * 0.7;
    for (const s of [-1, 1]) for (const y of [0.13, 0.31, 0.49]) {
      box(g, 0.66, 0.14, 0.035, timber('#e0b47c', 1.6), x, y, s * 0.3);
      box(g, 0.035, 0.14, 0.6, timber('#c89a64', 1.6), x + s * 0.31, y, 0);
    }
    for (const s of [-1, 1]) for (const t of [-1, 1]) box(g, 0.06, 0.58, 0.05, timber('#a87848'), x + s * 0.28, 0.29, t * 0.325);
    box(g, 0.6, 0.4, 0.56, '#4a3018', x, 0.24, 0);
    for (let k = 0; k < 9; k++) ball(g, 0.13, on('plastic', color), x + (k % 3 - 1) * 0.19, 0.56 + (k === 4 ? 0.1 : rand(0, 0.04)), (Math.floor(k / 3) - 1) * 0.18);
    for (let k = 0; k < 4; k++) leaves.push(standing(x + rand(-0.2, 0.2), 0.58, rand(-0.18, 0.2), 0.15, '#6cb440'));
  });
  leafCards(g, 'shirakawaFern', leaves);
}

function stalk(g, length, r, x, y, z, turn = 0) {
  const pole = group(g, x, y, z);
  pole.rotation.z = turn;
  cyl(pole, r * 0.92, r, length, bamboo, 0, 0, 0, 12);
  for (let at = -length / 2 + 0.2; at < length / 2; at += 0.42) cyl(pole, r * 1.12, r * 1.12, 0.03, node, 0, at, 0, 12);
}

function bambooFence(g) {
  for (const x of [-0.95, 0, 0.95]) {
    stalk(g, 0.92, 0.06, x, 0.46, 0);
    ball(g, 0.075, rope, x, 0.62, 0.05);
  }
  for (const s of [-1, 1]) for (const x of [-0.48, 0.48]) stalk(g, 1.12, 0.035, x, 0.46, s * 0.05, s * 0.95);
  for (const y of [0.22, 0.7]) stalk(g, 2.15, 0.05, 0, y, 0.06, Math.PI / 2);
}

function posts(g, finish) {
  for (const x of [-1.08, 1.08]) for (const s of [-1, 1]) cyl(g, 0.055, 0.065, 3.1, finish, x, 1.5, s * 0.2, 10).rotation.x = -s * 0.13;
}

function riceRack(g) {
  posts(g, timber('#a87c50'));
  for (const y of [2.98, 2.25]) {
    cyl(g, 0.055, 0.055, 2.6, timber('#a87c50'), 0, y, 0, 10).rotation.z = Math.PI / 2;
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) sheaf(g, -0.93 + i * 0.31, y + 0.08, s * 0.1, 1.12);
  }
}

function radishRack(g) {
  posts(g, bamboo);
  stalk(g, 2.6, 0.06, 0, 2.98, 0, Math.PI / 2);
  stalk(g, 2.3, 0.045, 0, 2.2, 0, Math.PI / 2);
  const tops = [];
  for (const y of [2.88, 2.14]) for (let i = 0; i < 9; i++) {
    const x = -0.92 + i * 0.23;
    cyl(g, 0.085, 0.03, 0.5, on('plastic', '#fbfaf0'), x, y - 0.38, 0.05, 12);
    ball(g, 0.085, on('plastic', '#e4f0c8'), x, y - 0.13, 0.05);
    tops.push(standing(x, y - 0.16, 0.07, 0.13, pick(['#5cac38', '#78c44c'])));
  }
  leafCards(g, 'shirakawaFern', tops);
  sign(g, '大根', 0.62, 0.36, '#e8cc98', '#3a2414', 0, 2.98, 0.12, 0.2);
}

function washingLine(g) {
  posts(g, bamboo);
  stalk(g, 2.7, 0.055, 0, 2.95, 0, Math.PI / 2);
  for (const [x, w, color, trim] of [[-0.66, 0.66, '#2348a0', '#ffffff'], [0.02, 0.6, '#f2a81c', '#fff4d4'], [0.68, 0.64, '#1f8a78', '#fff4d4']]) {
    soft(g, w, 1.46, 0.05, on('fabric', color), x, 2.21, 0, 0.02);
    for (const y of [1.62, 2.72]) box(g, w, 0.1, 0.06, on('fabric', trim), x, y, 0);
    cyl(g, 0.17, 0.17, 0.07, on('fabric', trim), x, 2.18, 0, 26).rotation.x = Math.PI / 2;
    cyl(g, 0.1, 0.1, 0.08, on('fabric', color), x, 2.18, 0, 22).rotation.x = Math.PI / 2;
  }
}

function hayCart(g) {
  const wood = timber('#b88050');
  box(g, 1.7, 0.12, 2.9, wood, 0, 0.82, -0.1);
  for (const s of [-1, 1]) {
    box(g, 0.09, 0.5, 2.9, wood, s * 0.84, 1.08, -0.1);
    for (let i = 0; i < 5; i++) box(g, 0.11, 0.6, 0.09, timber('#8a5a38'), s * 0.86, 1.06, -1.4 + i * 0.65);
    cyl(g, 0.05, 0.05, 1.5, wood, s * 0.5, 0.72, 1.6, 10).rotation.x = Math.PI / 2 + 0.12;
    const hub = group(g, s * 0.98, 0.62, -0.1);
    hub.rotation.y = Math.PI / 2;
    for (let i = 0; i < 14; i++) {
      const spoke = group(hub);
      spoke.rotation.z = i / 14 * Math.PI * 2;
      box(spoke, 0.13, 0.3, 0.13, timber('#8a5a38'), 0.56, 0, 0);
      if (i % 2) box(spoke, 0.54, 0.06, 0.06, wood, 0.28, 0, 0);
    }
    cyl(hub, 0.12, 0.12, 0.2, '#3a2c24', 0, 0, 0, 14).rotation.x = Math.PI / 2;
  }
  for (const [w, h, d, y] of [[1.85, 0.7, 2.9, 1.4], [1.7, 0.7, 2.5, 1.85], [1.25, 0.6, 1.9, 2.3]]) soft(g, w, h, d, straw(), 0, y, -0.1, 0.3);
  for (const z of [-0.8, 0.6]) box(g, 1.9, 0.05, 0.05, hemp, 0, 1.75, z + 0.74);
  leafCards(g, 'grass', Array.from({ length: 130 }, () => {
    const y = rand(1.1, 2.4);
    return standing(rand(-0.95, 0.95) * (1.15 - (y - 1.1) * 0.35), y, 1.34 - (y - 1.1) * 0.36, rand(0.12, 0.22), pick(['#ffe49c', '#f0c060', '#ffd070']));
  }));
}

function logPile(g) {
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row % 2); i++) {
    const x = (i - (3 - row % 2) / 2) * 0.53, y = 0.28 + row * 0.46, r = rand(0.245, 0.265);
    cyl(g, r, r, 2.9, timber('#96694a'), x, y, 0, 14).rotation.x = Math.PI / 2;
    for (const [size, color] of [[0.88, '#f0c890'], [0.6, '#dca868'], [0.54, '#f0c890'], [0.28, '#cc9450'], [0.22, '#ecc088']])
      cyl(g, r * size, r * size, 2.92 + (1 - size) * 0.03, on('matte', color), x, y, 0, 16).rotation.x = Math.PI / 2;
  }
  for (const x of [-1.08, 1.08]) for (const z of [-0.9, 0.9]) cyl(g, 0.065, 0.075, 2.3, timber('#7a5438'), x, 1.15, z, 10);
  for (const z of [-0.9, 0.9]) cyl(g, 0.035, 0.035, 2.3, hemp, 0, 2.02, z, 8).rotation.z = Math.PI / 2;
}

export const obstacles = {
  low: [strawBales, vegetableCrates, bambooFence],
  high: [riceRack, radishRack, washingLine],
  full: [hayCart, logPile, farmTruck, tractor],
  vehicle: [farmTruck, tractor],
};
