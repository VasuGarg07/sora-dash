import { box, cyl, group, pane } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { grassTuft } from '../../flora/plants.js';
import { layOut } from '../../flora/grammar.js';
import { bicycle, vendingMachine } from '../tokyo/street.js';
import { pick, rand, chance } from '../../art/random.js';
import { bougainvillea, hibiscus, banana, jungle, shadeTree, scatter, planter } from './plants.js';
import { ryukyuHouse, villa, coralWall, gatePost } from './houses.js';
import { shore, rocks, parasol, boardRack, sabani, beachHut, toys } from './beach.js';
import { shopFront, fruitStall } from './shops.js';
import { quay, fishingBoat, netPile, fishCrates, dryingNets, lighthouse, catchSign } from './harbour.js';
import { coconutPalm } from './palms.js';
import { floatString } from './canopy.js';
import { sandy, timber } from './materials.js';
import { CHUNK } from '../../config.js';

function facing(g, side, front, z) {
  const lot = group(g, side * front, 0.12, z);
  lot.rotation.y = -side * Math.PI / 2;
  return lot;
}

function land(g, side, to) {
  box(g, to - 7, 1.6, CHUNK, on('concrete', '#c4b890'), side * (7 + to) / 2, -0.68, 0);
  pane(g, to - 9, CHUNK, on('matte', '#6c9c3c'), side * (9 + to) / 2, 0.13, 0).rotation.x = -Math.PI / 2;
  pane(g, 2.2, CHUNK, sandy, side * 8.1, 0.14, 0).rotation.x = -Math.PI / 2;
}

function plots(g, side, lengths, rules, raise) {
  const lots = layOut('P', { P: rules }, lengths, CHUNK), used = lots.reduce((sum, { length }) => sum + length, 0);
  for (const { symbol, at, length } of lots) raise(symbol, CHUNK / 2 - at * CHUNK / used, length * CHUNK / used);
}

const roadsidePalms = (g, side) => {
  for (const z of [-7.5, 3.8]) {
    coconutPalm(g, side * 5.3, 0.1, z + rand(-0.6, 0.6));
    hibiscus(g, side * 5.3, 0.5, z, 0.5);
  }
};

function guestHouses(g, side) {
  land(g, side, 34);
  plots(g, side, { s: 7, l: 9, g: 4 }, [['l', 'g', 'l'], ['s', 'g', 's', 'g'], ['s', 'l', 's']], (symbol, z, width) => {
    if (symbol === 'g') {
      rocks(g, side * 10.5, 0.1, z, 1.5, 9);
      bougainvillea(g, side * 9.4, 0.4, z, 1.1);
      return banana(g, side * 12.5, 0.1, z);
    }
    villa(facing(g, side, 8.8, z), width - 0.8, 6.5);
    planter(g, side * 7.5, z, width * 0.5);
    if (chance(0.6)) bougainvillea(g, side * 7.9, 0.2, z + side * width * 0.4, 0.9);
  });
  jungle(g, side, 19, 25, 7);
  roadsidePalms(g, side);
  bicycle(g, side, pick([-2.5, 9]));
}

function beach(g, side) {
  shore(g, 4.95);
  floatString(g, [6.9, 3, -12], [6.9, 3, 0], 0.4, 10);
  floatString(g, [6.9, 3, 0], [6.9, 3, 12], 0.4, 10);
  for (const z of [-12, 0]) cyl(g, 0.05, 0.07, 3.2, timber('#a87444'), 6.9, 1.5, z, 8);
  for (const z of [-7, 4.6]) coconutPalm(g, side * rand(5.3, 6), 0.05, z + rand(-1.5, 1.5));
  const spots = [-9, -1.5, 7].sort(() => Math.random() - 0.5);
  parasol(g, rand(6.7, 7), 0.08, spots[0]);
  pick([
    () => beachHut(g, 7.9, -0.05, spots[1]),
    () => boardRack(g, 6.6, 0.1, spots[1], -0.9),
    () => sabani(g, 8.3, 0.12, spots[1], rand(0.4, 1)),
  ])();
  if (chance(0.6)) parasol(g, rand(6.7, 7), 0.08, spots[2]);
  else toys(g, 6.5, 0.18, spots[2]);
  if (chance(0.5)) rocks(g, rand(14, 20), -0.5, rand(-6, 6), 1.6, 6);
  for (let i = 0; i < 16; i++) grassTuft(g, rand(5, 5.8), 0.19, rand(-11.5, 11.5));
  hibiscus(g, 5.4, 0.5, 10, 0.5);
}

