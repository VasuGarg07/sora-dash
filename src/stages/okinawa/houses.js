import * as THREE from 'three';
import { add, box, soft, cyl, ball, pane, group, outlineShape } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, rand, chance } from '../../art/random.js';
import { beam } from './build.js';
import { lime, coral, timber } from './materials.js';
import { shisa } from './shisa.js';

const dark = timber('#6c4428'), frame = timber('#8c5c36');

function slope(roof, turn, half, flat, run, rise, out) {
  const length = Math.hypot(run, rise), side = group(roof);
  side.rotation.y = turn;
  const face = group(side, 0, 0, out);
  face.rotation.x = -Math.atan2(run, rise);
  add(face, new THREE.ShapeGeometry(outlineShape([[-half, 0], [half, 0], [flat, length], [-flat, length]])), on('matte', '#b04424'));
  const count = Math.round(half / 0.15), gap = half * 2 / count;
  for (let i = 0; i < count; i++) {
    const t = -half + gap * (i + 0.5), long = length * Math.min(1, (half - Math.abs(t)) / (half - flat || 1));
    if (long < 0.2) continue;
    const roll = new THREE.CylinderGeometry(gap * 0.34, gap * 0.34, long, 7, 1, true), { uv } = roll.attributes, shift = rand(0, 1);
    for (let v = 0; v < uv.count; v++) uv.setY(v, uv.getY(v) * long / 1.9 + shift);
    add(face, roll, on('okinawaTile', pick(['#ffffff', '#fff0e8', '#f4dcd4'])), t, long / 2, 0.02);
    cyl(face, gap * 0.36, gap * 0.36, 0.05, lime, t, 0, 0.02, 8);
  }
}

export function tiledRoof(p, w, d, rise, y, z) {
  const roof = group(p, 0, y, z), flat = Math.max(0.2, (w - d) / 2);
  box(roof, w - 0.1, 0.12, d - 0.1, dark, 0, -0.07, 0);
  slope(roof, 0, w / 2, flat, d / 2, rise, d / 2);
  slope(roof, Math.PI, w / 2, flat, d / 2, rise, d / 2);
  for (const turn of [-1, 1]) slope(roof, turn * Math.PI / 2, d / 2, 0, w / 2 - flat, rise, w / 2);
  const cap = on('matte', '#c85430');
  const crest = (from, to, r) => {
    beam(roof, from, to, r, lime);
    beam(roof, from.map((v, i) => v + (i === 1 ? r * 0.8 : 0)), to.map((v, i) => v + (i === 1 ? r * 0.8 : 0)), r * 0.62, cap);
  };
  crest([-flat - 0.1, rise + 0.04, 0], [flat + 0.1, rise + 0.04, 0], 0.17);
  for (const s of [-1, 1]) for (const t of [-1, 1]) crest([s * w / 2, 0.06, t * d / 2], [s * flat, rise + 0.04, 0], 0.11);
}

