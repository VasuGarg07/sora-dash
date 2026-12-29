import * as THREE from 'three';
import { add, box, soft, cyl, ball, group, pane } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick, chance } from '../../art/random.js';
import { layOut } from '../../flora/grammar.js';
import { CHUNK } from '../../config.js';
import { wood, granite, ink, tiledSlope, gabledRoof, paperLamp, standingLamp, board, hangingSign, pool, drips } from './crafts.js';
import { maple, bush, litter, bamboo, tones } from './trees.js';
import { cloth } from './living.js';
import { barrel } from './obstacles.js';

const timbers = ['#8a5238', '#74463a', '#a2603a', '#64403a', '#7c3c2c'];
const plasters = ['#f4dcb0', '#d8a868', '#b8492c', '#e8c890', '#8c3c28', '#f0e4d0'];
const shops = [['茶屋', '#1f5a3c'], ['京菓子', '#a01f38'], ['お茶', '#23407e'], ['だんご', '#c0481c'], ['旅館', '#5a2a6c'], ['湯豆腐', '#23407e'], ['抹茶', '#3c7a28'], ['着物', '#a01f58'], ['祇園', '#b0281c'], ['甘味', '#c0481c']];
const FRONT = 6.1;

function lattice(g, x, y, w, h, timber, gap = 0.2) {
  pane(g, w, h, on('kyotoShoji'), x, y, 0.03);
  for (let at = -w / 2 + gap / 2; at < w / 2; at += gap) box(g, 0.045, h, 0.04, timber, x + at, y, 0.07);
  for (const t of [-0.5, -0.12, 0.5]) box(g, w + 0.06, 0.07, 0.12, timber, x, y + h * t, 0.1);
}

const noren = (g, x, y, w, h, [name, color], z = 0.34) => {
  cyl(g, 0.025, 0.025, w + 0.24, wood('#c89a60'), x, y + h / 2, z, 8).rotation.z = Math.PI / 2;
  add(g, new THREE.PlaneGeometry(w, h, 8, 6), cloth(name, color), x, y, z);
};

function bench(g, x, z) {
  soft(g, 1.6, 0.1, 0.62, wood('#8a5a3c'), x, 0.42, z, 0.02);
  soft(g, 1.4, 0.05, 0.66, on('fabric', '#d81e1e'), x, 0.48, z, 0.02);
  for (const s of [-1, 1]) for (const d of [-0.22, 0.22]) box(g, 0.08, 0.4, 0.08, wood('#5c3a2e'), x + s * 0.65, 0.2, z + d);
}

function parasol(g, x, z) {
  cyl(g, 0.035, 0.035, 2.3, ink, x, 1.15, z, 8);
  cyl(g, 0.05, 1.05, 0.42, on('fabric', '#e02420'), x, 2.35, z, 20);
  cyl(g, 1.06, 1.06, 0.05, on('fabric', '#fff0d8'), x, 2.13, z, 20);
  ball(g, 0.06, on('gold', '#e0b040'), x, 2.6, z);
}

function planter(g, x, z) {
  cyl(g, 0.24, 0.17, 0.36, on('plastic', pick(['#3c5478', '#7a4a34', '#4a6a58'])), x, 0.18, z, 16);
  bush(g, x, 0.62, z, 0.36, pick([tones.green, tones.crimson, tones.orange]));
}

function bambooSkirt(g, x, w) {
  for (let at = -w / 2 + 0.05; at < w / 2; at += 0.1) cyl(g, 0.032, 0.032, 0.8, on('plastic', pick(['#a8843c', '#8c6830', '#b89850'])), x + at, 0.42, 0.2, 6).rotation.x = -0.2;
  for (const [y, z] of [[0.2, 0.28], [0.66, 0.19]]) box(g, w, 0.04, 0.05, wood('#5c3a2e'), x, y, z);
}

