import { pick, chance } from '../art/random.js';

export const CLEAR = '___';

const sections = {
  cruise: {
    tempo: 1, gap: 1.2, coins: 1,
    routes: [['L..', '..F', '.H.', 'F..', '..L'], ['.F.', 'H..', '..H', '.L.', 'F..']],
  },
  traffic: {
    tempo: 1, gap: 1.15, coins: 0.6, label: 'TRAFFIC!',
    routes: [['F..', 'M..', '..F', '.FF', '..M', 'F.F'], ['.M.', 'F.F', 'M.L', '..F', 'H.M', '.F.']],
  },
  slalom: {
    tempo: 1.05, gap: 0.95, coins: 0.8, label: 'SLALOM!',
    routes: [['FF.', 'F.F', '.FF', 'F.F', 'FF.', '.FF', 'F.F'], ['F.F', 'FF.', 'F.F', '.FF', 'FF.', 'F.F']],
  },
  rhythm: {
    tempo: 0.95, gap: 1, coins: 0.8, label: 'JUMP & SLIDE!',
    routes: [['LLL', 'HHH', 'LLL', 'LLL', 'HHH', 'LHL', 'HHH'], ['HHH', 'LLL', 'HLH', 'LLL', 'HHH', 'LLL']],
  },
  oncoming: {
    tempo: 0.95, gap: 1.15, coins: 0.5, label: 'ONCOMING!',
    routes: [[CLEAR, 'O..', '.O.', 'O.O', '..O', 'OO.', '.OO'], [CLEAR, '.O.', 'O.O', 'O..', '.OO', '.O.', 'O.O']],
  },
  rush: {
    tempo: 1.35, gap: 1.15, coins: 0.9, label: 'RUSH!',
    routes: [['.L.', 'F.F', 'HHH', '.F.', 'LLL', 'F..', '.FF'], ['F.F', 'LLL', '.F.', 'H.H', 'FF.', 'LLL', 'F.F']],
  },
  breather: { tempo: 0.85, gap: 0.62, coins: 1, power: true, routes: [['...', '...', '...', '...', '...']] },
};

const shuffled = (list) => [...list].sort(() => Math.random() - 0.5);
const mirrored = (row) => [...row].reverse().join('');

let playlist = [];
let current;
let rows = [];

function nextSection() {
  if (!playlist.length) {
    const [first, second, third] = shuffled(['traffic', 'slalom', 'rhythm', 'oncoming']);
    playlist = [first, second, 'breather', third, 'rush', 'breather', 'cruise'];
  }
  current = sections[playlist.shift()];
  const route = pick(current.routes);
  rows = chance(0.5) ? route.map(mirrored) : [...route];
}

export function resetPacing() {
  playlist = ['cruise'];
  rows = [];
}

export function nextRow() {
  const starting = !rows.length;
  if (starting) nextSection();
  return { row: rows.shift(), section: current, starting, power: current.power ? rows.length === 2 : chance(0.07) };
}