export function ryukyuHouse(p, w, d) {
  const h = 2.55, front = -1.1;
  soft(p, w - 0.5, 0.45, d - 0.6, coral(), 0, 0.22, -d / 2, 0.04);
  box(p, w - 1, 0.08, 1.2, timber('#c08a58'), 0, 0.48, front + 0.5);
  box(p, w - 1, h, d - 2, pick([lime, frame, on('okinawaLimewash', '#f6e6c8')]), 0, h / 2 + 0.3, -d / 2 - 0.4);
  const bays = Math.max(3, Math.round((w - 1) / 1.5)), bay = (w - 1) / bays;
  for (let i = 0; i < bays; i++) {
    const x = -(w - 1) / 2 + bay * (i + 0.5), open = chance(0.7);
    pane(p, bay - 0.1, 1.95, open ? on('room') : on('okinawaLimewash', '#fff4dc'), x, 1.5, front - 0.27);
    if (!open) for (let k = -1; k <= 1; k++) box(p, 0.03, 1.95, 0.03, dark, x + k * bay / 4, 1.5, front - 0.24);
    if (!open) for (const k of [-0.5, 0, 0.5]) box(p, bay - 0.1, 0.03, 0.03, dark, x, 1.5 + k, front - 0.24);
  }
  for (let i = 0; i <= bays; i++) {
    const x = -(w - 1) / 2 + bay * i;
    box(p, 0.11, 2.3, 0.11, dark, x, 1.6, front - 0.24);
    if (i % 2 === 0) cyl(p, 0.08, 0.09, 2.6, frame, x, 1.35, 0, 9);
  }
  for (const y of [0.52, 2.5]) box(p, w - 1, 0.1, 0.16, dark, 0, y, front - 0.22);
  box(p, w - 0.7, 0.14, 0.14, frame, 0, 2.62, 0);
  soft(p, 0.22, 0.34, 0.22, glow('#ffd08a', 1.15), bay * 0.5, 2.2, -0.35, 0.05);
  const side = group(p, w / 2 - 0.5, 0, -d / 2 - 0.4);
  side.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) {
    const x = s * (d - 2) / 4;
    pane(side, 1.3, 1.2, on('room'), x, 1.65, 0.03);
    for (const t of [-1, 1]) {
      box(side, 0.08, 1.3, 0.1, dark, x + t * 0.67, 1.65, 0.04);
      box(side, 1.42, 0.08, 0.1, dark, x, 1.65 + t * 0.62, 0.04);
    }
  }
  const back = side.clone();
  p.add(back);
  back.position.x *= -1;
  back.rotation.y *= -1;
  const rise = d * 0.27;
  tiledRoof(p, w + 0.7, d + 0.9, rise, 2.85, -d / 2 + 0.15);
  shisa(p, rand(-0.6, 0.6), 2.85 + rise * 0.42, -0.95, 0, 0.95, '#d8683a');
}

export function coralWall(p, x, from, to, height, side) {
  const length = to - from, middle = (from + to) / 2;
  box(p, 0.42, height - 0.08, length, on('concrete', '#8c8470'), x, height / 2, middle);
  const face = (px, py, pz, sx, sy, sz) => {
    const stone = add(p, new THREE.DodecahedronGeometry(0.5), coral(), px, py, pz);
    stone.scale.set(sx, sy, sz);
    stone.rotation.set(rand(-0.3, 0.3), rand(-0.3, 0.3), rand(-0.3, 0.3));
  };
  const rows = Math.round(height / 0.34);
  for (let row = 0; row <= rows; row++)
    for (let z = from + rand(0.1, 0.25); z < to;) {
      const long = rand(0.32, 0.62), tall = height / rows * rand(1, 1.25);
      face(x - side * 0.17, Math.min(height, (row + 0.4) * height / rows), z + long / 2, 0.34, tall, long * 1.12);
      z += long * 0.93;
    }
  for (const z of [from, to]) for (let row = 0; row <= rows; row++) face(x, (row + 0.4) * height / rows, z, 0.6, 0.42, 0.34);
}

export function gatePost(p, x, z, side) {
  soft(p, 0.62, 1.55, 0.62, lime, x, 0.78, z, 0.05);
  soft(p, 0.76, 0.12, 0.76, coral(), x, 1.6, z, 0.03);
  shisa(p, x, 1.66, z, -side * 0.75, 0.95);
}

const block = on('okinawaLimewash', '#ece6da');
function flowerBlocks(p, w, h, x, y, z) {
  const across = Math.round(w / 0.42), rows = Math.round(h / 0.42), a = w / across, b = h / rows;
  for (let i = 0; i <= across; i++) box(p, 0.06, h, 0.14, block, x - w / 2 + i * a, y, z);
  for (let j = 0; j <= rows; j++) box(p, w, 0.06, 0.14, block, x, y - h / 2 + j * b, z);
  for (let i = 0; i < across; i++) for (let j = 0; j < rows; j++)
    for (const turn of [-1, 1]) box(p, 0.045, Math.hypot(a, b) - 0.06, 0.1, block, x - w / 2 + (i + 0.5) * a, y - h / 2 + (j + 0.5) * b, z).rotation.z = turn * Math.atan2(a, b);
}