function blind(g, x, y, w, h) {
  for (let i = 0; i < h / 0.075; i++) box(g, w, 0.055, 0.02, on('plastic', i % 5 ? '#c89c54' : '#8c6430'), x, y + h / 2 - i * 0.075, 0.24);
  for (const s of [-1, 1]) box(g, 0.07, h + 0.1, 0.03, on('fabric', '#a82a2a'), x + s * (w / 2 - 0.12), y, 0.25);
}

function balcony(g, wide, y, timber) {
  box(g, wide, 0.1, 0.85, timber, 0, y - 0.92, 0.42);
  for (const at of [-0.12, -0.5]) box(g, wide, 0.07, 0.07, wood('#b0402c'), 0, y + at, 0.82);
  for (let x = -wide / 2; x <= wide / 2 + 0.01; x += wide / 9) box(g, 0.06, 0.85, 0.06, wood('#b0402c'), x, y - 0.5, 0.82);
}

function upperStorey(g, wide, y, timber, plaster) {
  const bays = Math.round(wide / pick([1.7, 2.2, 2.8])), bay = wide / bays, open = chance(0.45), gap = pick([0.18, 0.26, 0.4]);
  box(g, wide, 1.7, 0.06, plaster, 0, y, 0.02);
  for (let i = 0; i < bays; i++) {
    const x = -wide / 2 + bay * (i + 0.5);
    lattice(g, x, y, bay * 0.78, 1.2, timber, gap);
    if (!open && chance(0.5)) blind(g, x, y + 0.2, bay * 0.8, rand(0.5, 1));
    if (open) paperLamp(g, x, y + 0.45, 0.7, 0.15, i % 2 === 0);
  }
  for (let i = 0; i <= bays; i++) box(g, 0.14, 2, 0.16, timber, -wide / 2 + bay * i, y + 0.05, 0.06);
  box(g, wide + 0.1, 0.13, 0.2, timber, 0, y + 0.85, 0.08);
  if (open) balcony(g, wide - 0.2, y, timber);
}

function groundFloor(g, wide, timber, shop) {
  const bays = Math.max(3, Math.round(wide / 1.8)), bay = wide / bays, door = pick([0, 1, bays - 1]);
  const windows = pick(['lattice', 'stall', 'stall']);
  for (let i = 0; i < bays; i++) {
    const x = -wide / 2 + bay * (i + 0.5);
    if (i === door) {
      pane(g, bay - 0.2, 2.2, on('kyotoShoji'), x, 1.25, 0.05);
      noren(g, x, 1.98, bay - 0.3, 1, shop);
    } else if (windows === 'stall') {
      pane(g, bay - 0.14, 1.7, on('kyotoStall'), x, 1.55, 0.05);
      soft(g, bay - 0.1, 0.62, 0.3, timber, x, 0.36, 0.14, 0.02);
      if (chance(0.5)) noren(g, x, 2.22, bay - 0.2, 0.55, shop, 0.26);
    } else {
      lattice(g, x, 1.45, bay - 0.18, 2, timber, 0.17);
      if (chance(0.4)) bambooSkirt(g, x, bay - 0.2);
    }
    pool(g, bay * 1.5, 2.6, x, 1.1, 0.42, '#ff9a3c', 0.02);
  }
  for (let i = 0; i <= bays; i++) box(g, 0.15, 2.6, 0.18, timber, -wide / 2 + bay * i, 1.4, 0.08);
  box(g, wide + 0.1, 0.2, 0.24, timber, 0, 2.62, 0.1);
  const count = Math.round(wide / pick([0.7, 1, 1.4])), red = chance(0.5);
  for (let i = 0; i < count; i++) paperLamp(g, -wide / 2 + (i + 0.5) * wide / count, 2.22, 0.82, 0.15, red);
}

function doorstep(g, wide) {
  const clutter = [
    (x) => { bench(g, x, 0.95); if (chance(0.6)) parasol(g, x + 0.5, 0.9); },
    (x) => standingLamp(g, x, 0, 0.75),
    (x) => { planter(g, x - 0.3, 0.6); planter(g, x + 0.3, 0.7); },
    (x) => { barrel(g, x - 0.34, 0, 0.6); barrel(g, x + 0.34, 0, 0.6); barrel(g, x, 0.6, 0.6); },
    (x) => planter(g, x, 0.6),
  ];
  for (let x = -wide / 2 + 0.7; x < wide / 2 - 0.4; x += rand(1.7, 2.6)) pick(clutter)(x);
}

