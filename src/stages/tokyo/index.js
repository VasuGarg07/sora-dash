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
  weathers: [
    { odds: 4, kind: 'petals', color: '#ffc4da' },
    { odds: 1, kind: 'rain', color: '#cfdcf0', wet: 1, mood: { overcast: 0.65, sun: 0.45, ambient: 1.15, lamps: 0.6, fogFar: 120 } },
  ],
  paintHorizon,
  roads: [road(false, false), road(false, true), road(true, false)],
  districts,
  obstacles,
};
