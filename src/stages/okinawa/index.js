import './materials.js';
import { paintHorizon } from './sky.js';
import { sky } from './light.js';
import { road } from './roads.js';
import { obstacles } from './obstacles.js';
import { flowerArch, crossStrings, flags } from './canopy.js';
import { life } from './life.js';
import districts from './districts.js';

const arches = (g) => {
  flowerArch(g, -6);
  flags(g, [-4.7, 6.6, 8], [3.5, 5.2, -6]);
};
const mist = { density: 0, height: 2, start: 24, clear: 1 };

export default {
  subtitle: 'OKINAWA SEA BREEZE',
  startTime: 0.25,
  sky,
  dust: '#f0dcb0',
  mood: { fogNear: 55, fogFar: 190, lens: 0.55, mist, grade: { contrast: 1.12, saturation: 1.14, tint: '#fff8ee' } },
  clouds: { low: 27, cover: 0.95 },
  life: life(mist),
  lettering: {
    'Dela Gothic One': ['徐行', '漁港', '市場', '島の市', '海びらき', '氷'],
    'Reggae One': ['島そば', '釣具', '食堂', 'サーフ'],
    'Mochiy Pop One': ['かき氷', '海の家', 'マンゴー', '貝がら'],
  },
  weathers: [
    { odds: 4, kind: 'petals', color: '#ff5cae', count: 70 },
    { odds: 1, kind: 'rain', color: '#d8f4ff', count: 900, wet: 1, mood: { overcast: 0.7, sun: 0.5, ambient: 1.2, lamps: 0.5, fog: '#8cc8d4', fogFar: 150 } },
  ],
  paintHorizon,
  roads: [road(false, arches), road(false, crossStrings), road(true, (g) => flowerArch(g, 6))],
  districts,
  obstacles,
};
