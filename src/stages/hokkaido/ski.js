import * as THREE from 'three';
import { add, box, soft, cyl, group, wire, outlineShape } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { pick, rand } from '../../art/random.js';
import { planks, stone, timber, iron, darkIron, snow } from './materials.js';
import { snowCap, snowField } from './snow.js';
import { facing, nearEnd, gabled, litWindow, door, chimney } from './buildings.js';
import { townhouse } from './townhouses.js';
import { candleRow, foodStall } from './lights.js';
import { timberLamp, hangingBoard, snowman, bulbs } from './street.js';
import { fir, festiveFir, birch } from './trees.js';
import { land } from './ground.js';
import { riding, CHAIR_GAP } from './moving.js';

const bright = ['#e02838', '#1878c8', '#f0a818', '#18a080', '#e85a9c', '#6a48c8'];
const names = ['貸スキー', '温泉', 'ロッジ白樺', 'スープカレー', '北の宿', '山小屋'];

function balcony(g, y, width) {
  box(g, width, 0.16, 1.2, planks('#7a4a2c'), 0, y, 0.6);
  for (let x = -width / 2 + 0.1; x <= width / 2; x += 0.3) box(g, 0.14, 0.75, 0.05, planks('#a8683c'), x, y + 0.45, 1.16);
  box(g, width + 0.1, 0.1, 0.14, timber(), 0, y + 0.88, 1.16);
  snowCap(g, width + 0.14, 0.2, 0.3, 0, y + 0.92, 1.16);
  for (const s of [-1, 1]) box(g, 0.12, 0.12, 1.5, timber(), s * (width / 2 - 0.3), y - 0.5, 0.5).rotation.x = -0.7;
}

function gableGlass(g, width, base, rise) {
  const half = width * 0.3, top = rise * 0.62;
  const shape = new THREE.ShapeGeometry(outlineShape([[-half, 0], [0, top], [half, 0]]));
  const { uv } = shape.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / half / 2 + 0.5, uv.getY(i) / top);
  add(g, shape, on('room'), 0, base, 0.06);
  for (const x of [-half / 2, 0, half / 2]) box(g, 0.1, top * (1 - Math.abs(x) / half), 0.12, timber('#4a2c20'), x, base + top * (1 - Math.abs(x) / half) / 2, 0.08);
  box(g, half * 2 + 0.2, 0.12, 0.16, timber('#4a2c20'), 0, base, 0.08);
}

function skis(g, x, z, lean = 0.12) {
  const color = on('carPaint', pick(bright));
  for (const dx of [-0.06, 0.06]) {
    const ski = group(g, x + dx, 0.2, z);
    ski.rotation.x = -lean;
    soft(ski, 0.1, 1.75, 0.03, color, 0, 0.9, 0, 0.012);
    soft(ski, 0.1, 0.22, 0.03, color, 0, 1.84, 0.05, 0.012).rotation.x = 0.5;
    soft(ski, 0.09, 0.3, 0.08, darkIron, 0, 0.85, 0.04, 0.02);
  }
}

function skiRack(g, side, z) {
  const rack = group(g, side * 6.2, 0, z);
  rack.rotation.y = -side * Math.PI / 2;
  for (const s of [-1, 1]) box(rack, 0.1, 1.3, 0.1, timber(), s * 1.3, 0.8, -0.1);
  box(rack, 2.8, 0.1, 0.12, timber(), 0, 1.3, -0.1);
  snowCap(rack, 2.95, 0.16, 0.24, 0, 1.34, -0.1);
  for (let x = -1.1; x <= 1.1; x += 0.36) skis(rack, x, 0.12);
}

function lodge(g, side, z, width) {
  const wide = width - 1, deep = 7, tall = 5.6, rise = wide * rand(0.34, 0.6), lot = facing(g, side, z, 8);
  gabled(lot, { wide, deep, tall, rise, wall: planks(pick(['#b0703c', '#8c5030', '#c48850', '#7c4a38'])), roof: planks('#4a3630'), snowy: 0.75, overhang: 0.9 });
  soft(lot, wide + 0.16, 2.9, deep + 0.16, stone('#b4aca4'), 0, 1.45, -deep / 2, 0.04);
  const face = group(lot, 0, 0, 0.1), end = nearEnd(lot, side, wide + 0.16, deep);
  door(face, wide / 4, 1.2, '#b8442c');
  litWindow(face, -wide / 5, 1.65, 2.2, 1.4);
  for (const x of [-wide / 4, 0, wide / 4]) litWindow(face, x, 4.35, 1.1, 1.5);
  balcony(face, 3.1, wide);
  gableGlass(face, wide, tall + 0.35, rise);
  hangingBoard(face, pick(names), -wide / 6, 2.72, 1.4, 2.4, 0.55, pick(['#7a1c20', '#1c4468', '#3a2218']));
  for (const x of [-1.8, 1.4]) for (const y of [1.6, 4.4]) litWindow(end, x, y, 1.3, 1.2);
  chimney(lot, -side * wide / 4, tall + rise + 0.2, -deep * 0.55);
}

function liftChair(g, x, y, z, color, direction, rise, side) {
  const c = group(g, x, y, z), ride = (mesh, tint) => riding(mesh, direction, rise, tint);
  ride(cyl(c, 0.03, 0.03, 1.7, iron, 0, -0.8, 0, 8), '#3a4450');
  ride(soft(c, 0.5, 0.08, 1.4, iron, -side * 0.1, -1.7, 0, 0.03), color);
  ride(soft(c, 0.08, 0.6, 1.4, iron, side * 0.16, -1.36, 0, 0.03), color);
  ride(snowCap(c, 0.42, 0.12, 1.3, -side * 0.12, -1.67, 0), '#c3d3ea');
}

