import { box, soft } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { leafCards } from '../../flora/leaves.js';
import { rand, pick } from '../../art/random.js';
import { land, ribbon, hillFrom, bend } from './land.js';
import { grassy, wildflowers, ferns, tree, cedar, woods, hydrangea, sunflowers, fireflies, standing, bush } from './plants.js';
import { rock } from './road.js';
import { thatched, storehouse, watermill, carpStreamers, hut } from './houses.js';
import { scarecrow, egret, torii, smallShrine, stoneLantern, jizo, redBridge, woodenRail, dryingRack, vegetables, farmStall, woodPile } from './props.js';
import { platform, railway, train, railCrossing } from './station.js';

const turf = on('shirakawaMeadow', '#e4f0c4');
const riceTones = ['#56a828', '#74c236', '#3f8f24'];

function paddy(g, side, from, to, base, level, index) {
  ribbon(g, side, turf, [[from, base - 0.05], [from + 0.45, level + 0.16], [from + 0.95, level + 0.16], [from + 1.1, level - 0.05]], index);
  ribbon(g, side, on('shirakawaPaddy'), [[from + 1, level], [to + 0.7, level]], index);
  for (const end of [-1, 1]) box(g, to - from + 0.3, level + 0.16, 0.5, turf, side * ((from + to) / 2 + 0.45 + bend(12, index)), (level + 0.16) / 2, end * 11.75);
  const rice = [], tufts = [];
  for (let d = from + 1.55; d < to + 0.1; d += 0.95) for (let z = -11.2; z < 11.3; z += 0.42) for (let k = 0; k < 2; k++)
    rice.push(standing(side * (d + bend(z, index) + rand(-0.05, 0.05)), level, z + rand(-0.05, 0.05), rand(0.19, 0.27), pick(riceTones)));
  for (let i = 0; i < 170; i++) {
    const z = rand(-12, 12), in_ = rand(0, 1);
    tufts.push(standing(side * (from + in_ + bend(z, index)), base + (level + 0.12 - base) * Math.min(1, in_ / 0.45), z, rand(0.1, 0.24), pick(['#6fae38', '#8cc648', '#a4d458'])));
  }
  leafCards(g, 'shirakawaRice', rice);
  leafCards(g, 'shirakawaBlades', tufts);
}

const mountainSteps = [0.1, 1.15, 2.4, 3.8, 5.3], valleySteps = [0.1, 0.1, 0.1, 0.5, 1, 1.6];

function terraces(g, side, variant) {
  const steps = side < 0 ? mountainSteps : valleySteps, deep = side < 0 ? 5.2 : 6.4;
  land(g, side);
  steps.forEach((level, i) => paddy(g, side, 6.5 + i * deep, 6.5 + (i + 1) * deep, i ? steps[i - 1] : 0, level, i));
  woods(g, side, 6.5 + steps.length * deep + 2.5);
  const second = 6.5 + deep + 0.7;
  scarecrow(g, side * 9.6, 0.1, rand(-8, 6));
  if (variant === 0 && side > 0) {
    dryingRack(g, side * (second + 2), 0, 6);
    tree(g, side * (second + 5), 0.1, 6);
  } else if (variant === 0) {
    const y = steps[2] + 0.16, x = side * (6.5 + 2 * deep + 2.2);
    soft(g, 4.6, y + 0.3, 7, turf, x + side, y / 2, -3, 0.2);
    smallShrine(g, x + side * 0.4, y + 0.25, -4.4, -side * 0.35);
    tree(g, x + side * 2, y, -6, { step: 0.85, cards: 900 });
  } else if (variant === 1) {
    hut(g, side * (second + 1.4), steps[1], 3);
    scarecrow(g, side * (second + 4), steps[1], -5);
  } else tree(g, side * (second + 0.4), steps[1], -6, { step: 0.8, cards: 850 });
  for (let i = 0; i < 3; i++) egret(g, side * rand(8, 11.4), 0.1, rand(-10, 10));
  wildflowers(g, side, [5.3, 6.6], 45);
  fireflies(g, side, [6, 14], 16);
}

