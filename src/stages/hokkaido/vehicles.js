import { box, soft, cyl, ball, lathe, lampGlow, pane, sign, sideProfile, outlineShape, group } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { snowCap, snowball } from './snow.js';
import { packedSnow } from './materials.js';

const dark = on('plastic', '#1b1c20'), chrome = on('chrome', '#e4e4e8'), glass = on('glass', '#3c4a58');

function wheel(g, x, z, r) {
  const tyre = lathe(g, [[r * 0.6, -0.13], [r * 0.92, -0.13], [r, -0.08], [r, 0.08], [r * 0.92, 0.13], [r * 0.6, 0.13]], on('rubber', '#17171a'), x, r, z);
  tyre.rotation.z = Math.PI / 2;
  cyl(g, r * 0.62, r * 0.62, 0.2, on('metal', '#c4c7cc'), x, r, z, 24).rotation.z = Math.PI / 2;
  cyl(g, r * 0.22, r * 0.22, 0.24, chrome, x, r, z, 14).rotation.z = Math.PI / 2;
}

function headlight(g, x, y, z) {
  cyl(g, 0.17, 0.17, 0.08, chrome, x, y, z, 22).rotation.x = Math.PI / 2;
  cyl(g, 0.13, 0.13, 0.02, glow('#ffe7b8', 1.1), x, y, z + 0.05, 20).rotation.x = Math.PI / 2;
  lampGlow(g, 0.95, 0.8, x, y, z + 0.12, 0.62);
  lampGlow(g, 1.7, 5, x, 0.028, z + 2.7, 0.42, true);
}

export function snowplough(g) {
  const paint = on('carPaint', '#f07a10'), blade = on('carPaint', '#1c58a8');
  box(g, 1.6, 0.24, 3.4, dark, 0, 0.62, -0.2);
  soft(g, 1.9, 1.15, 1.9, paint, 0, 1.35, -0.95, 0.06);
  snowCap(g, 1.8, 0.45, 1.8, 0, 1.9, -0.95);
  sideProfile(g, outlineShape([[1.3, 0.7], [1.34, 1.4], [1.12, 2.5], [-0.05, 2.5], [-0.05, 0.7]]), 1.86, paint, 0.07);
  soft(g, 1.9, 0.12, 1.3, on('carPaint', '#f4f0e8'), 0, 2.56, 0.5, 0.05);
  snowCap(g, 1.7, 0.2, 1.1, 0, 2.6, 0.45);
  box(g, 1.6, 0.8, 0.05, glass, 0, 1.98, 1.27).rotation.x = -0.2;
  for (const s of [-1, 1]) {
    soft(g, 0.03, 0.66, 0.74, glass, s * 0.94, 1.95, 0.5, 0.01);
    headlight(g, s * 0.62, 1.2, 1.36);
    ball(g, 0.11, glow('#ff9a18', 2), s * 0.6, 2.82, 0.75);
    lampGlow(g, 1.1, 1.1, s * 0.6, 2.85, 0.9, 0.5);
    soft(g, 0.16, 0.32, 0.08, dark, s * 1.08, 1.9, 1.2, 0.03);
    for (const z of [-1.3, 0.75]) wheel(g, s * 0.8, z, 0.46);
    box(g, 0.12, 0.12, 0.8, dark, s * 0.5, 0.6, 1.6);
  }
  const plough = sideProfile(g, outlineShape([[1.75, 0.95], [1.92, 1], [1.74, 0.6], [1.8, 0.28], [2, 0.08], [1.84, 0.06], [1.62, 0.3], [1.6, 0.62]]), 2.16, blade, 0.03);
  plough.position.y = 0.02;
  for (const x of [-0.8, -0.27, 0.27, 0.8]) soft(g, 0.2, 0.12, 0.03, on('plastic', '#f4c020'), x, 0.92, 1.92, 0.01);
  for (const [x, r] of [[-0.8, 0.26], [-0.3, 0.2], [0.35, 0.24], [0.85, 0.28]]) snowball(g, r, x, 0.14, 1.95);
  sign(g, '除雪中', 1.3, 0.32, '#f4c020', '#1a1a1c', 0, 1.55, 1.42, 0.7);
}

