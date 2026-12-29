import { box, soft } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { leafCards } from './foliage.js';
import { rand, pick } from '../../art/random.js';
import { land, ribbon, hillFrom, bend } from './land.js';
import { grassy, wildflowers, ferns, tree, cedar, woods, hydrangea, sunflowers, fireflies, standing, bush, turf, overhang } from './plants.js';
import { rock } from './road.js';
import { gateway, fieldLantern } from './festive.js';
import { thatched, storehouse, watermill, carpStreamers, hut } from './houses.js';
import { scarecrow, egret, torii, smallShrine, stoneLantern, jizo, redBridge, woodenRail, dryingRack, vegetables, farmStall, woodPile } from './props.js';
import { platform, railway, train, railCrossing } from './station.js';

const bank = on('shirakawaMeadow', '#e4f0c4');
const riceTones = ['#7cb648', '#94c654', '#68a03c'];

function paddy(g, side, from, to, base, level, index) {
  ribbon(g, side, bank, [...(index ? [] : [[from - 1.15, 0.055]]), [from, index ? base - 0.05 : 0.055], [from + 0.3, level + 0.13], [from + 0.6, level + 0.13], [from + 0.85, level - 0.05]], index);
  ribbon(g, side, on('shirakawaPaddy'), [[from + 0.75, level], [to + 0.7, level]], index);
  if (level) for (const end of [-1, 1]) box(g, to - from, level - 0.04, 0.1, bank, side * ((from + to) / 2 + 0.6 + bend(12, index)), level / 2 - 0.03, end * 11.94);
  const rice = [], tufts = [];
  for (let d = from + (index ? 1.7 : 3.4); d < to + 0.1; d += 1.15) for (let z = -11.75; z < 12; z += 0.5) for (let k = 0; k < 1; k++)
    rice.push(standing(side * (d + bend(z, index) + rand(-0.03, 0.03)), level, z + rand(-0.03, 0.03), rand(0.15, 0.21), pick(riceTones)));
  for (let i = 0; i < 190; i++) {
    const z = rand(-12, 12), in_ = rand(0, 0.62);
    tufts.push(standing(side * (from + in_ + bend(z, index)), base + (level + 0.12 - base) * Math.min(1, in_ / 0.3), z, rand(0.08, 0.17), turf()));
  }
  leafCards(g, 'shirakawaRice', rice);
  leafCards(g, 'shirakawaTurf', tufts);
}

const mountainSteps = [0, 0.5, 1.1, 1.8, 2.6], valleySteps = [0, 0, 0, 0.3, 0.6, 1];

function terraces(g, side, variant) {
  const steps = side < 0 ? mountainSteps : valleySteps, deep = side < 0 ? 6.4 : 7.4;
  land(g, side, '#ffffff', 6.5 + steps.length * deep);
  steps.forEach((level, i) => paddy(g, side, 6.5 + i * deep, 6.5 + (i + 1) * deep, i ? steps[i - 1] : 0, level, i));
  woods(g, side, 6.5 + steps.length * deep + 2.5);
  const second = 6.5 + deep + 0.7;
  scarecrow(g, side * 9.6, 0.1, rand(-8, 6));
  if (variant === 0 && side > 0) {
    dryingRack(g, side * (second + 2), 0, 6);
    tree(g, side * (second + 5), 0.1, 6);
  } else if (variant === 0) {
    const y = steps[2] + 0.16, x = side * (6.5 + 2 * deep + 2.2);
    soft(g, 4.6, y + 0.3, 7, bank, x + side, y / 2, -3, 0.2);
    smallShrine(g, x + side * 0.4, y + 0.25, -4.4, -side * 0.35);
    tree(g, x + side * 2, y, -6, { step: 0.85, cards: 900 });
  } else if (variant === 1) {
    hut(g, side * (second + 1.4), steps[1], 3);
    scarecrow(g, side * (second + 4), steps[1], -5);
  } else tree(g, side * (second + 0.4), steps[1], -6, { step: 0.8, cards: 850 });
  egret(g, side * rand(9, 12), 0, rand(-10, 10));
  if (variant === 2) overhang(g, side, 5);
  if (variant === 1) overhang(g, side, -8);
  for (const z of [-9, -1, 8]) fieldLantern(g, side, z);
  fireflies(g, side, [5.4, 15], 44);
}

function village(g, side, variant) {
  land(g, side);
  woods(g, side, hillFrom(side) + 1.5);
  grassy(g, side, [6, 24], 900);
  wildflowers(g, side, [5.4, 6.4], 34);
  if (variant === 0) {
    thatched(g, side * 11.5, -4.6, { tone: '#e0cc9c' });
    vegetables(g, side, 7.4, 6, 5, 7);
    dryingRack(g, side * 15, 6.5, 6);
    carpStreamers(g, side * 7.3, 0.9);
    tree(g, side * 21, 0, 5, { step: 0.95 });
  } else if (variant === 1) {
    if (side < 0) watermill(g, side);
    else {
      thatched(g, side * 10.8, -4.4, { width: 7, length: 7, rise: 6.2, tone: '#d4c094' });
      vegetables(g, side, 7.2, 6.4, 4, 6);
      woodPile(g, side * 7.7, -4.6, 4);
    }
    overhang(g, side, side < 0 ? 9 : 2.5);
    storehouse(g, side * 19.5, -3);
    farmStall(g, side, side < 0 ? -9 : 9.4);
    tree(g, side * (side < 0 ? 18 : 14.5), 0, 7.5, { step: 0.85, cards: 950 });
  } else {
    thatched(g, side * 11.8, 4.4, { width: 9, rise: 8.2, tone: '#e8d4a4' });
    if (side < 0) gateway(g, -11);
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
  land(g, side, '#7c9060');
  if (wet) stream(g, side);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++)
    cedar(g, side * (near + row * 5 + rand(-0.9, 0.9)), 0, -12 + (i + rand(0.25, 0.75)) * 6, rand(13, 18), row < 1 ? 850 : row < 2 ? 550 : 150);
  woods(g, side, Math.max(near + 19, hillFrom(side)), 3);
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
  wildflowers(g, side, [5.3, 6.5], 36);
  grassy(g, side, [5.8, 14], 420);
  if (side < 0) {
    sunflowers(g, side, [6.9, 21]);
    if (variant === 1) hut(g, side * 23, 0, -4);
    if (variant) overhang(g, side, variant === 1 ? 7 : -5);
    return fireflies(g, side, [6, 12], 8);
  }
  railway(g, side);
  if (variant === 0) {
    platform(g, side);
    train(g, side);
  } else {
    overhang(g, side, -7);
    if (variant === 1) railCrossing(g, side, 2);
    else tree(g, side * 8, 0, -5, { step: 0.8, cards: 700 });
  }
  sunflowers(g, side, [15, 28]);
  fireflies(g, side, [6, 12], 8);
}

const made = new Map();
const district = (name, build) => ({
  name,
  buildSide(g, side) {
    const key = name + side, variant = (made.get(key) ?? 0) % 3;
    made.set(key, variant + 1);
    build(g, side, variant);
  },
});

export default [
  district('RICE TERRACES', terraces),
  district('THATCHED VILLAGE', village),
  district('CEDAR ROAD', forest),
  district('SUNFLOWER HALT', summerFields),
];
