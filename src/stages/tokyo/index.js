import { paintHorizon } from './sky.js';
import { ground } from './ground.js';
import { utilityPole, crossWires } from './buildings.js';
import { streetLamp, trafficLight } from './street.js';
import { obstacles } from './obstacles.js';
import districts from './districts.js';

const road = (crossing, lanterns) => (g) => {
  ground(g, crossing);
  for (const side of [-1, 1]) (crossing ? trafficLight : streetLamp)(g, side, 0);
  utilityPole(g, -1);
  if (lanterns) crossWires(g);
};

export default {
  subtitle: 'TOKYO ENDLESS RUN',
  name: 'TOKYO',
  petal: '#ffc4da',
  paintHorizon,
  roads: [road(false, false), road(false, true), road(true, false)],
  districts,
  obstacles,
};
