import * as THREE from 'three';
import { box, soft, cyl, ball, lathe, group, lampGlow, sideProfile, sign, ring } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import { timber } from './road.js';
import { leafCards } from '../../flora/leaves.js';
import { standing } from './plants.js';

const dark = on('plastic', '#1c1e20'), glass = on('glass', '#46606c'), chrome = on('chrome', '#e8e8ea'), rubber = on('rubber', '#1a1a1c');

function wheel(g, x, z, r, wide, hub) {
  const tyre = lathe(g, [[r * 0.6, -wide / 2], [r * 0.93, -wide / 2], [r, -wide * 0.3], [r, wide * 0.3], [r * 0.93, wide / 2], [r * 0.6, wide / 2]], rubber, x, r, z);
  tyre.rotation.z = Math.PI / 2;
  cyl(g, r * 0.62, r * 0.62, wide * 0.8, hub, x, r, z, 24).rotation.z = Math.PI / 2;
  cyl(g, r * 0.2, r * 0.2, wide * 1.02, chrome, x, r, z, 14).rotation.z = Math.PI / 2;
}

function lamp(g, x, y, z, r) {
  cyl(g, r * 1.2, r * 1.2, 0.08, chrome, x, y, z, 24).rotation.x = Math.PI / 2;
  cyl(g, r, r, 0.1, glow('#ffeab8', 1.15), x, y, z + 0.01, 24).rotation.x = Math.PI / 2;
  lampGlow(g, 0.95, 0.75, x, y, z + 0.14, 0.62);
  lampGlow(g, 1.6, 4.6, x, 0.026, z + 2.5, 0.4, true);
}

function shape(points, arches, floor, r) {
  const outline = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? outline.lineTo(z, y) : outline.moveTo(z, y)));
  for (const z of arches) {
    outline.lineTo(z - r, floor);
    outline.absarc(z, floor, r, Math.PI, 0, true);
  }
  outline.closePath();
  return outline;
}

export function farmTruck(g) {
  const white = on('carPaint', '#c2c8cc'), steel = on('metal', '#c4c6c8');
  sideProfile(g, shape([[1.66, 0.4], [1.72, 0.55], [1.7, 1.02], [1.36, 1.86], [1.22, 1.94], [0.42, 1.94], [0.38, 0.4]], [1.05], 0.4, 0.4), 1.8, white, 0.07);
  const screen = group(g, 0, 1.44, 1.565);
  screen.rotation.x = -0.385;
  soft(screen, 1.6, 0.76, 0.05, dark, 0, 0, 0, 0.02);
  soft(screen, 1.5, 0.66, 0.06, glass, 0, 0, 0.01, 0.02);
  for (const s of [-1, 1]) {
    box(screen, 0.02, 0.5, 0.02, dark, s * 0.32, -0.16, 0.05).rotation.z = s * 1.15;
    soft(g, 0.03, 0.56, 0.62, glass, s * 0.905, 1.46, 0.86, 0.012);
    soft(g, 0.04, 0.05, 0.16, dark, s * 0.915, 1.08, 0.62, 0.01);
    soft(g, 0.16, 0.24, 0.07, dark, s * 1.04, 1.5, 1.5, 0.03);
    lamp(g, s * 0.64, 0.84, 1.72, 0.13);
    soft(g, 0.2, 0.1, 0.05, on('plastic', '#f08a1c'), s * 0.66, 0.62, 1.75, 0.02);
    for (const z of [-1.15, 1.05]) wheel(g, s * 0.76, z, 0.32, 0.2, steel);
    box(g, 0.06, 0.36, 2.1, white, s * 0.88, 0.98, -0.72);
    for (let i = 0; i < 4; i++) box(g, 0.08, 0.32, 0.04, steel, s * 0.885, 0.98, -1.6 + i * 0.58);
  }
  soft(g, 1.8, 0.2, 0.14, on('plastic', '#d4d6d6'), 0, 0.46, 1.72, 0.05);
  soft(g, 0.8, 0.09, 0.04, dark, 0, 0.84, 1.74, 0.02);
  soft(g, 0.44, 0.2, 0.03, '#ffe050', 0, 0.62, 1.79, 0.01);
  sign(g, '38-15', 0.38, 0.15, '#ffe050', '#1c1c1c', 0, 0.62, 1.81, 0.1);
  box(g, 1.76, 0.1, 2.1, steel, 0, 0.78, -0.72);
  box(g, 1.76, 0.36, 0.06, white, 0, 0.98, -1.76);
  box(g, 1.3, 0.3, 2.9, dark, 0, 0.55, -0.4);
  const leaves = [];
  for (const [x, z, color] of [[-0.42, -0.2, '#e8341c'], [0.42, -0.2, '#f0a01c'], [-0.42, -0.95, '#f0a01c'], [0.42, -0.95, '#84c440']]) {
    soft(g, 0.76, 0.5, 0.66, timber('#d8ac78', 1.5), x, 1.08, z, 0.02);
    for (let i = 0; i < 9; i++) ball(g, 0.13, on('plastic', color), x + (i % 3 - 1) * 0.22, 1.36 + rand(0, 0.06), z + (Math.floor(i / 3) - 1) * 0.19);
    for (let i = 0; i < 4; i++) leaves.push(standing(x + rand(-0.3, 0.3), 1.35, z + rand(-0.2, 0.2), 0.2, '#6cb040'));
  }
  leafCards(g, 'shirakawaFern', leaves);
}

