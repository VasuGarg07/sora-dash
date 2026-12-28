import { soft } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, chance } from '../../art/random.js';
import { layOut } from '../../flora/grammar.js';
import { cherry, hedge, shrub, pottedPine, grassTuft, ivy, fallenPetals } from '../../flora/plants.js';
import { vendingMachine, bicycle, menuBoard } from './street.js';
import { CHUNK, ROAD_HALF } from '../../config.js';

const KERB = 4.95, WALL = 6.6, PAVEMENT = 0.16;

const kerbRules = {
  K: [['T', '_', 'K'], ['T', 'h', 'T', '_', 'K'], ['h', '_', 'T', 'K'], ['T', '_', 'H', '_', 'K']],
};
const kerbLengths = { T: 4.6, H: 3.4, h: 2.2, _: 1.8 };

const wallRules = {
  W: [['D', '_', 'W'], ['P', 'D', '_', 'W'], ['i', '_', 'D', 'W'], ['P', 'P', '_', 'i', 'W']],
  D: [['V'], ['B', 'P'], ['M'], ['B', 'B'], ['P', 'M']],
};
const wallLengths = { V: 1.4, B: 0.9, P: 0.8, M: 1.1, i: 1.2, _: 1.7 };

const plantKerb = {
  T(g, side, z) {
    soft(g, 1.25, 0.24, 1.35, on('concrete', '#c4bdb4'), side * KERB, 0.2, z, 0.04);
    soft(g, 1.02, 0.06, 1.12, '#3b2c22', side * KERB, 0.32, z, 0.02);
    cherry(g, side * KERB, 0.28, z);
    for (let i = 0; i < 5; i++) grassTuft(g, side * KERB + rand(-0.45, 0.45), 0.34, z + rand(-0.5, 0.5));
    fallenPetals(g, side * KERB, PAVEMENT + 0.03, z, 1.6, 4, 26);
    fallenPetals(g, side * (ROAD_HALF - 0.45), 0.015, z, 0.7, 4.4, 26);
  },
  H: (g, side, z) => hedge(g, side * KERB, z, 3),
  h: (g, side, z) => hedge(g, side * KERB, z, 1.9),
};

const plantWall = {
  V: vendingMachine,
  B: bicycle,
  M: menuBoard,
  P(g, side, z) {
    if (chance(0.5)) return pottedPine(g, side * WALL, PAVEMENT, z);
    soft(g, 0.5, 0.36, 0.6, on('concrete', '#b87a5e'), side * WALL, 0.34, z, 0.05);
    shrub(g, side * WALL, 0.66, z, 0.42);
  },
  i: (g, side, z) => ivy(g, side, side * 7.02, z, rand(3.5, 9)),
};

const overlaps = (item, z, gaps) => gaps.some((gap) => Math.abs(gap - z) < item.length / 2 + 0.35);

const POSTS = [0, 1, 8];

export function plantSide(g, side, { kerb = kerbRules, wall = wallRules }) {
  for (const item of layOut('K', kerb, kerbLengths, CHUNK)) {
    const z = CHUNK / 2 - item.at;
    const room = item.symbol === 'T' ? { length: 1.4 } : item;
    if (!overlaps(room, z, POSTS)) plantKerb[item.symbol]?.(g, side, z);
  }
  for (const item of layOut('W', { ...wallRules, ...wall }, wallLengths, CHUNK)) plantWall[item.symbol]?.(g, side, CHUNK / 2 - item.at);
  for (let i = 0; i < 16; i++) grassTuft(g, side * (chance(0.5) ? ROAD_HALF + 0.26 : 6.98), PAVEMENT, rand(-12, 12));
}
