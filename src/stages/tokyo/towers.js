import { box, soft, cyl, lantern, pane, group, sign, extrude, outlineShape } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { hedge, shrub } from '../../flora/plants.js';
import { pick, rand, chance } from '../../art/random.js';

const steel = on('metal', '#9aa0a8'), pale = on('concrete', '#e4e2dc');

function curtainWall(g, width, height, floor, tint) {
  const floors = Math.floor(height / floor), bays = Math.max(2, Math.round(width / 1.9)), bay = width / bays;
  for (let f = 0; f < floors; f++) {
    const y = floor * (f + 0.5);
    for (let b = 0; b < bays; b++)
      pane(g, bay, floor - 0.35, chance(0.34) ? on('room') : on('glass', tint), -width / 2 + bay * (b + 0.5), y, 0.02);
    box(g, width, 0.35, 0.1, steel, 0, floor * (f + 1), 0.04);
  }
  for (let b = 0; b <= bays; b++) box(g, 0.09, height, 0.2, steel, -width / 2 + bay * b, height / 2, 0.08);
}

function lobby(g, width) {
  const bays = Math.round(width / 2.4), bay = (width - 0.8) / bays;
  for (let i = 0; i < bays; i++) pane(g, bay, 3.4, on('lobby'), -width / 2 + 0.4 + bay * (i + 0.5), 1.9, 0.06);
  for (let i = 0; i <= bays; i++) box(g, 0.1, 3.5, 0.2, steel, -width / 2 + 0.4 + bay * i, 1.9, 0.1);
  soft(g, width - 0.6, 0.24, 1.7, pale, 0, 3.9, 0.8, 0.04);
  for (const x of [-width / 4, width / 4]) soft(g, 0.9, 0.05, 0.3, glow('#ffe4b8', 1.05), x, 3.76, 0.9, 0.02);
  sign(g, pick(['METRO BANK', 'SKY TRAVEL', 'NOVA TECH', 'HARBOR CO']), 2.6, 0.55, '#20242c', '#f4e8cc', 0, 4.35, 0.22, 0.7);
}

export function officeTower(g, side, z, width) {
  const depth = 7.5, tint = pick(['#5d7488', '#4f6a78', '#74808c', '#6c6a80']);
  const lot = group(g, 0, 0.1, z);
  let front = 7.1, base = 0, size = width;
  const tiers = pick([[14, 9], [20], [11, 8, 6], [17, 6]]);
  tiers.forEach((height, i) => {
    const x = side * (front + depth / 2);
    box(lot, depth, height, size, on('panels', '#aeb4bc'), x, base + height / 2, 0);
    const street = group(lot, side * front, base + (i ? 0 : 5), 0);
    street.rotation.y = -side * Math.PI / 2;
    curtainWall(street, size - 0.3, height - (i ? 0.3 : 5.3), 3.1, tint);
    const end = group(lot, x, base + (i ? 0 : 5), size / 2);
    curtainWall(end, depth - 0.3, height - (i ? 0.3 : 5.3), 3.1, tint);
    base += height;
    front += 0.9;
    size -= 1.1;
  });
  const ground = group(lot, side * 7.1, 0, 0);
  ground.rotation.y = -side * Math.PI / 2;
  lobby(ground, width - 0.4);
  const top = side * (front + depth / 2 - 0.9);
  soft(lot, 3, 1.4, 3, on('shutter', '#c8ccd0'), top, base + 0.7, 0, 0.05);
  cyl(lot, 0.05, 0.08, 5, steel, top, base + 3, 0, 10);
  cyl(lot, 0.1, 0.1, 0.12, glow('#ff3a30', 2.4), top, base + 5.5, 0, 12);
}

function gable(g, width, depth, height, x, y, z, finish) {
  const profile = outlineShape([[-width / 2, 0], [0, height], [width / 2, 0]]);
  extrude(g, profile, depth - 0.1, on('plaster', '#efe6d8'), x, y, z, 0.01);
  const slope = Math.hypot(width / 2, height) + 0.5, angle = Math.atan2(height, width / 2);
  for (const s of [-1, 1]) {
    const slab = group(g, x + s * width / 4, y + height / 2 + 0.06, z);
    slab.rotation.z = -s * angle;
    box(slab, slope, 0.12, depth + 0.7, finish, s * 0.12, 0, 0);
    for (let i = -slope / 2 + 0.2; i < slope / 2; i += 0.34) cyl(slab, 0.05, 0.05, depth + 0.7, finish, s * 0.12 + i, 0.07, 0, 6).rotation.x = Math.PI / 2;
  }
  cyl(g, 0.12, 0.12, depth + 0.8, finish, x, y + height + 0.1, z, 10).rotation.x = Math.PI / 2;
}