export function tractor(g) {
  const red = on('carPaint', '#d8281c'), cream = on('carPaint', '#f4ead0');
  sideProfile(g, shape([[1.68, 0.62], [1.74, 0.8], [1.68, 1.28], [1.5, 1.38], [0.1, 1.44], [0.06, 0.62]], [], 0, 0), 0.84, red, 0.07);
  soft(g, 0.6, 0.52, 0.05, dark, 0, 0.98, 1.74, 0.03);
  for (let i = 0; i < 5; i++) soft(g, 0.54, 0.03, 0.03, chrome, 0, 0.79 + i * 0.095, 1.775, 0.01);
  for (const s of [-1, 1]) {
    lamp(g, s * 0.5, 1.12, 1.62, 0.12);
    wheel(g, s * 0.68, 1.15, 0.42, 0.28, cream);
    wheel(g, s * 0.76, -0.75, 0.74, 0.42, cream);
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2;
      box(g, 0.42, 0.05, 0.09, rubber, s * 0.76, 0.74 + Math.cos(a) * 0.745, -0.75 + Math.sin(a) * 0.745).rotation.x = a;
    }
    const guard = cyl(g, 0.86, 0.86, 0.5, red, s * 0.76, 0.74, -0.75, 28);
    guard.geometry = new THREE.CylinderGeometry(0.86, 0.86, 0.5, 20, 1, true, -0.9, 2);
    guard.rotation.z = Math.PI / 2;
    for (const z of [-1.35, 0.05]) box(g, 0.06, 1.35, 0.06, dark, s * 0.62, 1.88, z);
    box(g, 0.02, 0.1, 1.2, cream, s * 0.43, 1.1, 0.85);
  }
  box(g, 0.9, 0.4, 1.7, dark, 0, 0.72, -0.5);
  soft(g, 0.56, 0.14, 0.5, dark, 0, 1.18, -0.75, 0.05);
  soft(g, 0.56, 0.5, 0.12, dark, 0, 1.45, -1.02, 0.05);
  soft(g, 1.62, 0.1, 1.95, red, 0, 2.58, -0.62, 0.05);
  ring(g, 0.2, 0.022, dark, 0, 1.55, -0.12).rotation.x = -0.9;
  cyl(g, 0.025, 0.025, 0.5, dark, 0, 1.38, 0.02, 8).rotation.x = -0.6;
  cyl(g, 0.045, 0.045, 0.9, chrome, 0.26, 1.85, 0.75, 12);
  cyl(g, 0.065, 0.065, 0.4, dark, 0.26, 1.8, 0.75, 12);
  soft(g, 0.7, 0.34, 0.4, on('metal', '#7a7e80'), 0, 0.78, 1.95, 0.05);
}
