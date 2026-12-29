import { box, soft, cyl, ball, group, pane, extrude, lathe } from '../../art/shapes.js';
import * as THREE from 'three';
import { on } from '../../art/surfaces.js';
import { rand, pick, chance } from '../../art/random.js';
import { CHUNK } from '../../config.js';
import { pool, drips, torii, stoneLantern, vermilion, ink, granite, wood, paperLamp, gabledRoof, board, standingLamp } from './crafts.js';
import { kerb, incense } from './paving.js';
import { maple, ginkgo, bush, litter } from './trees.js';

function gateTunnel(g, side) {
  box(g, 3.1, 0.03, CHUNK, on('kyotoPaving', '#a89a96'), side * 5.45, -0.005, 0);
  for (let z = -11.4; z < 12; z += 1.2) torii(g, side * 5.5, 0, z, 1.95, 4);
  for (let z = -10.2; z < 12; z += 4.8) {
    paperLamp(g, side * 5.5, 2.5, z, 0.2, true);
    pool(g, 2.6, 3.4, side * 5.4, z, 0.45);
  }
}

function fox(g, side, z) {
  const seat = group(g, side * 5, 0.16, z), stone = on('concrete', '#efe9e0');
  seat.rotation.y = -side * 0.7;
  soft(seat, 1.1, 0.3, 1.1, granite, 0, 0.15, 0, 0.03);
  soft(seat, 0.8, 0.85, 0.8, granite, 0, 0.7, 0, 0.03);
  soft(seat, 0.98, 0.14, 0.98, granite, 0, 1.18, 0, 0.03);
  const body = group(seat, 0, 1.25, 0);
  lathe(body, [[0, 0], [0.27, 0.02], [0.29, 0.25], [0.2, 0.55], [0.13, 0.78], [0, 0.82]], stone, 0, 0, -0.05);
  for (const s of [-1, 1]) {
    cyl(body, 0.055, 0.07, 0.62, stone, s * 0.12, 0.3, 0.24, 10).rotation.x = 0.12;
    ball(body, 0.08, stone, s * 0.12, 0.05, 0.31);
    cyl(body, 0.002, 0.075, 0.26, stone, s * 0.1, 1.17, 0, 8).rotation.z = -s * 0.12;
  }
  ball(body, 0.18, stone, 0, 0.93, 0.06).scale.set(0.95, 0.9, 1);
  cyl(body, 0.03, 0.12, 0.3, stone, 0, 0.88, 0.28, 10).rotation.x = Math.PI / 2;
  ball(body, 0.032, ink, 0, 0.89, 0.44);
  for (const s of [-1, 1]) box(body, 0.055, 0.018, 0.02, on('plastic', '#c4241c'), s * 0.08, 0.97, 0.215);
  lathe(body, [[0.24, 0.56], [0.2, 0.68], [0.135, 0.76]], on('fabric', '#e0201c'), 0, 0, 0);
  const tail = ball(body, 0.17, stone, 0, 0.55, -0.42);
  tail.scale.set(0.8, 2.5, 0.8);
  tail.rotation.x = -0.25;
}

function lampRack(g, side, z) {
  const rack = group(g, side * 6.6, 0.16, z);
  rack.rotation.y = -side * Math.PI / 2;
  for (const x of [-1.6, 1.6]) box(rack, 0.14, 3.3, 0.14, wood('#7a4630'), x, 1.65, 0);
  for (const y of [1, 1.75, 2.5, 3.2]) box(rack, 3.3, 0.08, 0.1, wood('#7a4630'), 0, y, 0);
  for (const y of [1.36, 2.11, 2.84]) for (let i = 0; i < 6; i++) paperLamp(rack, -1.3 + i * 0.52, y, 0.02, 0.2, y < 2 && y > 1.5);
  gabledRoof(rack, 3.7, 1.1, 0.4, 0, 3.3, 0);
  pool(rack, 5, 3.6, 0, 1.4, 0.5);
}