export function redBus(g) {
  const red = on('carPaint', '#c01c24'), cream = on('carPaint', '#f2e6cc');
  soft(g, 1.98, 1.15, 3.75, red, 0, 1, 0, 0.14);
  soft(g, 1.92, 1.1, 3.65, cream, 0, 2.05, 0, 0.16);
  box(g, 2.0, 0.07, 3.6, on('gold', '#e0b040'), 0, 1.5, 0);
  soft(g, 1.8, 0.2, 3.5, red, 0, 2.62, 0, 0.09);
  snowCap(g, 1.86, 0.4, 3.6, 0, 2.66, 0);
  pane(g, 1.56, 0.76, glass, 0, 2, 1.835);
  box(g, 0.06, 0.8, 0.04, cream, 0, 2, 1.85);
  for (const s of [-1, 1]) {
    for (const z of [-1.2, -0.4, 0.4, 1.2]) pane(g, 0.66, 0.62, on('room'), s * 0.972, 2.02, z).rotation.y = s * Math.PI / 2;
    headlight(g, s * 0.66, 0.92, 1.9);
    ball(g, 0.05, glow('#ff9a28', 1.8), s * 0.84, 1.3, 1.86);
    for (const z of [-1.15, 1.15]) wheel(g, s * 0.84, z, 0.4);
  }
  soft(g, 1.9, 0.2, 0.18, chrome, 0, 0.52, 1.86, 0.06);
  for (let i = 0; i < 4; i++) soft(g, 0.7, 0.03, 0.04, chrome, 0, 0.8 + i * 0.09, 1.89, 0.01);
  sign(g, '雪国', 1.1, 0.3, '#1c2430', '#ffb648', 0, 2.56, 1.86, 1.1);
}

export function buriedCar(g) {
  const paint = on('carPaint', '#1c94a4');
  sideProfile(g, outlineShape([[1.7, 0.25], [1.78, 0.6], [1.6, 0.98], [0.95, 1.08], [-1.72, 1.08], [-1.78, 0.3]]), 1.8, paint, 0.08);
  sideProfile(g, outlineShape([[1, 1.04], [0.5, 1.7], [-1.5, 1.7], [-1.7, 1.04]]), 1.6, glass, 0.05);
  for (const s of [-1, 1]) {
    cyl(g, 0.16, 0.16, 0.08, chrome, s * 0.62, 0.72, 1.78, 20).rotation.x = Math.PI / 2;
    cyl(g, 0.12, 0.12, 0.02, on('plastic', '#fff2d0'), s * 0.62, 0.72, 1.83, 18).rotation.x = Math.PI / 2;
    soft(g, 0.2, 0.15, 0.1, paint, s * 1, 1.15, 0.78, 0.04);
    for (const z of [-1.1, 1.1]) wheel(g, s * 0.84, z, 0.34);
    for (const z of [0.55, -0.4, -1.55]) box(g, 0.05, 0.62, 0.08, paint, s * 0.8, 1.38, z);
  }
  soft(g, 1.8, 0.2, 0.16, chrome, 0, 0.42, 1.76, 0.06);
  for (const y of [0.62, 0.72, 0.82]) soft(g, 0.7, 0.03, 0.03, chrome, 0, y, 1.8, 0.01);
  sign(g, '10-24', 0.42, 0.17, '#f0efe8', '#1f5a3a', 0, 0.44, 1.86, 0.2);
  snowCap(g, 1.84, 0.72, 2.3, 0, 1.68, -0.5);
  snowCap(g, 1.7, 0.4, 0.85, 0, 1, 1.28);
  for (const s of [-1, 1]) {
    const drift = group(g, s * 0.98, 0, -0.3);
    snowCap(drift, 0.6, 0.42, 3, 0, 0, 0, packedSnow);
  }
}
