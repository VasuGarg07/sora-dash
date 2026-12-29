import { paintRange, ridged } from '../../art/terrain.js';

const HORIZON = 556;

export function paintHorizon(c, width, height) {
  c.fillStyle = '#7cb46a';
  c.fillRect(0, HORIZON, width, height - HORIZON);
  const valley = (x, open) => 1 - open * Math.exp(-(((x - width / 2) / 210) ** 2));
  const ranges = [
    [215, 0.006, '#86b8b8', '#4a8296', '#a4d0c8', (x) => 70 + ridged(x * 0.0026, 2) * 118 + ridged(x * 0.011, 5) * 46],
    [165, 0.009, '#6fae92', '#3a7c80', '#9cccb8', (x) => (38 + ridged(x * 0.0032, 9) * 100 + ridged(x * 0.014, 12) * 44) * valley(x, 0.42)],
    [120, 0.014, '#5a9a52', '#2a6446', '#8cc090', (x) => (20 + ridged(x * 0.0042, 21) * 80 + ridged(x * 0.02, 8) * 32) * valley(x, 0.6)],
    [70, 0.028, '#5c9a3c', '#275a30', '#7cb46a', (x) => 10 + ridged(x * 0.007, 33) * 52 + ridged(x * 0.09, 4) * 7],
  ];
  for (const [reach, detail, lit, shade, haze, profile] of ranges) paintRange(c, width, HORIZON, { reach, detail, lit, shade, haze, profile });
}
