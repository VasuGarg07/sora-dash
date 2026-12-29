import * as THREE from 'three';
import { box, soft, cyl, ball, pane, group, extrude, outlineShape, sign, wire } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { leafCards } from './foliage.js';
import { timber, rock } from './road.js';
import { eaveGarland } from './festive.js';

const dark = timber('#7a5438', 1.25), mid = timber('#a87850'), pale = timber('#d8ac78', 1.5);
const straw = (color = '#e8d0a0', strength = 1.15) => ({ surface: 'shirakawaThatch', color, strength });
const shoji = on('shirakawaShoji');

function shutters(face, width, y, height, count) {
  const each = width / count;
  for (let i = 0; i < count; i++) pane(face, each - 0.08, height, shoji, -width / 2 + each * (i + 0.5), y, 0.05);
  for (let i = 0; i <= count; i++) box(face, 0.12, height + 0.1, 0.16, dark, -width / 2 + each * i, y, 0.06);
  for (const s of [-1, 1]) box(face, width + 0.3, 0.12, 0.18, dark, 0, y + s * (height / 2 + 0.05), 0.06);
}

export function thatched(g, x, z, { width = 8.4, length = 8, rise = 7.6, tone } = {}) {
  const lot = group(g, x, 0, z), wall = 2.7, low = 2.2, out = width / 2 + 0.95, top = low + rise, thick = 0.85;
  const inside = out - thick * 1.1, peak = top - thick * 1.9;
  for (const [w, l, y] of [[width + 0.5, length + 0.5, 0.15], [width + 0.2, length + 0.2, 0.35]]) soft(lot, w, 0.24, l, on('concrete', '#b4b09c'), 0, y, 0, 0.05);
  box(lot, width, wall, length, mid, 0, 0.3 + wall / 2, 0);

  const roof = outlineShape([[-out, low], [-out * 0.52, low + rise * 0.51], [0, top], [out * 0.52, low + rise * 0.51], [out, low], [inside, low - 0.12], [0, peak], [-inside, low - 0.12]]);
  extrude(lot, roof, length + 1.5, straw(tone), 0, 0, 0, 0.09);
  const rim = outlineShape([[-inside - 0.12, low - 0.05], [0, peak + 0.2], [inside + 0.12, low - 0.05], [inside - 0.1, low - 0.1], [0, peak - 0.12], [-inside + 0.1, low - 0.1]]);
  extrude(lot, rim, length + 1.62, straw('#8a6a44', 0.9), 0, 0, 0, 0.02);
  extrude(lot, outlineShape([[-inside, low], [0, peak], [inside, low]]), length - 0.2, timber('#96694a'), 0, 0, 0, 0.01);
  cyl(lot, 0.42, 0.42, length + 1.7, straw('#c8a870'), 0, top + 0.02, 0, 12).rotation.x = Math.PI / 2;
  for (let i = -length / 2; i <= length / 2; i += length / 6) for (const s of [-1, 1]) {
    const stick = cyl(lot, 0.06, 0.06, 1.9, mid, s * 0.42, top - 0.05, i, 7);
    stick.rotation.z = s * 0.85;
  }

  for (const end of [-1, 1]) {
    const face = group(lot, 0, 0, end * (length / 2 + 0.02));
    face.rotation.y = end > 0 ? 0 : Math.PI;
    shutters(face, width * 0.78, 1.65, 1.8, 5);
    const slope = (y) => inside * (peak - y) / (peak - low);
    for (const y of [3.35, 5.1, 6.7]) if (slope(y) > 0.5) box(face, slope(y) * 2 - 0.1, 0.17, 0.2, dark, 0, y, 0.05);
    shutters(face, slope(4.9) * 1.25, 4.2, 1, 3);
    shutters(face, slope(6.5) * 1.1, 5.85, 0.85, 2);
    const eave = box(face, width * 0.98, 0.16, 1.15, straw('#b89860'), 0, 3.0, 0.5);
    eave.rotation.x = 0.36;
    soft(face, width * 0.8, 0.12, 0.8, pale, 0, 0.6, 0.45, 0.03);
    if (end > 0) eaveGarland(face, width * 0.9, 2.72, 1.02);
  }
  for (const s of [-1, 1]) {
    const face = group(lot, s * (width / 2 + 0.01), 0, 0);
    face.rotation.y = s * Math.PI / 2;
    shutters(face, length * 0.8, 1.45, 1.4, 5);
    soft(face, length * 0.8, 0.1, 0.7, pale, 0, 0.6, 0.35, 0.03);
    if (s * x < 0) eaveGarland(face, length * 0.8, 2.1, 0.62);
  }
  leafCards(lot, 'shirakawaSmoke', Array.from({ length: 9 }, () => ({
    at: new THREE.Vector3(rand(-0.15, 0.15), top + 0.3, length * 0.2), facing: new THREE.Vector3(0, 0, 1), light: new THREE.Vector3().randomDirection(), size: 0.3, tone: '#f0f2f4', upright: true,
  })));
  soft(lot, 0.17, 0.26, 0.17, glow('#ffd490', 1.15), width * 0.42, 2.3, length / 2 + 0.28, 0.04);
  return lot;
}

