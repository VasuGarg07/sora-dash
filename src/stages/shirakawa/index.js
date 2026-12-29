import './surfaces.js';
import { paintHorizon } from './sky.js';
import { roads } from './road.js';
import { obstacles } from './obstacles.js';
import districts from './districts.js';
import { life } from './life.js';
import { sky } from './daylight.js';

const mist = { density: 0, height: 2.4, start: 14, clear: 1 };

export default {
  subtitle: 'SHIRAKAWA SUMMER RUN',
  dust: '#e4c08c',
  startTime: 0.2,
  sky,
  mirror: 42,
  mood: { grade: { contrast: 1.12, saturation: 1.1 }, fogNear: 55, fogFar: 210, lens: 0.6, mist },
  clouds: { low: 30, cover: 0.95 },
  life: life(mist),
  weathers: [
    { odds: 4, kind: 'petals', color: '#9cd444', count: 70 },
    { odds: 1, kind: 'rain', color: '#d4e8f0', count: 480, wet: 0.3, mood: { overcast: 0.7, sun: 0.5, ambient: 1.2, lamps: 0.5, fogFar: 180 } },
  ],
  lettering: {
    'Dela Gothic One': ['水車小屋', 'ほたる駅', '大根'],
    'Mochiy Pop One': ['やさい', 'みどり村', 'ほたる川', 'ほたる'],
  },
  paintHorizon,
  roads,
  districts,
  obstacles,
};