const houseWalls = [on('plaster', '#f4ead8'), on('plaster', '#d9d2c4'), on('tiles', '#d8c4a8'), on('plaster', '#c4ccd0'), on('shutter', '#8a7864')];
const houseRoofs = ['#5c6470', '#7c4a3c', '#48505c'].map((color) => on('metalPlate', color));

function houseWindow(g, x, y, w, h) {
  pane(g, w, h, chance(0.6) ? on('room') : on('glass', '#5a6678'), x, y, 0.04);
  for (const s of [-1, 1]) {
    box(g, 0.07, h + 0.1, 0.12, steel, x + s * w / 2, y, 0.06);
    box(g, w + 0.14, 0.07, 0.12, steel, x, y + s * h / 2, 0.06);
  }
  box(g, 0.05, h, 0.09, steel, x, y, 0.06);
}

export function house(g, side, z, width, { walls = houseWalls, roofs = houseRoofs } = {}) {
  const floors = pick([1, 2, 2]), depth = 6, wide = width - 1.1, front = 8.4, height = 0.4 + floors * 2.8;
  const x = side * (front + depth / 2), lot = group(g, 0, 0.1, z);
  const wall = pick(walls), roof = pick(roofs);
  box(lot, depth, height, wide, wall, x, height / 2, 0);
  gable(lot, depth + 0.8, wide, 1.7, x, height, 0, roof);

  const face = group(lot, side * front, 0, 0);
  face.rotation.y = -side * Math.PI / 2;
  soft(face, 1, 2.1, 0.1, on('bark', '#c08a60'), wide / 4, 1.25, 0.05, 0.02);
  soft(face, 1.7, 0.1, 1, roof, wide / 4, 2.55, 0.45, 0.02);
  soft(face, 0.16, 0.24, 0.12, glow('#ffd490', 1.1), wide / 4 + 0.75, 2, 0.1, 0.03);
  houseWindow(face, -wide / 5, 1.5, 1.9, 1.3);
  if (floors > 1) {
    box(face, wide + 0.1, 0.14, 0.3, pale, 0, 3, 0.1);
    for (const s of [-1, 1]) houseWindow(face, s * wide / 4, 4.3, 1.5, 1.2);
  }
  const end = group(lot, x, 0, wide / 2);
  for (let f = 0; f < floors; f++) houseWindow(end, rand(-1, 1), 1.6 + f * 2.8, 1.4, 1.1);

  const fence = side * 7.15, gate = wide / 4;
  for (const [from, to] of [[-width / 2, gate - 0.8], [gate + 0.8, width / 2]]) {
    const length = to - from;
    if (length < 0.4) continue;
    box(lot, 0.18, 1, length, on('concrete', '#d4cfc4'), fence, 0.5, side * (from + to) / 2);
    box(lot, 0.28, 0.08, length, pale, fence, 1.04, side * (from + to) / 2);
  }
  hedge(lot, side * 7.75, -side * wide / 5, wide * 0.42);
  shrub(lot, side * 7.8, 0.45, side * (wide / 2 - 0.2), 0.5);
}

export function alley(g, side, z, width) {
  const lot = group(g, 0, 0.1, z), back = side * 14;
  box(lot, 0.3, 9, width + 0.4, on('brick', '#d8c0b0'), back, 4.5, 0);
  for (let i = 0; i < 4; i++) lantern(lot, side * (7.6 + i * 1.5), 3.15, 0, 0.18);
  box(lot, 6.4, 0.03, 0.03, '#15151c', side * 10, 3.45, 0);
  soft(lot, 0.55, 0.85, 0.55, on('plastic', '#3c6a8c'), side * 7.7, 0.45, -width / 2 + 0.45, 0.05);
  soft(lot, 0.55, 0.75, 0.55, on('plastic', '#4c7a4c'), side * 8.4, 0.4, -width / 2 + 0.45, 0.05);
  const board = group(lot, side * 7.5, 2.4, width / 2 - 0.5);
  soft(board, 0.7, 1.5, 0.16, steel, 0, 0, 0, 0.02);
  sign(board, pick(['PUB', 'BBQ', 'JAZZ', 'DELI']), 0.62, 1.4, pick(['#b01c24', '#5a28a0', '#14604c']), '#fff2d8', 0, 0, 0.09, 1.2);
}