function village(g, side, variant) {
  land(g, side);
  woods(g, side, hillFrom(side) + 1.5);
  grassy(g, side, [6, 24], 900);
  wildflowers(g, side, [5.4, 7], 40);
  wildflowers(g, side, [7, 22], 110);
  if (variant === 0) {
    thatched(g, side * 13.6, -4.6, { tone: '#e0cc9c' });
    vegetables(g, side, 7.4, 6, 5, 7);
    dryingRack(g, side * 15, 6.5, 6);
    carpStreamers(g, side * 7.3, 0.9);
    tree(g, side * 21, 0, 5, { step: 0.95 });
  } else if (variant === 1) {
    if (side < 0) watermill(g, side);
    else {
      thatched(g, side * 12.4, -4.4, { width: 7, length: 7, rise: 6.2, tone: '#d4c094' });
      vegetables(g, side, 7.2, 6.4, 4, 6);
      woodPile(g, side * 7.7, -4.6, 4);
    }
    storehouse(g, side * 19.5, -3);
    farmStall(g, side, side < 0 ? -9 : 9.4);
    tree(g, side * (side < 0 ? 18 : 14.5), 0, 7.5, { step: 0.85, cards: 950 });
  } else {
    thatched(g, side * 14, 4.4, { width: 9, rise: 8.2, tone: '#e8d4a4' });
    storehouse(g, side * 8.9, -5.6);
    dryingRack(g, side * 12.6, -6.2, 5);
    vegetables(g, side, 15.4, -6.4, 4, 6.5);
    tree(g, side * 21.5, 0, -7, { step: 0.95 });
  }
  thatched(g, side * 27, rand(-5, 5), { width: 7.4, length: 7, rise: 6.6 });
  for (const z of [-10.4, 10.9, -1.6]) hydrangea(g, side * 6.3, 0, z + rand(-0.4, 0.4));
  fireflies(g, side, [6, 14], 8);
}

function stream(g, side) {
  ribbon(g, side, on('shirakawaStream'), [[7.7, 0.1], [11.6, 0.1]], 1);
  for (let i = 0; i < 60; i++) {
    const z = rand(-12, 12), bank = i % 2 ? 7.55 : 11.7;
    rock(g, side * (bank + bend(z, 1) + rand(-0.3, 0.3)), 0.08, z, rand(0.2, 0.52));
  }
  for (let i = 0; i < 6; i++) {
    const z = rand(-11, 11);
    rock(g, side * (9.6 + bend(z, 1) + rand(-1, 1)), 0.05, z, rand(0.25, 0.5), false);
  }
}

function forest(g, side, variant) {
  const wet = side > 0, near = wet ? 13.6 : 8.4;
  land(g, side, '#a8bc84');
  if (wet) stream(g, side);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++)
    cedar(g, side * (near + row * 5 + rand(-0.9, 0.9)), 0, -12 + (i + rand(0.25, 0.75)) * 6, rand(13, 18), row < 2 ? 900 : 260);
  woods(g, side, Math.max(near + 19, hillFrom(side)));
  ferns(g, side, wet ? [12, 22] : [6.4, 20], 520);
  ferns(g, side, [5.4, 7], 70);
  grassy(g, side, [6, 20], 420);
  if (wet) woodenRail(g, side);
  for (const z of wet ? [-6] : [-8, 0, 8]) stoneLantern(g, side * 6.1, 0, z);
  if (wet && variant === 0) redBridge(g, side, 2);
  if (!wet && variant === 1) {
    torii(g, side * 7.2, 0, 4, 1.25, side * 0.9);
    jizo(g, side * 6.2, 2);
  }
  if (!wet && variant === 2) for (let i = 0; i < 4; i++) jizo(g, side * 6.2, 3 + i * 0.75);
  for (let i = 0; i < 9; i++) rock(g, side * (wet ? rand(12.4, 18) : rand(6.4, 13)), 0.05, rand(-11, 11), rand(0.25, 0.7), true);
  for (let i = 0; i < 7; i++) bush(g, side * (near + rand(-1.4, 6)), 0, rand(-11, 11), rand(0.6, 1.1));
  fireflies(g, side, [5.5, 14], 34);
}

function summerFields(g, side, variant) {
  land(g, side);
  woods(g, side, hillFrom(side) + 1.5);
  wildflowers(g, side, [5.3, 6.7], 60);
  grassy(g, side, [5.8, 14], 420);
  if (side < 0) {
    sunflowers(g, side, [6.9, 21]);
    if (variant === 1) hut(g, side * 23, 0, -4);
    return fireflies(g, side, [6, 12], 8);
  }
  railway(g, side);
  if (variant === 0) {
    platform(g, side);
    train(g, side);
  } else {
    wildflowers(g, side, [7, 9.8], 130);
    if (variant === 1) railCrossing(g, side, 2);
    else tree(g, side * 8, 0, -5, { step: 0.8, cards: 900 });
  }
  sunflowers(g, side, [15, 28]);
  fireflies(g, side, [6, 12], 8);
}

const made = new Map();
const district = (name, wet, build) => ({
  name, wet,
  buildSide(g, side) {
    const key = name + side, variant = (made.get(key) ?? 0) % 3;
    made.set(key, variant + 1);
    build(g, side, variant);
  },
});

export default [
  district('RICE TERRACES', 0.12, terraces),
  district('THATCHED VILLAGE', 0.08, village),
  district('CEDAR ROAD', 0.3, forest),
  district('SUNFLOWER HALT', 0.08, summerFields),
];
