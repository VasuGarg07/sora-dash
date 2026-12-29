import { paintRange, ridged } from '../../art/terrain.js';

const HORIZON = 556;

export function paintHorizon(c, width, height) {
  c.fillStyle = '#2c5638';
  c.fillRect(0, HORIZON, width, height - HORIZON);
  const valley = (x, open) => 1 - open * Math.exp(-(((x - width / 2) / 210) ** 2));
  const ranges = [
    [215, 0.006, '#86b8b8', '#4a8296', '#a4d0c8', (x) => 70 + ridged(x * 0.0026, 2) * 118 + ridged(x * 0.011, 5) * 46],
    [165, 0.009, '#5c9880', '#28606a', '#9cccb8', (x) => (38 + ridged(x * 0.0032, 9) * 100 + ridged(x * 0.014, 12) * 44) * valley(x, 0.42)],
    [120, 0.014, '#4c8444', '#17482f', '#7cb088', (x) => (20 + ridged(x * 0.0042, 21) * 80 + ridged(x * 0.02, 8) * 32) * valley(x, 0.6)],
    [70, 0.028, '#386a30', '#0f3520', '#2c5638', (x) => 10 + ridged(x * 0.007, 33) * 52 + ridged(x * 0.09, 4) * 7],
  ];
  const bank = (y, high, strength) => {
    for (let x = -100; x < width + 100; x += 46) {
      const wide = 150 + 90 * Math.sin(x * 0.7), tall = high * (0.7 + 0.3 * Math.sin(x * 1.9)), fog = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      fog.addColorStop(0, `rgba(238,248,238,${strength})`);
      fog.addColorStop(1, 'rgba(238,248,238,0)');
      c.save();
      c.translate(x, y + 9 * Math.sin(x * 0.011));
      c.scale(wide, tall);
      c.fillStyle = fog;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
  };
  const fogs = [[HORIZON - 58, 26, 0.3], [HORIZON - 36, 22, 0.34], [HORIZON - 16, 16, 0.36]];
  ranges.forEach(([reach, detail, lit, shade, haze, profile], i) => {
    paintRange(c, width, HORIZON, { reach, detail, lit, shade, haze, profile });
    if (fogs[i]) bank(...fogs[i]);
  });
}
