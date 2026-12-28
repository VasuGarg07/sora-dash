import { group, cyl, ball, box } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { pick } from '../../art/random.js';
import { lump } from './build.js';

export function shisa(p, x, y, z, turn, size = 1, color = pick(['#c8552c', '#d8683a', '#f0e2c8'])) {
  const lion = group(p, x, y, z), clay = on('matte', color), mane = on('matte', color === '#f0e2c8' ? '#d8683a' : '#7c2c18');
  lion.rotation.y = turn;
  lion.scale.setScalar(size);
  box(lion, 0.5, 0.08, 0.62, on('concrete', '#e8dcc8'), 0, 0.04, 0);
  lump(lion, 0.2, clay, 0, 0.26, -0.1).scale.set(1, 1, 1.15);
  lump(lion, 0.17, clay, 0, 0.44, 0.03).scale.set(1, 1.3, 0.9);
  for (const s of [-1, 1]) {
    cyl(lion, 0.055, 0.065, 0.36, clay, s * 0.12, 0.26, 0.17, 10);
    lump(lion, 0.08, clay, s * 0.12, 0.11, 0.22).scale.y = 0.7;
    lump(lion, 0.12, clay, s * 0.19, 0.2, -0.08);
    lump(lion, 0.07, clay, s * 0.19, 0.89, 0.02).scale.set(1, 1.5, 0.6);
    lump(lion, 0.052, on('plastic', '#ffffff'), s * 0.09, 0.76, 0.25);
    lump(lion, 0.026, on('plastic', '#14100e'), s * 0.09, 0.76, 0.293);
    box(lion, 0.035, 0.06, 0.03, on('plastic', '#e8e0d0'), s * 0.07, 0.625, 0.31);
  }
  ball(lion, 0.21, clay, 0, 0.7, 0.08);
  box(lion, 0.24, 0.08, 0.16, clay, 0, 0.685, 0.27);
  box(lion, 0.2, 0.09, 0.1, on('matte', '#8c1418'), 0, 0.61, 0.25);
  box(lion, 0.22, 0.05, 0.16, clay, 0, 0.55, 0.24);
  lump(lion, 0.045, mane, 0, 0.73, 0.35);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2;
    lump(lion, 0.085, mane, Math.cos(a) * 0.22, 0.68 + Math.sin(a) * 0.23, -0.02);
  }
  for (const [dx, dy, r] of [[0, 0.5, 0.09], [0, 0.62, 0.075], [0.03, 0.72, 0.055]]) lump(lion, r, mane, dx, dy, -0.28);
}
