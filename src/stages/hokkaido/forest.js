import { box, soft, cyl, group, sign } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { pick, rand } from '../../art/random.js';
import { timber, planks, stone } from './materials.js';
import { snowCap, snowball } from './snow.js';
import { facing, nearEnd, gabled, litWindow, door, chimney } from './buildings.js';
import { arrowPole, hangingBoard, gasLamp, snowman, timberLamp } from './street.js';
import { fir, birch } from './trees.js';
import { candleRow, snowLantern } from './lights.js';
import { land } from './ground.js';

function logCabin(g, side, z) {
  const wide = 6.4, deep = 5.6, tall = 3, rise = 2.5, lot = facing(g, side, z, 8.6);
  gabled(lot, { wide, deep, tall, rise, wall: planks('#9a6038'), roof: planks('#4a3630'), snowy: 0.8, overhang: 0.8 });
  for (let y = 0.2; y < tall; y += 0.31) {
    const log = timber(pick(['#a86c40', '#94582f', '#b87c4c']));
    for (const at of [0.05, -deep - 0.05]) cyl(lot, 0.17, 0.17, wide + 0.7, log, 0, y, at, 10).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) cyl(lot, 0.17, 0.17, deep + 0.7, log, s * (wide / 2 + 0.05), y + 0.15, -deep / 2, 10).rotation.x = Math.PI / 2;
  }
  const face = group(lot, 0, 0, 0.2), end = nearEnd(lot, side, wide + 0.44, deep);
  door(face, 1.3, 1.1, '#2c6a5c');
  litWindow(face, -1.4, 1.6, 1.7, 1.2);
  litWindow(face, 0, 3.75, 1.1, 0.9);
  for (const x of [-1.2, 1.2]) litWindow(end, x, 1.6, 1.2, 1.1);
  chimney(lot, side * 1.6, tall + rise, -deep * 0.6);
  hangingBoard(face, pick(['山小屋', '珈琲館', '北の宿']), -1.4, 2.65, 0.25, 1.7, 0.5);
}

function woodpile(g, x, z) {
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7 - row; i++)
    cyl(g, 0.15, 0.15, 0.9, timber(pick(['#c08a58', '#a87044', '#d8a878'])), x, 0.36 + row * 0.27, z + (i - (6 - row) / 2) * 0.31, 9).rotation.z = Math.PI / 2;
  snowCap(g, 1.1, 0.35, 1.6, x, 1.3, z);
}

function snowFence(g, side, z, length) {
  for (let at = -length / 2; at <= length / 2; at += 1.5) box(g, 0.12, 1.5, 0.12, timber(), side * 7, 0.8, z + at);
  for (const y of [0.6, 0.95, 1.3]) box(g, 0.07, 0.17, length + 0.3, planks('#a07048'), side * 6.92, y, z);
  snowCap(g, 0.34, 0.26, length + 0.4, side * 6.96, 1.4, z);
}

function deerSign(g, side, z) {
  const x = side * 5.3;
  cyl(g, 0.05, 0.05, 3, on('metal', '#c4ccd6'), x, 1.6, z, 10);
  const board = soft(g, 0.95, 0.95, 0.05, on('plastic', '#f0b41c'), x, 2.9, z + 0.05, 0.02);
  board.rotation.z = Math.PI / 4;
  sign(g, '動物注意', 0.95, 0.24, '#f0b41c', '#1a1a1c', x, 2.9, z + 0.085, 0.4);
  snowCap(g, 0.5, 0.2, 0.2, x, 3.44, z + 0.03);
}

function busStop(g, side, z) {
  const stop = facing(g, side, z, 6.4), wall = planks('#8c5a3a');
  box(stop, 3.4, 2.4, 0.12, wall, 0, 1.3, -1.5);
  for (const s of [-1, 1]) box(stop, 0.12, 2.4, 1.5, wall, s * 1.7, 1.3, -0.75);
  box(stop, 3.8, 0.14, 2.2, planks('#4a3630'), 0, 2.58, -0.7).rotation.x = 0.1;
  snowCap(stop, 4, 0.65, 2.4, 0, 2.62, -0.7).rotation.x = 0.1;
  soft(stop, 2.8, 0.1, 0.5, planks('#c08a58'), 0, 0.65, -1.1, 0.02);
  litWindow(stop, 0, 1.7, 1.2, 0.7);
  hangingBoard(stop, 'バス停', 0, 2.36, 0.42, 1.6, 0.42, '#1c4468', '#ffffff');
}

function boulders(g, side) {
  for (let i = 0; i < 4; i++) {
    const r = rand(0.35, 0.8), x = side * rand(8, 9), z = rand(-11, 11);
    snowball(g, r, x, 0.2, z, stone('#8a8a94'));
    snowCap(g, r * 2.1, r * 0.7, r * 2.1, x, 0.2 + r * 0.55, z);
  }
}

function woods(g, side, taken) {
  const clear = (z, room) => !taken || Math.abs(z - taken) > room;
  for (const z of [-10, -5.2, -0.4, 4.6, 9.6]) if (clear(z, 5.6)) pick([fir, birch, birch])(g, side * rand(8, 9.6), 0.2, z + rand(-0.8, 0.8));
  for (const z of [-11, -7.6, -3, 1.6, 6, 10.6]) if (clear(z, 3.4)) fir(g, side * rand(12.6, 14), 0.2, z, rand(8, 10));
  for (const z of [-9.4, -4.4, 0, 4, 9]) fir(g, side * rand(17.4, 20), 0.8, z, rand(10, 13));
}

function buildSide(g, side) {
  land(g, side, 7, 27, 2);
  const cabinAt = Math.random() < 0.55 ? pick([-5, 5]) : null;
  woods(g, side, cabinAt);
  boulders(g, side);
  arrowPole(g, side, 10);
  for (const z of [-6, 6]) timberLamp(g, side, z);
  candleRow(g, side, 5.15, 0.32, 3);
  for (const z of [-9, 2.6]) snowLantern(g, side * 6.1, z);
  birch(g, side * 6.9, 0.2, -3.4, 40);
  if (cabinAt) {
    logCabin(g, side, cabinAt);
    woodpile(g, side * 7, cabinAt - side * 4.2);
    gasLamp(g, side * 6, cabinAt + 3.4);
    snowman(g, side * 6.3, 0.2, cabinAt + 1.4, 1.2, pick(['#d02430', '#2468b8', '#18a080']));
    snowFence(g, side, -cabinAt * 1.4, 7);
  } else {
    pick([busStop, deerSign])(g, side, -5);
    snowFence(g, side, 6, 9);
  }
}

export const forest = { name: 'snowy forest', wet: 0.85, buildSide };
