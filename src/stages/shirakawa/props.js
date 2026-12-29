import * as THREE from 'three';
import { box, soft, cyl, ball, lathe, pane, group, sign, halo } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { leafCards } from './foliage.js';
import { timber } from './road.js';
import { bush, standing, summer } from './plants.js';

const straw = { surface: 'shirakawaThatch', color: '#ffe09c', strength: 1.5 };
const vermilion = on('plastic', '#d8361c'), mossy = on('concrete', '#8ea070'), grey = on('concrete', '#b4b4a0');

export function scarecrow(g, x, y, z) {
  const spot = group(g, x, y, z), cloth = pick(['#d8483c', '#2f62b0', '#e8a424']);
  spot.rotation.set(0, rand(-0.4, 0.4), rand(-0.08, 0.08));
  cyl(spot, 0.04, 0.05, 2, timber(), 0, 1, 0, 8);
  cyl(spot, 0.035, 0.035, 1.9, timber(), 0, 1.45, 0, 8).rotation.z = Math.PI / 2;
  cyl(spot, 0.24, 0.36, 0.85, on('fabric', cloth), 0, 1.2, 0, 14);
  for (const s of [-1, 1]) {
    cyl(spot, 0.13, 0.17, 0.72, on('fabric', cloth), s * 0.45, 1.42, 0, 12).rotation.z = s * 1.5;
    cyl(spot, 0.03, 0.12, 0.3, straw, s * 0.92, 1.45, 0, 8).rotation.z = s * 1.57;
  }
  box(spot, 0.7, 0.08, 0.6, on('fabric', '#2c3a5c'), 0, 0.98, 0);
  ball(spot, 0.23, on('fabric', '#f4e4c4'), 0, 1.86, 0);
  for (const s of [-1, 1]) ball(spot, 0.03, '#241814', s * 0.08, 1.88, 0.215);
  lathe(spot, [[0.56, 1.93], [0.3, 2.06], [0, 2.32]], straw, 0, 0, 0);
  lathe(spot, [[0, 2.28], [0.29, 2.03], [0.55, 1.92]], straw, 0, 0, 0);
}

export function egret(g, x, y, z) {
  const bird = group(g, x, y, z), white = on('plastic', '#ffffff');
  bird.rotation.y = rand(0, 6);
  for (const s of [-1, 1]) cyl(bird, 0.012, 0.012, 0.5, '#2a2a24', 0, 0.25, s * 0.05, 5);
  const body = ball(bird, 0.17, white, 0, 0.6, 0);
  body.scale.set(1.7, 0.85, 0.8);
  body.rotation.z = 0.35;
  cyl(bird, 0.03, 0.05, 0.5, white, 0.3, 0.88, 0, 8).rotation.z = -0.2;
  ball(bird, 0.06, white, 0.36, 1.13, 0);
  cyl(bird, 0.004, 0.022, 0.2, '#f0b020', 0.49, 1.12, 0, 6).rotation.z = -1.6;
}

export function torii(g, x, y, z, size = 1, turn = 0) {
  const gate = group(g, x, y, z);
  gate.scale.setScalar(size);
  gate.rotation.y = turn;
  for (const s of [-1, 1]) {
    cyl(gate, 0.1, 0.13, 2.7, vermilion, s * 0.95, 1.35, 0, 14).rotation.z = s * 0.04;
    cyl(gate, 0.16, 0.18, 0.3, '#24201e', s * 1.0, 0.15, 0, 14);
  }
  soft(gate, 2.5, 0.15, 0.13, vermilion, 0, 2.15, 0, 0.03);
  soft(gate, 3, 0.2, 0.24, vermilion, 0, 2.72, 0, 0.03);
  soft(gate, 3.2, 0.12, 0.32, '#24201e', 0, 2.88, 0, 0.03);
  soft(gate, 0.3, 0.44, 0.08, '#24201e', 0, 2.43, 0.05, 0.02);
}

export function smallShrine(g, x, y, z, turn = 0) {
  const spot = group(g, x, y, z);
  spot.rotation.y = turn;
  soft(spot, 1.7, 0.5, 1.6, grey, 0, 0.25, 0, 0.06);
  box(spot, 1.1, 1, 1, timber('#b06a40'), 0, 1, 0);
  pane(spot, 0.8, 0.75, on('shirakawaShoji'), 0, 1, 0.52);
  for (const s of [-1, 1]) {
    box(spot, 1.7, 0.1, 1.05, on('metalPlate', '#4a7468'), 0, 1.85, s * 0.42).rotation.x = s * 0.62;
    cyl(spot, 0.05, 0.05, 1, vermilion, s * 0.62, 1, 0.62, 10);
  }
  cyl(spot, 0.09, 0.09, 1.9, on('metalPlate', '#3c5a54'), 0, 2.15, 0, 10).rotation.z = Math.PI / 2;
  cyl(spot, 0.06, 0.06, 1.3, straw, 0, 1.52, 0.66, 10).rotation.z = Math.PI / 2;
  for (const dx of [-0.35, 0, 0.35]) box(spot, 0.1, 0.24, 0.01, '#ffffff', dx, 1.36, 0.7).rotation.z = 0.15;
  torii(spot, 0, 0, 2.2, 0.85);
}

