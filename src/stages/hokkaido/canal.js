import { box, soft, cyl, pane, group, wire, ball, sideProfile, outlineShape } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, rand } from '../../art/random.js';
import { layOut } from '../../flora/grammar.js';
import { CHUNK } from '../../config.js';
import { stone, planks, packedSnow, darkIron } from './materials.js';
import { snowCap, snowField } from './snow.js';
import { townhouse } from './townhouses.js';
import { gasLamp, crates, snowman } from './street.js';
import { festiveFir, birch } from './trees.js';
import { candle, candleRow, foodStall, snowLantern } from './lights.js';
import { bloom } from './moving.js';
import { land } from './ground.js';

function shopRow(g, side) {
  land(g, side);
  const lots = layOut('P', { P: [['m', 'l', 'P'], ['l', 's', 'P'], ['s', 'm', 'P']] }, { s: 7, m: 8, l: 9.4 }, CHUNK);
  const stretch = CHUNK / lots.reduce((sum, { length }) => sum + length, 0);
  for (const { at, length } of lots) townhouse(g, side, CHUNK / 2 - at * stretch, length * stretch, 7.3);
  for (const z of [-6, 6]) gasLamp(g, side * 4.55, z);
  candleRow(g, side, 5.15, 0.32);
  birch(g, side * 5.9, 0.2, -2.4, 70);
  foodStall(g, side, pick([9, 2.4]));
  pick([crates, (p, x, at) => festiveFir(p, x, 0.2, at, 2.4), (p, x, at) => snowman(p, x, 0.2, at, 1.1, pick(['#d02430', '#2468b8']))])(g, side * 6.35, -9.6);
}

function boat(g, x, z) {
  const b = group(g, x, 0, z), hull = pick(['#2a5a78', '#8a2c28', '#2c6a54']);
  sideProfile(b, outlineShape([[2.3, 0.72], [1.7, 0.05], [-1.7, 0.05], [-2, 0.6]]), 1.3, on('carPaint', hull), 0.08);
  soft(b, 1.42, 0.09, 4.1, planks('#d0a878'), 0, 0.68, 0.1, 0.03);
  snowCap(b, 1.3, 0.34, 2.3, 0, 0.7, 0.9);
  soft(b, 1, 0.9, 1.1, planks('#e0c8a0'), 0, 1.15, -1.1, 0.04);
  pane(b, 0.6, 0.45, on('room'), 0, 1.25, -0.54);
  snowCap(b, 1.25, 0.34, 1.35, 0, 1.58, -1.1);
  ball(b, 0.1, glow('#ffc061', 1.6), 0, 1.35, 1.9);
  bloom(b, 2.4, 2.4, 0, 1.35, 2, '#ffa848', 0.6);
}

function waterside(g, side) {
  const edges = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
  snowField(g, ...edges(6.9, 7.7), CHUNK, packedSnow, () => 0.22);
  box(g, 0.3, 1.2, CHUNK, stone('#a8a098'), side * 7.7, -0.45, 0);
  pane(g, 8.4, CHUNK, on('hokkaidoWater'), side * 11.9, 0, 0).rotation.x = -Math.PI / 2;
  for (let z = -12; z < 12; z += 2) {
    cyl(g, 0.06, 0.08, 0.85, darkIron, side * 7.62, 0.6, z, 10);
    snowCap(g, 0.24, 0.13, 0.24, side * 7.62, 1.02, z);
    for (const y of [0.55, 0.9]) wire(g, [side * 7.62, y, z], [side * 7.62, y, z + 2], 0.07, darkIron, 0.022);
  }
  box(g, 0.5, 1.4, CHUNK, stone('#8f8a88'), side * 16, -0.2, 0);
  snowField(g, ...edges(15.8, 27), CHUNK, packedSnow, () => 0.5);
  for (const z of [8, 0, -8]) townhouse(g, side, z, 8, 17, { shop: false, floors: pick([1, 2, 3]), kind: pick(['gable', 'gable', 'parapet', 'eaves']) });
  for (const z of [-6, 6]) gasLamp(g, side * 4.55, z);
  for (const z of [-4, 4]) gasLamp(g, side * 16.1, z, 0.5);
  boat(g, side * rand(10, 12), rand(-7, 7));
  for (let z = -11; z < 12; z += 2.4) bloom(g, 5, 2.6, side * 15.4, 2, z, '#ffa040', 0.12);
  for (let i = 0; i < 16; i++) candle(g, side * rand(8.4, 15), 0, rand(-11.5, 11.5), 1.1);
  for (let i = 0; i < 6; i++) {
    const size = rand(0.5, 1.5);
    snowCap(g, size, 0.14, size * rand(0.7, 1.2), side * rand(8.4, 13.6), 0.055, rand(-11, 11), packedSnow);
  }
  candleRow(g, side, 5.15, 0.32);
  birch(g, side * 5.9, 0.2, 1.4, 70);
  pick([festiveFir, (p, x, y, z) => snowLantern(p, x, z)])(g, side * 6.4, 0.2, -9.5, 2.2);
}

export const canal = { name: 'canal', wet: 0.95, buildSide: (g, side) => (side < 0 ? shopRow : waterside)(g, side) };
