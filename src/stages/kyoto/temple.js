import { box, soft, cyl, ball, group, pane } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { CHUNK } from '../../config.js';
import { SPOUT } from './living.js';
import { kerb, incense } from './paving.js';
import { drips, pool, gabledRoof, stoneLantern, paperLamp, board, wood, granite, tile } from './crafts.js';
import { maple, ginkgo, bush, litter, tones } from './trees.js';

const WALL = 7.1;

function gardenWall(g, side, from, to) {
  const length = to - from, z = (from + to) / 2;
  box(g, 0.95, 0.7, length, on('kyotoRubble', '#d0c8bc'), side * WALL, 0.45, z);
  box(g, 0.6, 1.7, length, on('plaster', '#f0b868'), side * WALL, 1.6, z);
  for (let i = 0; i < 4; i++) box(g, 0.62, 0.06, length, on('plaster', '#fffaf0'), side * WALL, 1.05 + i * 0.36, z);
  for (let at = from; at <= to + 0.01; at += length / Math.round(length / 3)) box(g, 0.68, 1.7, 0.16, wood('#6a4030'), side * WALL, 1.6, at);
  const cap = group(g, side * WALL, 2.45, z);
  cap.rotation.y = Math.PI / 2;
  gabledRoof(cap, length, 1.5, 0.5, 0, 0, 0);
}

function templeGate(g, side, z) {
  const gate = group(g, side * WALL, 0.1, z), timber = wood('#6a4030');
  gate.rotation.y = -side * Math.PI / 2;
  soft(gate, 4.6, 0.24, 2.4, granite, 0, 0.12, 0.2, 0.03);
  for (const x of [-1.8, 1.8]) for (const d of [-0.7, 0.7]) cyl(gate, 0.18, 0.18, 3.5, timber, x, 1.9, d, 14);
  for (const y of [2.9, 3.4]) box(gate, 4.6, 0.24, 0.26, timber, 0, y, 0.7);
  pane(gate, 3.3, 2.6, on('kyotoShoji'), 0, 1.55, -0.62);
  for (const s of [-1, 1]) {
    const leaf = box(gate, 1.3, 2.5, 0.1, wood('#8a5638'), s * 1.62, 1.5, 0.1);
    leaf.rotation.y = s * 1.25;
    paperLamp(gate, s * 1.2, 2.4, 0.95, 0.32);
  }
  board(gate, '紅葉寺', 1.6, 0.48, 0, 3.16, 0.88, { back: '#1a1618', letters: '#ffcf60', trim: '#c8902c' });
  gabledRoof(gate, 5.8, 3.6, 1.5, 0, 3.6, 0);
  drips(gate, 5.6, 3.5, 1.8);
}

export function pagoda(g, x, z, storeys = 5) {
  const tower = group(g, x, 0.1, z);
  soft(tower, 7, 0.9, 7, granite, 0, 0.45, 0, 0.05);
  let y = 0.9;
  for (let i = 0; i < storeys; i++) {
    const wide = 4.8 - i * 0.42, tall = i ? 1.35 : 2.5, reach = wide / 2 + 1.35;
    box(tower, wide, tall, wide, on('plaster', '#fff0d8'), 0, y + tall / 2, 0);
    for (let turn = 0; turn < 4; turn++) {
      const face = group(tower, 0, y, 0);
      face.rotation.y = turn * Math.PI / 2;
      for (let k = 0; k <= 3; k++) box(face, 0.2, tall, 0.2, wood('#a83c24'), wide * (k / 3 - 0.5), tall / 2, wide / 2);
      pane(face, wide / 3 - 0.2, tall * 0.7, on('kyotoShoji'), 0, tall * 0.45, wide / 2 + 0.03);
      for (const at of [0.08, 0.94]) box(face, wide + 0.4, 0.16, 0.24, wood('#a83c24'), 0, tall * at, wide / 2 + 0.05);
      if (i) box(face, wide + 1, 0.09, 0.09, wood('#a83c24'), 0, 0.42, wide / 2 + 0.45);
      for (let course = 0; course < 4; course++) {
        const out = reach - course * 0.42;
        box(face, out * 2, 0.12, 0.62, tile, 0, tall + 0.08 + course * 0.19, out - 0.26).rotation.x = 0.36;
      }
      for (let at = -reach + 0.5; at < reach - 0.4; at += 0.38) box(face, 0.12, 0.13, 1, wood('#8a3420'), at, tall - 0.02, wide / 2 + 0.62);
      const corner = group(face, reach - 0.1, tall + 0.1, reach - 0.1);
      corner.rotation.y = Math.PI / 4;
      box(corner, 0.24, 0.16, 1.9, tile, 0, 0.32, -0.85).rotation.x = 0.38;
      box(corner, 0.22, 0.22, 0.4, tile, 0, 0.06, 0.05).rotation.x = -0.35;
    }
    y += tall + 0.78;
  }
  cyl(tower, 0.07, 0.1, 4.4, on('gold', '#c89030'), 0, y + 2, 0, 10);
  for (let i = 0; i < 7; i++) cyl(tower, 0.42 - i * 0.03, 0.42 - i * 0.03, 0.08, on('gold', '#c89030'), 0, y + 0.8 + i * 0.36, 0, 16);
}

