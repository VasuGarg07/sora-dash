import { paintRange, ridged } from '../../art/terrain.js';
import { rand } from '../../art/random.js';

const HORIZON = 552;
const peaks = [[-430, 150, 1.5], [-215, 205, 1.25], [-60, 262, 1.02], [95, 188, 1.2], [300, 232, 1.2], [520, 168, 1.6]];

function firLine(c, width, base, low, high, color, tip) {
  for (let x = 0; x < width; x += rand(3, 8)) {
    const h = rand(low, high), foot = HORIZON - base(x) + 4;
    for (let tier = 0; tier < 4; tier++) {
      const top = foot - h + tier * h * 0.2, half = h * (0.1 + tier * 0.055);
      for (const [fill, k] of [[color, 1], [tip, 0.55]]) {
        c.fillStyle = fill;
        c.beginPath();
        c.moveTo(x, top);
        c.lineTo(x + half * k, top + h * 0.34 * k);
        c.lineTo(x - half * k, top + h * 0.34 * k);
        c.fill();
      }
    }
  }
}

export function paintHorizon(c, width) {
  paintRange(c, width, HORIZON, {
    reach: 280, detail: 0.0065, lit: '#86a8e0', shade: '#2c509c', snow: '#f0f6ff', snowFrom: 0.36, haze: '#9dbcec',
    profile: (at) => {
      const x = at - width / 2;
      const top = Math.max(...peaks.map(([peak, height, steep]) => height - Math.abs(x - peak) ** 0.94 * steep));
      return Math.max(top, 60) + (ridged(at * 0.013, 4, 4) - 0.5) * 30;
    },
  });
  const hills = (at) => 22 + ridged(at * 0.004, 12) * 62;
  paintRange(c, width, HORIZON, { reach: 100, detail: 0.03, lit: '#b4caec', shade: '#5478b8', snow: '#e8f0fc', snowFrom: 0.5, haze: '#8fb0e0', profile: hills });
  firLine(c, width, (x) => hills(x) * 0.62, 10, 20, '#6482a8', '#d4e2f6');
  firLine(c, width, () => 0, 18, 40, '#34567a', '#b9cdea');
}
