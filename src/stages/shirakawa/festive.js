import * as THREE from 'three';
import { add, box, soft, cyl, group, lantern, wire, lampGlow } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { leafCards } from './foliage.js';
import { timber } from './road.js';

const facing = new THREE.Vector3(0, 0, 1), straw = { surface: 'shirakawaThatch', color: '#ffe09c', strength: 1.4 };

export const glowAt = (g, spots, size = 0.85, tone = '#e07828') =>
  leafCards(g, 'shirakawaHalo', spots.map(([x, y, z]) => ({ at: new THREE.Vector3(x, y, z), facing, light: facing, size, tone, upright: true })));

export function lanternString(g, z) {
  const spots = [];
  for (const s of [-1, 1]) cyl(g, 0.06, 0.08, 5.9, timber('#8a6a50'), s * 5.5, 2.95, z, 9);
  wire(g, [-5.5, 5.8, z], [5.5, 5.8, z], 0.5);
  for (let i = 1; i < 9; i++) {
    const t = i / 9, y = 5.8 - 2 * t * (1 - t) * 1 - 0.36;
    lantern(g, -5.5 + 11 * t, y, z, 0.17);
    spots.push([-5.5 + 11 * t, y, z + 0.2]);
  }
  glowAt(g, spots);
  lampGlow(g, 10, 8, 0, 0.03, z, 0.3, true);
}

export function gateway(parent, z) {
  const g = group(parent, 0, 1.1, 0);
  const wood = timber('#8c6446'), spots = [];
  for (const s of [-1, 1]) {
    cyl(g, 0.24, 0.28, 6.7, wood, s * 5.55, 2.25, z, 14);
    cyl(g, 0.17, 0.2, 5.5, wood, s * 5.55, 1.65, z - 1.5, 12);
    for (const y of [1.6, 3.8]) box(g, 0.14, 0.24, 1.7, wood, s * 5.55, y, z - 0.75);
    soft(g, 0.75, 0.35, 0.75, on('concrete', '#8c9078'), s * 5.55, -0.93, z, 0.06);
    lantern(g, s * 4.7, 3.95, z + 0.3, 0.34);
    spots.push([s * 4.7, 3.95, z + 0.65]);
    lampGlow(parent, 4.6, 5, s * 4.1, 0.03, z + 0.8, 0.36, true);
  }
  box(g, 12.4, 0.36, 0.34, wood, 0, 4.85, z);
  box(g, 11.8, 0.2, 0.22, wood, 0, 5.45, z);
  for (const s of [-1, 1]) {
    const slope = box(g, 13, 0.34, 1.9, straw, 0, 5.98, z + s * 0.7);
    slope.rotation.x = s * 0.62;
  }
  cyl(g, 0.24, 0.24, 13.2, straw, 0, 6.55, z, 10).rotation.z = Math.PI / 2;
  for (let i = 0; i < 24; i++) {
    const t = i / 23, x = -4.6 + t * 9.2;
    cyl(g, 0.09 + 0.07 * Math.sin(Math.PI * t), 0.09 + 0.07 * Math.sin(Math.PI * t), 0.46, straw, x, 4.62 - 0.35 * Math.sin(Math.PI * t), z + 0.24, 8).rotation.z = Math.PI / 2 + 0.3;
    if (i % 5 === 2) for (let k = 0; k < 3; k++) box(g, 0.17, 0.2, 0.012, '#fbf8ee', x + (k % 2) * 0.09, 4.4 - 0.35 * Math.sin(Math.PI * t) - k * 0.17, z + 0.3).rotation.z = 0.25;
  }
  glowAt(g, spots, 1.3);
}

export function eaveGarland(face, width, y, z) {
  const count = Math.round(width / 0.36), spots = [];
  const fruit = new THREE.IcosahedronGeometry(0.085, 1), corn = new THREE.CapsuleGeometry(0.05, 0.16, 3, 7);
  cyl(face, 0.03, 0.03, width, timber(), 0, y, z, 6).rotation.z = Math.PI / 2;
  for (let i = 0; i < count; i++) {
    const x = (i / (count - 1) - 0.5) * width;
    if (i % 7 === 3) {
      lantern(face, x, y - 0.42, z, 0.2);
      spots.push([x, y - 0.42, z + 0.25]);
    } else if (i % 7 < 3) for (let k = 0; k < 6; k++) add(face, fruit, on('plastic', pick(['#e8641c', '#f07c20', '#d04c14'])), x + rand(-0.02, 0.02), y - 0.14 - k * 0.16, z).scale.y = 0.85;
    else if (i % 2) for (let k = 0; k < 7; k++) add(face, corn, on('plastic', pick(['#f0b428', '#e8a01c', '#f8cc48'])), x + (k % 2 ? 0.07 : -0.07), y - 0.18 - Math.floor(k / 2) * 0.17, z + 0.02).rotation.z = k % 2 ? 0.25 : -0.25;
  }
  glowAt(face, spots, 1);
}

export function fieldLantern(g, side, z) {
  const x = side * 6.35;
  cyl(g, 0.045, 0.06, 1.25, timber(), x, 0.62, z, 8);
  box(g, 0.42, 0.06, 0.06, timber(), x + side * 0.16, 1.24, z);
  lantern(g, x + side * 0.32, 0.92, z, 0.17);
  glowAt(g, [[x + side * 0.32, 0.92, z + 0.25]], 1.1);
  lampGlow(g, 3.4, 4.6, x + side * 1.3, 0.04, z + 0.6, 0.42, true);
}
