import './materials.js';
import { paintHorizon, sky } from './sky.js';
import { lane } from './paving.js';
import { teaStreet } from './townhouses.js';
import { shrineApproach } from './shrine.js';
import { bambooGrove } from './grove.js';
import { templeGarden } from './temple.js';
import { obstacles } from './obstacles.js';
import { life, mist } from './life.js';

export default {
  subtitle: 'KYOTO MAPLE LANE',
  startTime: 0.25,
  sky,
  life,
  mirror: 6.9,
  clouds: { low: 30, cover: 0.86 },
  dust: '#c8a488',
  mood: { fogNear: 65, fogFar: 180, lens: 0.55, mist, grade: { contrast: 1.1, saturation: 1.12, tint: '#fff8ee' } },
  lettering: {
    'Dela Gothic One': ['茶屋', '京菓子', 'お茶', '旅館', '湯豆腐', '抹茶', '着物', '稲荷大社', '稲荷', '紅葉寺', '参道'],
    'Reggae One': ['祇園', '甘味'],
    'Mochiy Pop One': ['だんご'],
  },
  weathers: [
    { odds: 2, kind: 'leaves', color: '#f04a14', count: 320 },
    { odds: 1, kind: 'rain', color: '#dce4f4', count: 700, wet: 1.2, mood: { overcast: 0.68, sun: 0.55, ambient: 1.25, lamps: 0.9, fogNear: 50, fogFar: 165 } },
  ],
  paintHorizon,
  roads: [lane('lamps'), lane(), lane('band')],
  districts: [
    { name: 'TEA STREET', wet: 1.1, buildSide: teaStreet },
    { name: 'SHRINE APPROACH', wet: 1.1, buildSide: shrineApproach },
    { name: 'BAMBOO GROVE', wet: 1, buildSide: bambooGrove },
    { name: 'TEMPLE GARDEN', wet: 1.1, buildSide: templeGarden },
  ],
  obstacles,
};