export function storehouse(g, x, z) {
  const lot = group(g, x, 0, z), roof = on('metalPlate', '#5c6670');
  box(lot, 3.2, 3.4, 3.6, on('matte', '#f4ecdc'), 0, 1.7, 0);
  box(lot, 3.26, 1.2, 3.66, on('tiles', '#5a6470'), 0, 0.6, 0);
  extrude(lot, outlineShape([[-1.6, 3.4], [0, 4.7], [1.6, 3.4]]), 3.5, on('matte', '#f4ecdc'), 0, 0, 0, 0.01);
  for (const s of [-1, 1]) {
    const slab = group(lot, s * 1, 4.12, 0);
    slab.rotation.z = -s * 0.68;
    box(slab, 2.7, 0.14, 4.4, roof, 0, 0, 0);
    for (let i = -1.2; i <= 1.2; i += 0.3) cyl(slab, 0.055, 0.055, 4.4, roof, i, 0.08, 0, 7).rotation.x = Math.PI / 2;
  }
  cyl(lot, 0.15, 0.15, 4.5, roof, 0, 4.95, 0, 10).rotation.x = Math.PI / 2;
  pane(lot, 0.9, 0.8, shoji, 0, 2.7, 1.83);
  soft(lot, 1.1, 1.8, 0.08, dark, 0, 0.95, 1.86, 0.02);
}

function wheel(g, x, y, z, r) {
  const spin = group(g, x, y, z), wet = { surface: 'shirakawaWheel', color: '#8a5c38', strength: 1 }, wood = { ...wet, color: '#b07c4c' };
  const count = 16;
  for (let i = 0; i < count; i++) {
    const spoke = group(spin);
    spoke.rotation.z = i / count * Math.PI * 2;
    for (const s of [-1, 1]) {
      box(spoke, 0.13, r * 0.42, 0.1, wood, r * 0.94, 0, s * 0.5);
      if (i % 2) box(spoke, r * 0.95, 0.12, 0.09, wood, r * 0.48, 0, s * 0.5);
    }
    box(spoke, 0.4, 0.06, 1.05, wet, r * 0.98, 0, 0).rotation.z = 0.5;
  }
  cyl(spin, 0.16, 0.16, 1.7, wet, 0, 0, 0, 10).rotation.x = Math.PI / 2;
  spin.updateWorldMatrix(true, true);
  const home = spin.matrixWorld.clone().invert(), v = spin.position.clone();
  spin.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { position, uv } = mesh.geometry.attributes, toHome = home.clone().multiply(mesh.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(toHome);
      uv.setXY(i, v.x, v.y);
    }
  });
}

