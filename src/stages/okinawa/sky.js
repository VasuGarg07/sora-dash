import { paintRange, ridged } from '../../art/terrain.js';

const SHORE = 562;

function sea(c, width) {
  const water = c.createLinearGradient(0, SHORE - 6, 0, 600);
  water.addColorStop(0, '#6cc8e0');
  water.addColorStop(0.35, '#2c9cc8');
  water.addColorStop(1, '#1c8cc0');
  c.fillStyle = water;
  c.fillRect(0, SHORE - 6, width, 144);
}

function island(c, width, { from, to, tall, lit, shade, haze, seed }) {
  paintRange(c, width, SHORE, {
    reach: Math.ceil(tall) + 6, detail: 0.03, lit, shade, haze,
    profile: (x) => {
      const t = (x - from) / (to - from);
      return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t) ** 0.55 * tall * (0.55 + ridged(x * 0.004, seed, 4) * 0.5);
    },
  });
  c.fillStyle = '#fff4d4';
  c.beginPath();
  c.ellipse((from + to) / 2, SHORE, (to - from) / 2, 2.6, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#5ce0d8';
  c.beginPath();
  c.ellipse((from + to) / 2 + 6, SHORE + 5, (to - from) / 2 + 26, 3, 0, 0, Math.PI * 2);
  c.fill();
}

function bridge(c, from, to) {
  const deck = (x) => SHORE - 13 - 15 * Math.sin(Math.PI * (x - from) / (to - from));
  c.strokeStyle = '#ffffff';
  c.lineWidth = 3.4;
  c.beginPath();
  for (let x = from; x <= to; x += 6) c.lineTo(x, deck(x));
  c.stroke();
  c.lineWidth = 2;
  for (let x = from + 12; x < to; x += 24) {
    c.beginPath();
    c.moveTo(x, deck(x));
    c.lineTo(x, SHORE + 1);
    c.stroke();
  }
}

export function paintHorizon(c, width) {
  const middle = width / 2, far = { lit: '#8cc4b8', shade: '#5c9cb0', haze: '#b4dce4' }, near = { lit: '#6cc050', shade: '#1f7850', haze: '#8cd0a8' };
  sea(c, width);
  island(c, width, { from: middle + 330, to: middle + 960, tall: 52, seed: 4, ...far });
  island(c, width, { from: middle - 1400, to: middle - 60, tall: 118, seed: 12, ...far });
  bridge(c, middle + 40, middle + 372);
  island(c, width, { from: middle + 352, to: middle + 620, tall: 44, seed: 21, ...near });
  island(c, width, { from: middle + 740, to: middle + 860, tall: 24, seed: 33, ...near });
  island(c, width, { from: middle - 1400, to: middle + 70, tall: 84, seed: 27, ...near });
}
