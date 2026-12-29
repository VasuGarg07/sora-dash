import { paintRange } from '../../art/terrain.js';
import { rand, pick } from '../../art/random.js';

const HORIZON = 552;
const autumn = ['#c8401c', '#e0701c', '#e8a428', '#a83420', '#7c8a34', '#4e7238', '#d85a20'];

function woods(c, width, crest, size, shade) {
  for (let row = 0; row < 7; row++)
    for (let x = -size; x < width + size; x += size * 0.8) {
      const y = HORIZON - crest(x) * (1 - row / 7) + rand(-3, 3), r = size * rand(0.7, 1.2), tone = pick(autumn);
      c.fillStyle = '#4a2a34';
      c.beginPath();
      c.ellipse(x, y + 3, r, r * 0.9, 0, 0, 7);
      c.fill();
      c.fillStyle = tone;
      c.beginPath();
      c.ellipse(x - 1, y, r * 0.95, r * 0.8, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,226,160,.38)';
      c.beginPath();
      c.ellipse(x - r * 0.3, y - r * 0.32, r * 0.5, r * 0.32, 0, 0, 7);
      c.fill();
    }
  c.save();
  c.globalCompositeOperation = 'source-atop';
  const veil = c.createLinearGradient(0, HORIZON - 130, 0, HORIZON);
  veil.addColorStop(0, 'rgba(90,70,120,0)');
  veil.addColorStop(1, shade);
  c.fillStyle = veil;
  c.fillRect(0, HORIZON - 130, width, 140);
  c.restore();
}

function eaves(c, x, y, half, rise) {
  c.beginPath();
  c.moveTo(x - half, y - 3);
  c.quadraticCurveTo(x - half * 0.6, y - rise * 0.35, x - half * 0.42, y - rise);
  c.lineTo(x + half * 0.42, y - rise);
  c.quadraticCurveTo(x + half * 0.6, y - rise * 0.35, x + half, y - 3);
  c.quadraticCurveTo(x, y + 4, x - half, y - 3);
  c.fill();
}

function pagoda(c, x, base, size) {
  for (let i = 0; i < 5; i++) {
    const y = base - i * 31 * size, half = (44 - i * 5) * size;
    c.fillStyle = '#8c3a28';
    c.fillRect(x - half * 0.52, y - 24 * size, half * 1.04, 26 * size);
    c.fillStyle = '#ffc878';
    for (const at of [-0.3, 0, 0.3]) c.fillRect(x + half * at - 2.5 * size, y - 15 * size, 5 * size, 11 * size);
    c.fillStyle = '#3a3448';
    eaves(c, x, y - 19 * size, half, 13 * size);
  }
  c.fillStyle = '#4a3a3c';
  c.fillRect(x - 1.5 * size, base - 200 * size, 3 * size, 42 * size);
  for (let i = 0; i < 5; i++) c.fillRect(x - 5 * size, base - (170 + i * 5) * size, 10 * size, 2.4 * size);
}

function templeRoof(c, x, y, size) {
  c.fillStyle = '#f0dcc0';
  c.fillRect(x - 34 * size, y - 14 * size, 68 * size, 18 * size);
  c.fillStyle = '#7a3a28';
  for (let k = -3; k <= 3; k++) c.fillRect(x + k * 11 * size - size, y - 14 * size, 2 * size, 18 * size);
  c.fillStyle = '#403a4c';
  eaves(c, x, y - 12 * size, 50 * size, 24 * size);
}

export function paintHorizon(c, width) {
  paintRange(c, width, HORIZON, {
    reach: 170, detail: 0.012, lit: '#9c9ccc', shade: '#787cb0', haze: '#d4c4d8',
    profile: (x) => 104 + 30 * Math.sin(x * 0.0061 + 1) + 16 * Math.sin(x * 0.0137) + 4 * Math.sin(x * 0.05),
  });
  paintRange(c, width, HORIZON, {
    reach: 120, detail: 0.022, lit: '#d87848', shade: '#a04c4c', haze: '#d89880',
    profile: (x) => 72 + 22 * Math.sin(x * 0.0083 + 3) + 11 * Math.sin(x * 0.0191) + 2.5 * Math.sin(x * 0.13),
  });
  woods(c, width, (x) => 42 + 20 * Math.sin(x * 0.011 + 1) + 12 * Math.sin(x * 0.027), 11, 'rgba(120,80,110,.45)');
  pagoda(c, width / 2 + 92, HORIZON - 16, 1.05);
  for (const [x, y, size] of [[-190, -28, 0.9], [-70, -20, 0.6], [250, -30, 1], [560, -30, 1.1], [-620, -34, 1.1]]) templeRoof(c, width / 2 + x, HORIZON + y, size);
  woods(c, width, (x) => 20 + 7 * Math.sin(x * 0.019), 9, 'rgba(90,50,70,.4)');
}

export const sky = {
  day: {
    skyTop: '#1c64b0', skyMid: '#5aa4dc', skyLow: '#c2e2ee', horizon: '#ffeccb', fog: '#e8c8a0', tint: '#f0e4d4',
    cloudShade: '#a8b4cc', cloudRim: '#fff0d0', sun: '#ffe2ac', skyLight: '#d4e0f0', groundLight: '#b08a68', sunPower: 2.7, ambientPower: 0.7,
  },
  evening: {
    skyTop: '#24405c', skyMid: '#a04a4c', skyLow: '#ff8a34', horizon: '#ffd880', fog: '#c8622c', tint: '#e89468',
    cloudLit: '#ffb468', cloudShade: '#94404a', cloudRim: '#ffe49c', sun: '#ffb060', skyLight: '#b0b4d0', groundLight: '#8c5038',
    sunPower: 2.2, ambientPower: 0.55, stars: 0.12, sunHeight: 27, lamps: 0.7, indoors: 1,
  },
  night: {
    skyTop: '#050c1a', skyMid: '#0d1f38', skyLow: '#1c3c54', horizon: '#54504a', fog: '#1c2830', tint: '#54586c',
    cloudLit: '#5c7088', cloudShade: '#1c2a40', cloudRim: '#90a8b8', sun: '#90b0e8', skyLight: '#6078a8', groundLight: '#5a3420',
    sunPower: 0.65, ambientPower: 0.8,
  },
  morning: {
    skyTop: '#4c80ac', skyMid: '#94bccc', skyLow: '#f8dcb8', horizon: '#fff0cc', fog: '#e4d8c0', tint: '#dcd4cc',
    cloudLit: '#fff0dc', cloudShade: '#a4b0c0', cloudRim: '#ffe4b4', sun: '#ffe0b0', skyLight: '#c8d8e4', groundLight: '#a08468', sunPower: 1.7,
  },
};