const pastels = ['#e8e0d0', '#fff0d8', '#7fd8cc', '#ff9e88', '#ffcf5c', '#78bcec'];
const steel = on('metal', '#d4d8dc');

function wideWindow(p, x, y, w, h) {
  pane(p, w, h, chance(0.6) ? on('room') : on('glass', '#6aa0b4'), x, y, 0.04);
  for (const s of [-1, 0, 1]) box(p, 0.07, h + 0.1, 0.1, on('plastic', '#ffffff'), x + s * w / 2, y, 0.06);
  for (const s of [-1, 1]) box(p, w + 0.14, 0.07, 0.12, on('plastic', '#ffffff'), x, y + s * h / 2, 0.06);
}

export function villa(p, w, d, { shop, floors = pick([1, 2, 2]) } = {}) {
  const wall = on('okinawaLimewash', pick(pastels)), height = floors * 3.1 + (shop ? 0.4 : 0), base = shop ? 3.5 : 3.1;
  box(p, w, height, d, wall, 0, height / 2, -d / 2);
  box(p, w + 0.06, 0.4, d + 0.06, on('okinawaLimewash', '#b8d4cc'), 0, 0.2, -d / 2);
  if (shop) shop(p, w);
  else {
    wideWindow(p, -w / 5, 1.55, w * 0.42, 1.9);
    soft(p, 1, 2.15, 0.1, on('carPaint', pick(['#1c8ca0', '#e86a3c', '#2c6cb0'])), w * 0.3, 1.1, 0.05, 0.03);
    flowerBlocks(p, 1.25, 2.4, w / 2 - 0.65, 1.25, 1.1);
  }
  for (let f = 1; f < floors; f++) {
    const y = base + (f - 1) * 3.1;
    soft(p, w + 0.1, 0.2, 1.5, block, 0, y, 0.7, 0.04);
    wideWindow(p, -w / 5, y + 1.3, w * 0.46, 2);
    wideWindow(p, w * 0.28, y + 1.45, w * 0.24, 1.4);
    if (chance(0.6)) flowerBlocks(p, w - 0.1, 0.86, 0, y + 0.55, 1.36);
    else {
      for (const h of [0.45, 0.75, 1]) soft(p, w - 0.1, 0.06, 0.06, steel, 0, y + h, 1.36, 0.02);
      for (let x = -w / 2 + 0.1; x < w / 2; x += 0.9) box(p, 0.05, 1, 0.05, steel, x, y + 0.5, 1.36);
    }
    for (const s of [-1, 1]) box(p, 0.16, 3, 1.4, wall, s * (w / 2 - 0.08), y + 1.5, 0.66);
  }
  soft(p, w + 0.7, 0.24, d + 1.9, block, 0, height + 0.1, -d / 2 + 0.6, 0.05);
  const end = group(p, w / 2, 0, -d / 2);
  end.rotation.y = Math.PI / 2;
  for (let f = 0; f < floors; f++) for (const s of [-1, 1]) wideWindow(end, s * d / 4, 1.7 + f * 3.1, 1.5, 1.3);
  const top = height + 0.2, tank = rand(-w / 4, w / 4);
  if (chance(0.45)) return tiledRoof(p, w + 0.6, d + 0.9, 1.7, top + 0.1, -d / 2 + 0.3);
  for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) box(p, 0.08, 1, 0.08, steel, tank + dx, top + 0.5, -2 + dz);
  cyl(p, 0.8, 0.8, 1.4, on('metal', '#dfe8ee'), tank, top + 1.7, -2, 24);
  ball(p, 0.8, on('metal', '#dfe8ee'), tank, top + 2.4, -2).scale.y = 0.3;
  for (const h of [0.5, 0.9]) box(p, w, 0.05, 0.05, steel, 0, top + h, 0.9);
  for (let x = -w / 2; x <= w / 2; x += w / 5) box(p, 0.05, 0.9, 0.05, steel, x, top + 0.45, 0.9);
  shisa(p, w / 2 - 0.4, top, 1, 0, 0.9);
}