function chairlift(g, side, z) {
  const height = (x) => 4.6 + (x - 8) * 0.5;
  for (const x of [11, 19]) {
    cyl(g, 0.16, 0.24, height(x) + 0.2, iron, side * x, height(x) / 2, z, 14);
    box(g, 0.2, 0.2, 3, on('carPaint', '#d02430'), side * x, height(x) + 0.1, z);
    snowCap(g, 0.4, 0.22, 3.1, side * x, height(x) + 0.18, z);
    for (const s of [-1, 1]) for (const dx of [-0.25, 0.25]) cyl(g, 0.16, 0.16, 0.1, darkIron, side * x + dx, height(x) - 0.1, z + s * 1.3, 14).rotation.x = Math.PI / 2;
  }
  for (const s of [-1, 1]) {
    wire(g, [side * 7.9, height(7.9), z + s * 1.3], [side * 26, height(26), z + s * 1.3], 0.2, darkIron, 0.035);
    for (let i = 0; i < 4; i++) {
      const x = 8 + (i + (s < 0 ? 1 : 0)) * CHAIR_GAP;
      liftChair(g, side * x, height(x) - 0.2, z + s * 1.3, s < 0 ? '#e02838' : '#1878c8', side * s, s * 0.5, side);
    }
  }
  const hut = group(g, side * 7.9, 0.2, z);
  for (const s of [-1, 1]) for (const dx of [-0.6, 0.9]) box(hut, 0.18, 4.7, 0.18, iron, side * dx, 2.35, s * 1.75);
  soft(hut, 2.3, 0.3, 4.2, on('carPaint', '#d02430'), side * 0.15, 4.8, 0, 0.06);
  snowCap(hut, 2.5, 0.6, 4.4, side * 0.15, 4.93, 0);
  const board = group(hut, -side * 1.05, 4.2, 0);
  board.rotation.y = -side * Math.PI / 2;
  hangingBoard(board, 'リフト', 0, 0, 0, 2.6, 0.8, '#b01c24', '#ffffff');
}

function skier(g, side, x, z, y) {
  const s = group(g, side * x, y, z), color = on('fabric', pick(bright));
  s.rotation.y = -side * Math.PI / 2 + rand(-0.5, 0.5);
  s.rotation.x = 0.25;
  for (const dx of [-0.14, 0.14]) {
    soft(s, 0.1, 0.04, 1.6, on('carPaint', pick(bright)), dx, 0.03, 0.1, 0.01);
    cyl(s, 0.09, 0.08, 0.75, '#22304a', dx, 0.42, 0, 10).rotation.x = 0.2;
  }
  soft(s, 0.46, 0.66, 0.32, color, 0, 1.05, 0.08, 0.14);
  add(s, new THREE.SphereGeometry(0.17, 14, 10), on('plastic', pick(bright)), 0, 1.55, 0.14);
  soft(s, 0.26, 0.09, 0.06, on('glass', '#ffb040'), 0, 1.56, 0.29, 0.02);
  for (const dx of [-0.36, 0.36]) {
    cyl(s, 0.06, 0.06, 0.5, color, dx * 0.85, 1.05, 0.18, 8).rotation.set(-0.7, 0, dx);
    cyl(s, 0.012, 0.012, 1.1, darkIron, dx * 1.2, 0.6, 0.35, 5).rotation.x = 0.3;
  }
}

function piste(g, side, z) {
  chairlift(g, side, z - 2.6);
  const slope = (x) => 0.3 + Math.max(0, x - 9) * 0.42;
  snowField(g, side * (side > 0 ? 7 : 27), side * (side > 0 ? 27 : 7), 13, snow, (x, at) => slope(x) * Math.sqrt(Math.max(0, 1 - (at / 6.6) ** 6)) + 0.2, 26).position.z = z;
  for (const [x, dz] of [[10.5, 2.6], [13.5, 4], [16.5, 1.6]]) skier(g, side, x, z + dz, slope(x) + 0.22);
  for (let i = 0; i < 4; i++) {
    const x = 9 + i * 2.4;
    cyl(g, 0.025, 0.025, 1.6, on('plastic', '#e8e8ee'), side * x, slope(x) + 0.9, z + 5.4, 8);
    box(g, 0.5, 0.36, 0.02, on('fabric', bright[i]), side * (x + 0.25), slope(x) + 1.5, z + 5.4);
  }
  for (const [x, dz] of [[20, -5.4], [23, 4], [17, 5.6]]) fir(g, side * x, slope(x), z + dz, rand(5, 7));
}

function buildSide(g, side) {
  land(g, side);
  if (Math.random() < 0.45) {
    const flip = pick([-1, 1]);
    piste(g, side, flip * 5.6);
    lodge(g, side, -flip * 6.8, 9.6);
    skiRack(g, side, -flip * 3.4);
  } else {
    const at = pick([-6, 6]);
    lodge(g, side, at, 10.4);
    townhouse(g, side, -at, 10.6, 7.5, { floors: pick([1, 2]), kind: pick(['eaves', 'gable', 'tower']) });
    skiRack(g, side, 9.4);
    skiRack(g, side, -2.4);
  }
  for (const z of [-6, 6]) timberLamp(g, side, z);
  bulbs(g, [side * 4.6, 4, -6], [side * 4.6, 4, 6], 0.5);
  candleRow(g, side, 5.15, 0.32);
  birch(g, side * 5.95, 0.2, -0.6, 60);
  foodStall(g, side, pick([8.8, 4]));
  snowman(g, side * 6.2, 0.2, 2.2, 1.25, pick(bright));
  festiveFir(g, side * 6.4, 0.2, -10, 2.6);
}

export const ski = { name: 'ski village', wet: 0.9, buildSide };