function townhouse(g, side, z, width) {
  const timber = wood(pick(timbers)), plaster = on('plaster', pick(plasters)), shop = pick(shops);
  const wide = width - 0.16, storeys = pick([1, 1, 2]), top = 3.4 + storeys * 1.95, lot = group(g, 0, 0, z);
  box(lot, 7, top, wide, timber, side * (FRONT + 3.5), top / 2, 0);
  const face = group(lot, side * FRONT, 0, 0);
  face.rotation.y = -side * Math.PI / 2;
  box(face, wide + 0.1, 0.24, 0.24, granite, 0, 0.12, 0.05);
  groundFloor(face, wide, timber, shop);
  tiledSlope(face, wide + 0.24, 1.2, 0.55, 0, 2.76, 1.05);
  drips(face, wide, 2.7, 1.08);
  for (let i = 0; i < storeys; i++) upperStorey(face, wide, 4.3 + i * 1.95, timber, plaster);
  if (chance(0.5)) board(face, shop[0], 1.9, 0.52, pick([-1, 1]) * wide * 0.22, 3.4, 0.95);
  gabledRoof(face, wide + 0.3, 8.8, rand(1.8, 2.6), 0, top, -3.4);
  hangingSign(lot, side, side * (FRONT - 0.72), 3.95, wide / 2 - 0.5, shop[0], chance(0.4));
  if (chance(0.6)) hangingSign(lot, side, side * (FRONT - 0.72), 4.1 + storeys * 0.5, -wide * 0.12, pick(shops)[0], chance(0.6));
  doorstep(face, wide);
}

function garden(g, side, z, width) {
  const lot = group(g, 0, 0, z);
  box(lot, 0.2, 2.1, width, wood('#7a4c38'), side * 7.3, 1.05, 0);
  const cap = group(lot, side * 7.3, 2.05, 0);
  cap.rotation.y = Math.PI / 2;
  gabledRoof(cap, width, 0.8, 0.28, 0, 0, 0);
  cyl(lot, 0.75, 0.85, 0.16, on('kyotoMoss'), side * 5.7, 0.08, 0, 18);
  maple(lot, side * 5.7, 0.1, 0, { scale: 1.15 });
  bush(lot, side * 6.5, 0.35, width / 2 - 0.7, 0.7);
  bush(lot, side * 6.6, 0.35, -width / 2 + 0.6, 0.6, tones.scarlet);
  for (let i = 0; i < 6; i++) bamboo(lot, side, rand(7.7, 9.5), rand(-width / 2, width / 2));
  box(lot, 0.2, 6, width, wood('#4a3028'), side * 11, 3, 0);
  standingLamp(lot, side * 5, 0, 1);
}

export function teaStreet(g, side) {
  const lots = layOut('P', { P: [['m', 'g', 's', 's', 'P'], ['s', 'm', 'g', 'm', 'P'], ['m', 's', 'g', 's'], ['s', 'g', 'l', 's']] }, { g: 3.2, s: 5, m: 6.4, l: 8 }, CHUNK);
  const stretch = CHUNK / lots.reduce((sum, { length }) => sum + length, 0);
  pane(g, 3.6, CHUNK, on('kyotoCobble', '#8c8084'), side * 5.7, 0.004, 0).rotation.x = -Math.PI / 2;
  box(g, 20, 0.1, CHUNK, on('kyotoCobble', '#8a8080'), side * 17.5, 0.05, 0);
  for (const { symbol, at, length } of lots) (symbol === 'g' ? garden : townhouse)(g, side, CHUNK / 2 - at * stretch, length * stretch);
  litter(g, side * 4.8, 0.012, 0, 1.8, CHUNK, 70);
}
