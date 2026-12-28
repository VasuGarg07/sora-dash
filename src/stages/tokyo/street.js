import { box, soft, cyl, ball, ring, sign, group, lampGlow } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick } from '../../art/random.js';

const steel = on('metal', '#8a8d95');

export function vendingMachine(g, side, z) {
  const m = group(g, side * 6.5, 0.16, z);
  m.rotation.y = -side * Math.PI / 2;
  soft(m, 1.1, 2, 0.78, on('carPaint', pick(['#c01822', '#1c5cae', '#e8e6e0'])), 0, 1, 0, 0.05);
  box(m, 0.94, 1.02, 0.03, glow('#fff2d8', 0.95), 0, 1.38, 0.385);
  for (const y of [1.02, 1.35, 1.68]) {
    box(m, 0.94, 0.03, 0.1, '#d8d4cc', 0, y - 0.1, 0.42);
    for (let i = 0; i < 6; i++) cyl(m, 0.05, 0.05, 0.19, on('plastic', pick(['#c0202a', '#2060b0', '#2f8f58', '#e09a28', '#5a3420'])), -0.38 + i * 0.152, y, 0.43, 14);
  }
  soft(m, 0.62, 0.22, 0.05, '#17171c', 0, 0.36, 0.38, 0.02);
  soft(m, 0.16, 0.24, 0.04, on('chrome', '#cfcfcf'), 0.4, 0.68, 0.39, 0.01);
}

export function streetLamp(g, side, z) {
  const x = side * 4.45;
  cyl(g, 0.05, 0.09, 4.8, steel, x, 2.5, z, 16);
  cyl(g, 0.14, 0.17, 0.4, steel, x, 0.36, z, 16);
  soft(g, 1.1, 0.07, 0.07, steel, x - side * 0.45, 4.86, z, 0.03);
  soft(g, 0.66, 0.1, 0.26, steel, x - side * 0.75, 4.83, z, 0.04);
  soft(g, 0.56, 0.03, 0.2, glow('#ffdca0', 1.12), x - side * 0.75, 4.77, z, 0.01);
  lampGlow(g, 1.9, 1.3, x - side * 0.75, 4.74, z + 0.16, 0.5);
  lampGlow(g, 5.6, 6.6, x - side * 1.1, 0.024, z, 0.34, true);
}

export function trafficLight(g, side) {
  const x = side * 4.45;
  cyl(g, 0.08, 0.1, 5.7, steel, x, 2.85, 1, 16);
  cyl(g, 0.045, 0.045, 2.6, steel, x - side * 1.3, 5.5, 1, 12).rotation.z = Math.PI / 2;
  soft(g, 1.5, 0.5, 0.26, on('plastic', '#2a2d30'), x - side * 2, 5.5, 1.05, 0.12);
  [['#20e898', 1.25], ['#4a3a18', 1], ['#4a1818', 1]].forEach(([color, power], i) => {
    const lx = x - side * (2.45 - i * 0.45);
    cyl(g, 0.17, 0.17, 0.03, power > 1 ? glow(color, power) : on('plastic', color), lx, 5.5, 1.19, 24).rotation.x = Math.PI / 2;
    const hood = cyl(g, 0.2, 0.2, 0.2, on('plastic', '#1c1e20'), lx, 5.58, 1.25, 24);
    hood.rotation.x = Math.PI / 2;
    hood.scale.z = 0.4;
  });
}

export function bicycle(g, side, z) {
  const b = group(g, side * 6.35, 0.16, z);
  const color = on('carPaint', pick(['#b8303a', '#1f7f8c', '#d8a020', '#e4e2dc']));
  for (const dz of [-0.52, 0.52]) {
    ring(b, 0.31, 0.022, on('rubber', '#18181c'), 0, 0.33, dz).rotation.y = Math.PI / 2;
    ring(b, 0.285, 0.01, on('chrome', '#cccccc'), 0, 0.33, dz).rotation.y = Math.PI / 2;
    for (let i = 0; i < 6; i++) cyl(b, 0.004, 0.004, 0.56, on('chrome', '#cccccc'), 0, 0.33, dz, 5).rotation.x = i * Math.PI / 6;
  }
  for (const [y, dz, length, tilt] of [[0.5, 0.02, 0.72, 0.9], [0.55, -0.22, 0.55, -0.25], [0.62, 0.46, 0.66, -0.3], [0.33, -0.3, 0.44, Math.PI / 2], [0.76, 0.1, 0.62, 1.45]])
    cyl(b, 0.022, 0.022, length, color, 0, y, dz, 10).rotation.x = tilt;
  soft(b, 0.15, 0.07, 0.27, on('rubber', '#201c1c'), 0, 0.87, -0.3, 0.03);
  cyl(b, 0.014, 0.014, 0.5, on('chrome', '#d8d8d8'), 0, 0.97, 0.36, 10).rotation.z = Math.PI / 2;
  soft(b, 0.32, 0.22, 0.26, on('metal', '#5a5c62'), 0, 0.82, 0.62, 0.02);
}

export function menuBoard(g, side, z) {
  const b = group(g, side * 6.2, 0.16, z);
  for (const s of [-1, 1]) soft(b, 0.72, 1.05, 0.05, '#5a3a24', 0, 0.53, s * 0.14, 0.02).rotation.x = -s * 0.2;
  sign(b, pick(['OPEN', 'TODAY', 'LUNCH']), 0.58, 0.86, '#1c2624', '#f0e6cc', 0, 0.56, 0.175, 0.25).rotation.x = -0.2;
  ball(b, 0.03, on('chrome', '#cccccc'), 0, 1.06, 0);
}
