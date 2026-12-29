import { paintHorizon } from './sky.js';
import { road } from './ground.js';
import { canal } from './canal.js';
import { ski } from './ski.js';
import { forest } from './forest.js';
import { obstacles } from './obstacles.js';
import { life } from './wildlife.js';

export default {
  subtitle: 'HOKKAIDO SNOW RUN',
  dust: '#ffffff',
  startTime: 0.25,
  mirror: 16,
  sky: {
    day: {
      skyTop: '#0c4cb4', skyMid: '#3c90ec', skyLow: '#9cd4fa', horizon: '#dcf0fc', fog: '#a4c8ec', tint: '#cfe0f6',
      sun: '#fff0d4', skyLight: '#9cc0ff', groundLight: '#7894cc', sunPower: 3.1, ambientPower: 0.62, skyPower: 0.4, lamps: 0.12, indoors: 0.7,
    },
    evening: {
      skyTop: '#061748', skyMid: '#123c86', skyLow: '#4382c0', horizon: '#ffc98c', fog: '#285292', tint: '#6088c8',
      cloudLit: '#6c94d4', cloudShade: '#1c3672', cloudRim: '#ffcf9c', sun: '#a4c4ff', skyLight: '#6c9cf4', groundLight: '#304a84',
      sunPower: 1.7, ambientPower: 0.55, skyPower: 0.24, stars: 0.5, sunHeight: -40, moonHeight: 60, lamps: 0.95, indoors: 1,
    },
    night: {
      skyTop: '#030a24', skyMid: '#071c48', skyLow: '#0e3a60', horizon: '#1a5c70', fog: '#102c58', tint: '#38609c',
      cloudLit: '#34588c', cloudShade: '#101e44', cloudRim: '#6cc8b0', sun: '#90b8ff', skyLight: '#4c7cec', groundLight: '#1c305c',
      sunPower: 1.2, ambientPower: 0.7, skyPower: 0.16, lamps: 1, indoors: 1,
    },
    morning: {
      skyTop: '#2464c0', skyMid: '#7cb4ec', skyLow: '#ffd4c0', horizon: '#fff0d4', fog: '#b4cce8', tint: '#e0d4e0',
      cloudLit: '#fff0e8', cloudShade: '#84a4d4', sun: '#ffdcb8', skyLight: '#a8c4ff', groundLight: '#7c90c0', lamps: 0.5, indoors: 0.9,
    },
  },
  mood: { sun: 0.85, ambient: 0.9, grade: { contrast: 1.1, saturation: 1.14 }, fogNear: 48, fogFar: 175, lens: 0.45, mist: { density: 0.012, height: 2.2, start: 26, clear: 1 } },
  life,
  clouds: { low: 24, cover: 0.85 },
  weathers: [
    { odds: 5, kind: 'snow', color: '#ffffff', count: 700, mood: { overcast: 0.06 } },
    { odds: 2, kind: 'clear' },
    { odds: 1, kind: 'snow', color: '#ffffff', count: 1200, mood: { overcast: 0.55, sun: 0.5, ambient: 0.95, lamps: 0.7, fogFar: 140 } },
  ],
  lettering: {
    'Dela Gothic One': ['寿司', '地酒', 'ガラス', '甘酒', '宿', 'ガラス館', '海鮮丼', '貸スキー', 'リフト', 'バス停', '除雪中', '動物注意', '雪国', '冬', 'ま', 'つ', 'り'],
    'Reggae One': ['喫茶', 'おでん', '焼いも', '硝子工房', '温泉', '山小屋', '北の宿', 'ロッジ白樺'],
    'Mochiy Pop One': ['オルゴール', '珈琲館', '雪あかり', 'スープカレー'],
  },
  paintHorizon,
  roads: [road(11, false, 'bulbs'), road(47, false, 'festival'), road(83, true)],
  districts: [canal, ski, forest],
  obstacles,
};