function hall(g, side, z) {
  const lot = group(g, side * 10.6, 0.1, z);
  lot.rotation.y = -side * Math.PI / 2;
  soft(lot, 10, 0.8, 5, granite, 0, 0.4, 0, 0.04);
  box(lot, 8.4, 3.2, 3.4, on('plaster', '#fff4e4'), 0, 2.4, -0.4);
  for (let i = 0; i <= 5; i++) cyl(lot, 0.15, 0.15, 3.4, vermilion, -4.4 + i * 1.76, 2.5, 1.9, 14);
  for (const y of [1.35, 3.6, 4.05]) box(lot, 9.4, 0.16, 0.16, vermilion, 0, y, 1.9);
  for (let i = 0; i < 5; i++) {
    pane(lot, 1.5, 2, on('kyotoShoji'), -3.52 + i * 1.76, 2.3, 1.32);
    paperLamp(lot, -3.52 + i * 1.76, 3.15, 2, 0.24);
    box(lot, 0.12, 3.2, 0.1, vermilion, -4.3 + i * 2.15, 2.4, 1.34);
  }
  gabledRoof(lot, 10.6, 7, 2.6, 0, 4.2, 0);
  drips(lot, 10, 4.1, 3.55);
  const porch = group(lot, 0, 4.1, 3.4);
  const gable = new THREE.Shape();
  gable.moveTo(-2.4, 0);
  gable.quadraticCurveTo(-1.2, 0.2, 0, 1.3);
  gable.quadraticCurveTo(1.2, 0.2, 2.4, 0);
  extrude(porch, gable, 1.6, on('kyotoTile', '#4c525e'), 0, 0.12, -0.6, 0.12);
  extrude(porch, gable, 1.6, vermilion, 0, -0.02, -0.4, 0.02);
  board(porch, '稲荷大社', 1.7, 0.42, 0, 0.42, 0.48, { back: '#1a1618', letters: '#ffcf60', trim: '#c8902c' });
}

function fence(g, side, x) {
  for (let z = -11.8; z < 12; z += 0.4) box(g, 0.1, 1.15, 0.1, vermilion, side * x, 0.75, z);
  for (const y of [0.55, 1.1]) box(g, 0.07, 0.09, CHUNK, vermilion, side * x, y, 0);
  for (let z = -10.5; z < 12; z += 3) {
    box(g, 0.2, 1.5, 0.2, vermilion, side * x, 0.85, z);
    box(g, 0.26, 0.08, 0.26, ink, side * x, 1.62, z);
  }
}

function courtyard(g, side) {
  fox(g, side, 8);
  fox(g, side, -4.4);
  lampRack(g, side, 1.8);
  for (const z of [10.6, 5.4, -1.6, -7.2]) stoneLantern(g, side * 4.75, 0.16, z, 1.1);
  maple(g, side * 5.8, 0.16, -9.4, { scale: 1.25 });
  incense(g, side * 5.1, 0.16, 5.2);
  maple(g, side * 6.9, 0.16, 5.6, { scale: 0.85 });
  for (const z of [-7, -11.4]) standingLamp(g, side * 6.2, 0.16, z, 0.8);
}

const bigGates = { '-1': 0, 1: 1 };

export function shrineApproach(g, side) {
  const turn = bigGates[side]++;
  const tunnel = turn % 3 > 0, inner = tunnel ? 7 : 3.9;
  if (!tunnel) kerb(g, side);
  box(g, 27 - inner, 0.16, CHUNK, on('kyotoGravel', '#b09c88'), side * (27 + inner) / 2, 0.08, 0);
  fence(g, side, 7.6);
  if (tunnel) gateTunnel(g, side);
  else courtyard(g, side);
  if (turn % 3 === 1) for (const z of [10.8, 4.8, -1.2, -7.2]) stoneLantern(g, side * 4.15, 0, z, 0.7);
  if (chance(0.7) || turn % 3 === 0) hall(g, side, rand(-2, 2));
  for (const z of [-9.5, 9]) (chance(0.2) ? ginkgo : maple)(g, side * rand(8, 8.4), 0.1, z, { scale: 1.45 });
  for (const z of [-10, -3.5, 3, 9.5]) maple(g, side * 15.8, 0.1, z + rand(-1, 1), { scale: 1.35 });
  for (let z = -10; z < 12; z += 4) bush(g, side * 17.5, 1.2, z, 2.8);
  for (let i = 0; i < 6; i++) bush(g, side * 8.3, 0.4, rand(-11, 11), rand(0.6, 0.9));
  litter(g, side * 5.3, tunnel ? 0.014 : 0.17, 0, 2.6, CHUNK, 70);
  if (side < 0 && turn === 0) torii(g, 0, 0, -1.2, 8.4, 8.4, '稲荷');
  if (side < 0 && turn === 1) for (const z of [-9, -3, 3, 9]) torii(g, 0, 0, z, 8.3, 6.9, z === 9 && '参道');
}