export function watermill(g, side) {
  const x = side * 12.4, z = -2.5;
  thatched(g, x, z, { width: 5.4, length: 5.4, rise: 4.6 });
  const front = z + 4.35;
  wheel(g, x - side * 0.6, 2.05, front, 1.95);
  for (const s of [-1, 1]) box(g, 0.2, 2.3, 0.2, dark, x - side * 0.6 + s * 0.12, 1.1, front + 0.85);
  const flume = group(g, x + side * 3.6, 4.5, front);
  flume.rotation.z = side * 0.05;
  box(flume, 7.8, 0.08, 0.9, mid, 0, 0, 0);
  for (const s of [-1, 1]) box(flume, 7.8, 0.36, 0.08, mid, 0, 0.16, s * 0.45);
  box(flume, 7.8, 0.02, 0.84, on('shirakawaStream'), 0, 0.2, 0);
  for (const dx of [0.6, 3.4]) for (const s of [-1, 1]) box(g, 0.16, 4.5, 0.16, dark, x + side * (dx + 2.4), 2.2, front + s * 0.5);
  pane(g, 0.8, 1.1, on('shirakawaStream', '#e8ffff'), x - side * 0.35, 3.95, front + 0.42);
  const pool = pane(g, 8.6, 2.3, on('shirakawaStream'), side * 10.1, 0.09, front);
  pool.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) rock(g, side * (6 + i * 0.52), 0.08, front + s * rand(1.15, 1.4), rand(0.22, 0.42));
  sign(g, '水車小屋', 1.7, 0.45, '#e8cc98', '#3a2414', x, 3.35, z + 3.3, 0.15);
}

export function carpStreamers(g, x, z) {
  cyl(g, 0.05, 0.09, 9.4, on('metal', '#dadde0'), x, 4.7, z, 12);
  ball(g, 0.2, on('gold', '#ffd040'), x, 9.5, z);
  [['#23262e', 3], ['#e0303a', 2.6], ['#2470d0', 2.2], ['#2f9a58', 1.8]].forEach(([color, long], i) => {
    const fish = group(g, x + 0.1, 8.6 - i * 1.05, z), r = long * 0.13;
    fish.rotation.set(0, 0.35, -0.1 - i * 0.05);
    const body = cyl(fish, r * 0.62, r, long, on('shirakawaCloth', color), long / 2, 0, 0, 16);
    body.rotation.z = -Math.PI / 2;
    body.scale.z = 0.6;
    for (let k = 1; k < 5; k++) {
      const band = cyl(fish, r * 1.02 - k * r * 0.07, r * 1.05 - k * r * 0.07, 0.09, on('shirakawaCloth', '#ffffff'), long * (0.18 + k * 0.16), 0, 0, 16);
      band.rotation.z = -Math.PI / 2;
      band.scale.z = 0.62;
    }
    for (const s of [-1, 1]) {
      cyl(fish, r * 0.4, r * 0.4, 0.02, '#ffffff', long * 0.09, r * 0.2, s * r * 0.6, 14).rotation.x = Math.PI / 2;
      cyl(fish, r * 0.2, r * 0.2, 0.03, '#14141a', long * 0.09, r * 0.2, s * r * 0.61, 12).rotation.x = Math.PI / 2;
      box(fish, long * 0.24, r * 0.95, 0.03, on('shirakawaCloth', color), long * 1.06, s * r * 0.5, 0).rotation.z = s * 0.45;
    }
  });
  wire(g, [x, 9.2, z], [x + 0.1, 5.2, z], 0);
}

export function hut(g, x, y, z) {
  const lot = group(g, x, y, z);
  box(lot, 2.4, 1.9, 2.2, timber('#c89c70', 1.7), 0, 0.95, 0);
  for (let i = -1; i <= 1; i += 0.4) box(lot, 0.05, 1.9, 0.05, dark, i, 0.95, 1.12);
  box(lot, 3, 0.1, 2.9, on('metalPlate', pick(['#a85a40', '#4c7a80'])), 0, 2.1, 0).rotation.x = 0.16;
  soft(lot, 0.8, 1.5, 0.06, dark, 0.4, 0.78, 1.14, 0.02);
}