export function stoneLantern(g, x, y, z) {
  const spot = group(g, x, y, z);
  spot.rotation.y = rand(0, 1);
  cyl(spot, 0.42, 0.48, 0.24, mossy, 0, 0.12, 0, 6);
  cyl(spot, 0.15, 0.2, 0.95, grey, 0, 0.7, 0, 12);
  cyl(spot, 0.42, 0.26, 0.2, grey, 0, 1.25, 0, 6);
  cyl(spot, 0.25, 0.25, 0.38, glow('#ffc060', 1.05), 0, 1.54, 0, 6);
  for (let i = 0; i < 6; i++) box(spot, 0.09, 0.4, 0.09, grey, Math.cos(i * Math.PI / 3 + 0.52) * 0.27, 1.54, Math.sin(i * Math.PI / 3 + 0.52) * 0.27);
  cyl(spot, 0.13, 0.56, 0.32, mossy, 0, 1.88, 0, 6);
  lathe(spot, [[0, 2.02], [0.13, 2.08], [0.1, 2.2], [0, 2.32]], grey, 0, 0, 0);
  halo(g, 3, 2.6, '#ff9a3c', x, y + 1.54, z + 0.3, 0.42);
}

export function jizo(g, x, z) {
  const spot = group(g, x, 0, z);
  soft(spot, 0.6, 0.26, 0.5, mossy, 0, 0.13, 0, 0.05);
  cyl(spot, 0.13, 0.23, 0.6, grey, 0, 0.55, 0, 14);
  ball(spot, 0.18, grey, 0, 0.98, 0);
  cyl(spot, 0.17, 0.25, 0.22, on('fabric', '#e02a30'), 0, 0.74, 0.02, 14);
  lathe(spot, [[0, 1.26], [0.17, 1.12], [0.19, 1.02]], on('fabric', '#e02a30'), 0, 0, 0);
}

export function redBridge(g, side, z) {
  const span = 6.4, steps = 14;
  const arch = (t) => 0.25 + Math.sin(Math.PI * t) * 1.05;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps, x = side * (6.9 + t * span), tilt = Math.atan2(arch(t + 0.03) - arch(t - 0.03), 0.06 * span) * side;
    soft(g, span / steps + 0.03, 0.1, 1.7, timber('#d09a68'), x, arch(t), z, 0.02).rotation.z = tilt;
    for (const s of [-1, 1]) {
      for (const h of [0.5, 0.9]) soft(g, span / steps + 0.06, 0.09, 0.09, vermilion, x, arch(t) + h, z + s * 0.82, 0.02).rotation.z = tilt;
      if (i % 3 === 0) cyl(g, 0.075, 0.075, 1.15, vermilion, x, arch(t) + 0.5, z + s * 0.82, 10);
      if (i % 3 === 0) ball(g, 0.1, on('gold', '#e8b84a'), x, arch(t) + 1.12, z + s * 0.82);
    }
  }
}

export function woodenRail(g, side, d = 6.5) {
  for (let z = -11; z < 12; z += 2) {
    cyl(g, 0.09, 0.1, 1.05, timber('#a87850'), side * d, 0.52, z, 10);
    cyl(g, 0.12, 0.12, 0.08, timber('#6c4a34'), side * d, 1.07, z, 10);
  }
  for (const y of [0.5, 0.85]) cyl(g, 0.055, 0.055, 24, timber('#c0905e'), side * d, y, 0, 8).rotation.x = Math.PI / 2;
}

export function sheaf(g, x, y, z, size = 1) {
  cyl(g, 0.07 * size, 0.2 * size, 0.72 * size, straw, x, y - 0.36 * size, z, 9);
  cyl(g, 0.085 * size, 0.085 * size, 0.07 * size, '#a87434', x, y - 0.05 * size, z, 9);
}

