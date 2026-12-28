import { paintHorizon } from './sky.js';
import { ground } from '../tokyo/ground.js';
import { obstacles } from '../tokyo/obstacles.js';
import { utilityPole } from '../tokyo/buildings.js';
import { house } from '../tokyo/towers.js';
import { bicycle, vendingMachine } from '../tokyo/street.js';
import { palm } from '../../flora/palm.js';
import { hedge, grassTuft, pottedPine } from '../../flora/plants.js';
import { box, soft, cyl, group, pane } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { layOut } from '../../flora/grammar.js';
import { pick, rand } from '../../art/random.js';
import { CHUNK } from '../../config.js';

const style = {
  walls: [on('plaster', '#fbf3e4'), on('plaster', '#f4e2c4'), on('plaster', '#dcebea')],
  roofs: [on('metalPlate', '#d8623c'), on('metalPlate', '#c4552f')],
};

const road = (crossing) => (g) => {
  ground(g, crossing, [-1]);
  utilityPole(g, -1);
};

function town(g, side) {
  const lots = layOut('P', { P: [['m', 'l', 'P'], ['s', 'm', 'P'], ['l', 's', 'P']] }, { s: 6.4, m: 7.6, l: 9.2 }, CHUNK);
  const stretch = CHUNK / lots.reduce((sum, { length }) => sum + length, 0);
  for (const { at, length } of lots) house(g, side, 12 - at * stretch, length * stretch - 0.3, style);
  for (const z of [-7.5, 3.5]) palm(g, side * 5, 0.1, z);
  hedge(g, side * 4.95, -2.5, 2.4);
  pottedPine(g, side * 6.6, 0.16, 0.5);
  pick([vendingMachine, bicycle])(g, side, -10);
}

function parasol(g, x, z) {
  const spot = group(g, x, -0.2, z), color = pick(['#e8443c', '#f0a020', '#1f8fc4', '#e85a8c']);
  spot.rotation.z = rand(-0.12, 0.12);
  cyl(spot, 0.035, 0.035, 2.4, on('metal', '#e8e8e8'), 0, 1.1, 0, 10);
  for (let i = 0; i < 8; i++) {
    const slice = group(spot, 0, 2.2, 0);
    slice.rotation.y = i * Math.PI / 4;
    const cloth = box(slice, 1.3, 0.03, 0.98, on('fabric', i % 2 ? '#f8f4ea' : color), 0.62, -0.2, 0);
    cloth.rotation.z = -0.36;
  }
  soft(spot, 0.7, 0.06, 1.8, on('fabric', color), 1.1, 0.12, 0.2, 0.02);
}

function beach(g, side) {
  soft(g, 0.3, 0.34, CHUNK - 0.04, on('concrete', '#efe9dc'), side * 7.15, 0.3, 0, 0.03);
  const sand = pane(g, 12, CHUNK, on('plaster', '#f6dfb0'), side * 13.2, -0.95, 0);
  sand.rotation.set(-Math.PI / 2, 0.19, 0);
  for (const z of [-7, 5]) palm(g, side * rand(7.8, 8.6), 0, z + rand(-1.5, 1.5));
  parasol(g, side * rand(8.8, 9.4), rand(-3, 1));
  for (let i = 0; i < 14; i++) grassTuft(g, side * rand(7.5, 8.6), 0, rand(-11.5, 11.5));
}

export default {
  subtitle: 'OKINAWA SEA BREEZE',
  sea: { shallow: '#44d4ce', deep: '#007cad' },
  weathers: [{ odds: 1, kind: 'petals', color: '#ff9fb4', count: 80 }],
  paintHorizon,
  roads: [road(false), road(false), road(true)],
  districts: [{ name: 'coast', wet: 0.12, buildSide: (g, side) => (side < 0 ? town : beach)(g, side) }],
  obstacles,
};
