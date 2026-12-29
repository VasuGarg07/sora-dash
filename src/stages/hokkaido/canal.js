import { box, soft, cyl, pane, group, wire, ball, sideProfile, outlineShape, lampGlow } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, rand, chance } from '../../art/random.js';
import { layOut } from '../../flora/grammar.js';
import { CHUNK } from '../../config.js';
import { stone, planks, timber, packedSnow, darkIron } from './materials.js';
import { snowCap, snowField } from './snow.js';
import { facing, nearEnd, gabled, archedWindow, litWindow, door, chimney } from './buildings.js';
import { gasLamp, hangingBoard, crates, snowman } from './street.js';
import { festiveFir } from './trees.js';
import { land } from './ground.js';

const shops = [['ガラス館', '#17405a'], ['硝子工房', '#5a2230'], ['オルゴール', '#3a2450'], ['珈琲館', '#3a2218'], ['海鮮丼', '#14405c'], ['雪あかり', '#6a2c18']];
const walls = ['#d2c6b4', '#b8b4b0', '#c8ac94', '#a8a8b0'];
const slate = () => on('metalPlate', pick(['#4a5468', '#6a4a44', '#3c4a54']));

function glassShop(face, width) {
  const [name, color] = pick(shops), panes = 3, w = (width - 1.9) / panes, left = -width / 2 + 0.3;
  soft(face, width - 0.3, 0.55, 0.3, stone('#8a8480'), 0, 0.35, 0.08, 0.04);
  for (let i = 0; i < panes; i++) {
    pane(face, w - 0.1, 1.9, on('hokkaidoGlass'), left + w * (i + 0.5), 1.62, 0.12);
    for (const s of [-1, 1]) box(face, 0.1, 2.05, 0.2, timber('#4a2c20'), left + w * (i + 0.5 + s / 2), 1.62, 0.12);
  }
  box(face, width - 1.7, 0.12, 0.24, timber('#4a2c20'), left + w * 1.5, 2.6, 0.12);
  door(face, width / 2 - 0.95);
  const eave = box(face, width - 0.2, 0.1, 1.3, planks('#4a3428'), 0, 3.02, 0.6);
  eave.rotation.x = 0.16;
  snowCap(face, width, 0.36, 1.45, 0, 3.05, 0.62).rotation.x = 0.16;
  hangingBoard(face, name, 0, 3.95, 0.2, Math.min(3.4, width - 2), 0.72, color);
}

function warehouse(g, side, z, width, front, shop) {
  const lot = facing(g, side, z, front), deep = 7, tall = rand(5, 6.4), rise = width * 0.3, wall = stone(pick(walls));
  gabled(lot, { wide: width - 0.5, deep, tall, rise, wall, roof: slate() });
  if (shop) glassShop(lot, width - 0.6);
  else for (const x of [-width / 4, width / 4]) archedWindow(lot, x, 1.7, 1.2, 1.5);
  for (const x of [-width / 4, 0, width / 4]) archedWindow(lot, x, 5.2, 0.85, 0.9);
  litWindow(lot, 0, tall + rise * 0.42, 0.8, 0.8, darkIron);
  soft(lot, width - 0.4, 0.2, 0.2, stone('#e8dccb'), 0, shop ? 4.55 : 3.6, 0.04, 0.03);
  const end = nearEnd(lot, side, width - 0.5, deep);
  for (const x of [-1.9, 0, 1.9]) archedWindow(end, x, rand(2.8, 3), 0.9, 1.3);
  if (chance(shop ? 0.75 : 0.35)) chimney(lot, width / 5, tall + rise + 0.4, -deep * 0.7);
}

function shopRow(g, side) {
  land(g, side);
  const lots = layOut('P', { P: [['m', 'l', 'P'], ['l', 's', 'P'], ['s', 'm', 'P']] }, { s: 7, m: 8, l: 9.4 }, CHUNK);
  const stretch = CHUNK / lots.reduce((sum, { length }) => sum + length, 0);
  for (const { at, length } of lots) warehouse(g, side, CHUNK / 2 - at * stretch, length * stretch, 7.3, true);
  for (const z of [-6, 6]) gasLamp(g, side * 4.55, z);
  for (const z of [-10, -1.4, 9.4]) pick([crates, (p, x, at) => festiveFir(p, x, 0.2, at, 2.4), (p, x, at) => snowman(p, x, 0.2, at, 1.1, pick(['#d02430', '#2468b8']))])(g, side * 6.35, z);
}

function boat(g, x, z) {
  const b = group(g, x, -0.32, z), hull = pick(['#2a5a78', '#8a2c28', '#2c6a54']);
  sideProfile(b, outlineShape([[2.3, 0.72], [1.7, 0.05], [-1.7, 0.05], [-2, 0.6]]), 1.3, on('carPaint', hull), 0.08);
  soft(b, 1.42, 0.09, 4.1, planks('#d0a878'), 0, 0.68, 0.1, 0.03);
  snowCap(b, 1.3, 0.34, 2.3, 0, 0.7, 0.9);
  soft(b, 1, 0.9, 1.1, planks('#e0c8a0'), 0, 1.15, -1.1, 0.04);
  pane(b, 0.6, 0.45, on('room'), 0, 1.25, -0.54);
  snowCap(b, 1.25, 0.34, 1.35, 0, 1.58, -1.1);
  ball(b, 0.1, glow('#ffc061', 1.6), 0, 1.35, 1.9);
  lampGlow(b, 1.3, 1.3, 0, 1.35, 2, 0.4);
}

function waterside(g, side) {
  const edges = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
  snowField(g, ...edges(6.9, 7.7), CHUNK, packedSnow, () => 0.22);
  box(g, 0.3, 1.2, CHUNK, stone('#a8a098'), side * 7.7, -0.4, 0);
  pane(g, 8.4, CHUNK, on('hokkaidoWater'), side * 11.9, -0.34, 0).rotation.x = -Math.PI / 2;
  for (let z = -12; z < 12; z += 2) {
    cyl(g, 0.06, 0.08, 0.85, darkIron, side * 7.62, 0.6, z, 10);
    snowCap(g, 0.24, 0.13, 0.24, side * 7.62, 1.02, z);
    for (const y of [0.55, 0.9]) wire(g, [side * 7.62, y, z], [side * 7.62, y, z + 2], 0.07, darkIron, 0.022);
  }
  box(g, 0.5, 1.4, CHUNK, stone('#8f8a88'), side * 16, -0.2, 0);
  snowField(g, ...edges(15.8, 27), CHUNK, packedSnow, () => 0.5);
  for (const [z, width] of [[8, 8], [0, 8], [-8, 8]]) warehouse(g, side, z, width, 17, false);
  for (const z of [-6, 6]) gasLamp(g, side * 4.55, z);
  for (const z of [-4, 4]) gasLamp(g, side * 16.1, z, 0.5);
  boat(g, side * rand(10, 12), rand(-7, 7));
  for (let i = 0; i < 9; i++) {
    const size = rand(0.5, 1.5);
    snowCap(g, size, 0.14, size * rand(0.7, 1.2), side * rand(8.4, 13.6), -0.34, rand(-11, 11), packedSnow);
  }
  for (const z of [-9.5, 1]) festiveFir(g, side * 6.4, 0.2, z, 2.2);
}

export const canal = { name: 'canal', wet: 0.35, buildSide: (g, side) => (side < 0 ? shopRow : waterside)(g, side) };
