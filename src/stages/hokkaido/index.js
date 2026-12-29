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
  mood: { sun: 0.72, ambient: 0.8, sky: 0.85, lamps: 0.35, fog: '#a8c4ec', fogAmount: 0.45, fogNear: 48, fogFar: 175, lens: 0.45, mist: { density: 0.012, height: 2.2, start: 26, clear: 1 } },
  life,
  clouds: { low: 24, cover: 0.85 },
  weathers: [
    { odds: 5, kind: 'snow', color: '#ffffff', count: 700, mood: { overcast: 0.22 } },
    { odds: 2, kind: 'clear' },
    { odds: 1, kind: 'snow', color: '#ffffff', count: 1200, mood: { overcast: 0.55, sun: 0.5, ambient: 0.95, lamps: 0.7, fogFar: 140 } },
  ],
  lettering: {
    'Dela Gothic One': ['ガラス館', '海鮮丼', '貸スキー', 'リフト', 'バス停', '除雪中', '動物注意', '雪国', '冬', 'ま', 'つ', 'り'],
    'Reggae One': ['硝子工房', '温泉', '山小屋', '北の宿', 'ロッジ白樺'],
    'Mochiy Pop One': ['オルゴール', '珈琲館', '雪あかり', 'スープカレー'],
  },
  paintHorizon,
  roads: [road(11, false), road(47, false), road(83, true)],
  districts: [canal, ski, forest],
  obstacles,
};