function villageLane(g, side) {
  land(g, side, 32);
  pane(g, 2.2, CHUNK, sandy, side * 5.2, 0.17, 0).rotation.x = -Math.PI / 2;
  const wall = 6.3;
  plots(g, side, { h: 12, t: 5.5 }, [['h', 'h'], ['h', 't', 'h']], (symbol, z, width) => {
    const from = z - width / 2, to = z + width / 2;
    if (symbol === 't') {
      coralWall(g, side * wall, from, to, 1.35, side);
      shadeTree(g, side * 8.6, 0.1, z, 1.15);
      return bougainvillea(g, side * (wall + 0.5), 0.7, z + rand(-1, 1), 1.2);
    }
    const gate = z + side * width * 0.12;
    coralWall(g, side * wall, from, gate - 1.35, 1.3, side);
    coralWall(g, side * wall, gate + 1.35, to, 1.3, side);
    for (const s of [-1, 1]) gatePost(g, side * wall, gate + s * 1.1, side);
    box(g, 3, 0.05, 1.7, sandy, side * 7.6, 0.17, gate);
    ryukyuHouse(facing(g, side, 9.6, z), width - 1.6, 6.4);
    bougainvillea(g, side * (wall + 0.45), 0.8, pick([from + 1.6, to - 1.6]), 1);
    hibiscus(g, side * 7.4, 0.9, gate + 2.6, 0.7);
    banana(g, side * 7.9, 0.1, gate - 2.7);
    shadeTree(g, side * 17.4, 0.1, z + 2, 1.35);
  });
  for (const z of [-9.5, -4, 5.6, 10.5]) if (chance(0.7)) hibiscus(g, side * 5.6, 0.42, z, 0.45);
  scatter(g, side * 5.2, 0, 1.8, CHUNK - 1, 70);
  scatter(g, side * 3.5, 0, 0.7, CHUNK - 1, 26, 0.02);
  for (let i = 0; i < 14; i++) grassTuft(g, side * rand(5.7, 6), 0.16, rand(-11.5, 11.5));
}

function shopStrip(g, side) {
  land(g, side, 34);
  plots(g, side, { s: 6.6, l: 8.6 }, [['s', 's', 'l'], ['l', 's', 's'], ['l', 'l', 's']], (symbol, z, width) =>
    villa(facing(g, side, 8.7, z), width - 0.35, 7, { shop: shopFront }));
  const spots = [-9.5, -4.5, 4, 10].sort(() => Math.random() - 0.5);
  boardRack(g, side * 6, 0.15, spots[0], -side * 1.45);
  fruitStall(g, side * 6, 0.15, spots[1], -side * 1.35);
  vendingMachine(g, side, spots[2]);
  bicycle(g, side, spots[2] - 1.2);
  hibiscus(g, side * 5.4, 0.45, spots[3], 0.55);
  coconutPalm(g, side * 5.2, 0.1, -7);
  jungle(g, side, 20, 25, 6);
}

function harbour(g, side) {
  quay(g);
  for (const z of [-12, 0]) {
    cyl(g, 0.05, 0.07, 3.2, timber('#a87444'), 9.9, 1.6, z, 8);
    floatString(g, [9.9, 3.2, z], [9.9, 3.2, z + 12], 0.4, 11);
  }
  const start = pick([-5.5, 5.5]);
  fishingBoat(g, 13.2, start);
  fishingBoat(g, rand(17.5, 19), -start * 0.7);
  const spots = [-9.6, -4.4, 4.6, 9.4].sort(() => Math.random() - 0.5);
  if (chance(0.35)) lighthouse(g, 31, 0);
  dryingNets(g, 8.6, spots[0]);
  fishCrates(g, 7.6, 0.15, spots[1] + 1);
  netPile(g, 8.4, 0.15, spots[2], 1);
  catchSign(g, 7.6, spots[3]);
  coconutPalm(g, side * 5.3, 0.1, pick([-7, 4]));
}

export default [
  { name: 'beach road', wet: 0.65, buildSide: (g, side) => (side < 0 ? guestHouses : beach)(g, side) },
  { name: 'village lane', wet: 0.6, buildSide: villageLane },
  { name: 'harbour', wet: 0.85, buildSide: (g, side) => (side < 0 ? shopStrip : harbour)(g, side) },
];