export function dryingRack(g, x, z, length = 5) {
  const wood = timber('#b08a60');
  for (const end of [-1, 0, 1]) for (const s of [-1, 1]) cyl(g, 0.045, 0.05, 2.5, wood, x + s * 0.3, 1.15, z + end * length / 2, 8).rotation.z = s * 0.26;
  for (const y of [1.25, 2.1]) {
    cyl(g, 0.04, 0.04, length + 0.6, wood, x, y, z, 8).rotation.x = Math.PI / 2;
    for (let at = -length / 2 + 0.2; at < length / 2; at += 0.32) sheaf(g, x + pick([-0.08, 0.08]), y + 0.08, z + at);
  }
}

export function vegetables(g, side, d, z, rows = 4, length = 6) {
  const leafy = [];
  for (let i = 0; i < rows; i++) {
    const x = side * (d + i * 1.05), kind = pick(['cabbage', 'tomato', 'greens', 'eggplant']);
    const soil = cyl(g, 0.42, 0.42, length, { surface: 'asphalt', color: '#a86a3c', strength: 1.5 }, x, 0, z, 12);
    soil.rotation.x = Math.PI / 2;
    soil.scale.x = 1;
    soil.scale.z = 0.62;
    for (let at = -length / 2 + 0.35; at < length / 2; at += kind === 'greens' ? 0.32 : 0.62) {
      if (kind === 'cabbage') {
        ball(g, 0.17, on('matte', '#b4dc7c'), x, 0.36, z + at);
        for (let k = 0; k < 5; k++) {
          const leaf = ball(g, 0.2, on('matte', pick(['#5c9c4c', '#78b45c'])), x + Math.cos(k * 1.26) * 0.18, 0.3, z + at + Math.sin(k * 1.26) * 0.18);
          leaf.scale.set(1, 0.35, 1);
        }
      } else if (kind === 'greens') leafy.push(standing(x, 0.22, z + at, 0.2, pick(summer)), standing(x, 0.22, z + at, 0.17, pick(summer)));
      else {
        cyl(g, 0.018, 0.018, 1.5, on('matte', '#c8b060'), x, 0.95, z + at, 5);
        bush(g, x, 0.35, z + at, 0.5, summer, 'shirakawaFoliage', 26);
        for (let k = 0; k < 4; k++) {
          const fruit = ball(g, 0.075, on('plastic', kind === 'tomato' ? pick(['#e8301c', '#f05028', '#90b040']) : '#4c2472'), x + rand(-0.24, 0.24), rand(0.5, 1), z + at + rand(-0.1, 0.25));
          if (kind === 'eggplant') fruit.scale.y = 1.9;
        }
      }
    }
  }
  if (leafy.length) leafCards(g, 'shirakawaFern', leafy);
}

export function farmStall(g, side, z) {
  const stall = group(g, side * 7.2, 0, z);
  stall.rotation.y = -side * 0.9;
  for (const x of [-1, 1]) for (const dz of [-0.5, 0.5]) box(stall, 0.09, 2.1, 0.09, timber(), x, 1.05, dz);
  box(stall, 2.7, 0.08, 1.9, on('metalPlate', '#4c8a78'), 0, 2.2, 0).rotation.x = 0.2;
  sign(stall, 'やさい', 1.7, 0.42, '#fff6dc', '#c8321c', 0, 1.95, 0.62, 0.4);
  [[0.55, 0.42], [1, -0.1]].forEach(([y, dz], row) => {
    box(stall, 2.1, 0.07, 0.56, timber('#d8b080'), 0, y, dz);
    ['#e8301c', '#5c2c80', '#f09a20', '#86c040'].slice(0, 4).forEach((color, i) => {
      for (let k = 0; k < 6; k++) ball(stall, 0.085, on('plastic', color), -0.78 + i * 0.52 + (k % 3) * 0.14 - 0.12, y + 0.11 + (row ? 0 : 0.01), dz + (k > 2 ? 0.12 : -0.08));
    });
  });
}

export function woodPile(g, x, z, length = 3) {
  for (let row = 0; row < 5; row++) for (let i = 0; i < length / 0.27; i++) {
    const log = cyl(g, 0.125, 0.125, 0.7, timber('#8a6244'), x, 0.16 + row * 0.245, z - length / 2 + i * 0.27 + (row % 2) * 0.13, 9);
    log.rotation.z = Math.PI / 2;
    cyl(g, 0.105, 0.105, 0.715, on('matte', pick(['#e4bc84', '#d0a268', '#f0cc98'])), log.position.x, log.position.y, log.position.z, 9).rotation.z = Math.PI / 2;
  }
  box(g, 1.1, 0.06, length + 0.4, on('metalPlate', '#a8583c'), x, 1.42, z);
}