function pond(g, side, z) {
  pane(g, 2.1, 6.4, on('kyotoPond'), side * 5.35, 0.24, z).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i++) {
    const turn = i / 26 * Math.PI * 2, rock = ball(g, rand(0.22, 0.36), on('kyotoRubble', pick(['#c8c0b4', '#a8a29a', '#8c9078'])), side * 5.35 + Math.cos(turn) * 1.12, 0.2, z + Math.sin(turn) * 3.3);
    rock.scale.set(rand(0.8, 1.2), rand(0.7, 1), rand(0.9, 1.4));
  }
  const cane = { surface: 'kyotoSpout', color: '#a8b050', strength: 1 };
  cyl(g, 0.075, 0.085, 1.1, cane, side * 5.9, SPOUT.y, SPOUT.z, 12).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) cyl(g, 0.05, 0.05, 1, on('plastic', '#7c6a30'), side * 5.9 + s * 0.15, 0.55, SPOUT.z, 8);
  pool(g, 2.6, 6, side * 5.35, z, 0.25, '#ff9a3c', 0.26);
}

function rakedGarden(g, side) {
  kerb(g, side);
  box(g, 2.2, 0.03, CHUNK, on('kyotoGravel', '#e8dcc8'), side * 5.4, 0.155, 0);
  for (let i = 0; i < 6; i++) box(g, 0.05, 0.035, CHUNK, on('kyotoGravel', '#cfc4b4'), side * (4.7 + i * 0.28), 0.165, 0);
}

const turns = { '-1': 0, 1: 0 };

export function templeGarden(g, side) {
  const turn = turns[side]++, wet = turn % 2 === (side < 0 ? 0 : 1), gate = wet ? -6 : rand(-3, 3);
  box(g, 23, 0.14, CHUNK, on('kyotoMoss'), side * 15.4, 0.07, 0);
  rakedGarden(g, side);
  gardenWall(g, side, -12, gate - 2.2);
  gardenWall(g, side, gate + 2.2, 12);
  templeGate(g, side, gate);
  for (const z of wet ? [4.8, -3.6] : [gate + 3.2, gate - 3.2]) stoneLantern(g, side * 5.3, 0.16, z, 1.15);
  if (wet) pond(g, side, 1.4);
  else incense(g, side * 5.1, 0.17, gate + 1.2);
  for (let z = -11; z < 12; z += 1.7) if (Math.abs(z - gate) > 2.4) paperLamp(g, side * 6.55, 2.1, z, 0.17, Math.round(z) % 2 === 0);
  for (const z of [-9.8, 9.2]) {
    cyl(g, 0.95, 1.1, 0.18, on('kyotoMoss'), side * 5.5, 0.2, z, 18);
    maple(g, side * 5.4, 0.2, z, { scale: 1.3 });
    bush(g, side * 6, 0.45, z + 1.5, 0.6);
    bush(g, side * 5.7, 0.4, z - 1.4, 0.5, tones.crimson);
  }
  for (let z = -10.5; z < 12; z += 3) bush(g, side * rand(12, 13), 1.9, z, 2.6, pick([tones.green, tones.green, tones.orange]));
  ginkgo(g, side * 9.4, 0.1, pick([-6, 6]));
  for (const z of [-10, -1.5, 8.5]) maple(g, side * rand(9.5, 10.5), 0.1, z, { scale: 1.5 });
  if (turn % 3 === (side < 0 ? 0 : 1)) pagoda(g, side * 16.5, -4);
  else for (const z of [-8, 0, 8]) maple(g, side * 16, 0.1, z, { scale: 1.6 });
  litter(g, side * 5.4, 0.19, 0, 2.6, CHUNK, 70);
}
