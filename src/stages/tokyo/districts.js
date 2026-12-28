import { layOut } from '../../flora/grammar.js';
import { building } from './buildings.js';
import { officeTower, house, alley } from './towers.js';
import { plantSide } from './planting.js';
import { on } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import { CHUNK } from '../../config.js';

const lots = { a: 2.4, s: 6.4, m: 7.6, l: 9.2 };

const shopping = { floors: [2, 2, 3, 3, 4], shops: 0.96, balconies: 0.4, signs: 1 };
const neon = {
  floors: [4, 5, 6, 7, 8], shops: 0.9, balconies: 0.08, signs: 3,
  walls: [on('tiles', '#8a8c98'), on('panels', '#9a94a8'), on('concrete', '#c4bcc4'), on('tiles', '#a87c88')],
};

const districts = [
  {
    name: 'SHOPPING STREET',
    wet: 0.55,
    plots: { P: [['m', 's', 'a', 'P'], ['s', 'm', 'l', 'P'], ['l', 'm', 's'], ['m', 'a', 'm', 's']] },
    raise: (g, side, z, width) => building(g, side, z, width, shopping),
  },
  {
    name: 'NEON STRIP',
    wet: 1,
    plots: { P: [['s', 's', 'a', 'P'], ['m', 'a', 's', 'P'], ['s', 'm', 's', 'P'], ['m', 'm', 'a']] },
    raise: (g, side, z, width) => building(g, side, z, width, neon),
    kerb: { K: [['T', '_', '_', 'h', 'K'], ['h', '_', 'h', '_', '_', 'K'], ['_', 'T', '_', '_', 'K']] },
  },
  {
    name: 'QUIET STREETS',
    wet: 0.4,
    plots: { P: [['m', 'l', 'P'], ['s', 'm', 'P'], ['l', 's', 'P'], ['m', 'm', 'P']] },
    raise: house,
    kerb: { K: [['T', 'T', 'K'], ['T', 'h', 'T', 'K'], ['T', 'H', 'K']] },
    wall: { W: [['B', '_', '_', 'P', '_', 'W'], ['P', '_', '_', 'V', '_', '_', 'W'], ['_', '_', 'P', 'P', 'W']] },
  },
  {
    name: 'GLASS TOWERS',
    wet: 0.6,
    plots: { P: [['l', 'l', 'P'], ['m', 'l', 's'], ['l', 'm', 's']] },
    raise: officeTower,
    kerb: { K: [['T', 'H', '_', 'K'], ['H', 'T', 'T', '_', 'K'], ['T', 'h', 'T', '_', 'K']] },
    wall: { W: [['P', '_', '_', 'P', '_', '_', 'W'], ['_', 'P', '_', '_', 'B', 'B', '_', 'W']] },
  },
];

function buildSide(district, g, side) {
  let plots = layOut('P', district.plots, lots, CHUNK);
  const used = plots.reduce((sum, { length }) => sum + length, 0), stretch = CHUNK / used;
  for (const { symbol, at, length } of plots) {
    const z = CHUNK / 2 - at * stretch, width = length * stretch;
    if (symbol === 'a') alley(g, side, z, width);
    else district.raise(g, side, z, width - rand(0.1, 0.4));
  }
  plantSide(g, side, district);
}

export default districts.map((district) => ({ ...district, buildSide: (g, side) => buildSide(district, g, side) }));
