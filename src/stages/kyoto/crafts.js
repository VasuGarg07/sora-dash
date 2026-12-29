import * as THREE from 'three';
import { add, box, soft, cyl, group, lathe, sign, pane, extrude, outlineShape } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';

export const wood = (color = '#6a4230') => ({ surface: 'kyotoWood', color, strength: 1.25 });
export const tile = on('kyotoTile', '#4c525e'), paleTile = on('kyotoTile', '#7c828c');
export const vermilion = on('kyotoRed', '#e8330f'), ink = on('plastic', '#1a1618'), granite = on('concrete', '#c0bab0');

export function tiledSlope(p, width, run, rise, x, y, z) {
  const slope = group(p, x, y, z), courses = Math.max(3, Math.round(run / 0.42)), length = Math.hypot(run, rise);
  slope.rotation.x = Math.atan2(rise, run);
  for (let i = 0; i < courses; i++)
    box(slope, width, 0.07, length / courses + 0.06, tile, 0, 0.03, -length * (i + 0.5) / courses).rotation.x = 0.1;
  for (let at = -width / 2 + 0.08; at <= width / 2; at += 0.27) {
    cyl(slope, 0.055, 0.055, length, tile, at, 0.09, -length / 2, 5).rotation.x = Math.PI / 2;
    cyl(slope, 0.075, 0.075, 0.04, paleTile, at, 0.09, 0.02, 7).rotation.x = Math.PI / 2;
  }
  box(slope, width, 0.08, length, wood('#5a3626'), 0, -0.05, -length / 2);
}

export function ridge(p, width, x, y, z) {
  soft(p, width + 0.2, 0.3, 0.26, tile, x, y, z, 0.05);
  cyl(p, 0.11, 0.11, width + 0.3, paleTile, x, y + 0.18, z, 10).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) cyl(p, 0.24, 0.2, 0.12, paleTile, x + s * (width / 2 + 0.12), y + 0.1, z, 10).rotation.z = Math.PI / 2;
}

export function gabledRoof(p, width, depth, rise, x, y, z) {
  for (const turn of [0, Math.PI]) {
    const half = group(p, x, y, z);
    half.rotation.y = turn;
    tiledSlope(half, width, depth / 2, rise, 0, 0, depth / 2);
  }
  extrude(p, outlineShape([[-depth / 2, 0], [0, rise], [depth / 2, 0]]), width - 0.3, on('plaster', '#f0dcb8'), x, y - 0.08, z, 0.01).rotation.y = Math.PI / 2;
  ridge(p, width, x, y + rise + 0.14, z);
}

export function halo(p, w, h, x, y, z, power = 0.4, color = '#ff9a3c') {
  const glare = pane(p, w, h, { surface: 'kyotoHalo', color, strength: power }, x, y, z);
  for (let node = p; node; node = node.parent) glare.rotation.y -= node.rotation.y;
  return glare;
}
export const drips = (p, w, y, z) => pane(p, w, y, on('kyotoDrip'), 0, y / 2, z);
export const pool = (p, w, d, x, z, power = 0.3, color = '#ff9a3c', y = 0.024) => 
  (pane(p, w, d, { surface: 'kyotoHalo', color, strength: power }, x, y, z).rotation.x = -Math.PI / 2);

export function paperLamp(p, x, y, z, r = 0.2, red = false) {
  const cap = on('kyotoSwing', '#1a1618');
  halo(p, r * 7, r * 7, x, y, z + r * 0.4, red ? 0.4 : 0.34, red ? '#ff3c18' : '#ff9a3c');
  const paper = [[0.55, -1.25], [0.9, -0.95], [1, -0.4], [1, 0.4], [0.9, 0.95], [0.55, 1.25]].map(([out, up]) => new THREE.Vector2(out * r, up * r));
  add(p, new THREE.LatheGeometry(paper, 14), on(red ? 'kyotoRedLamp' : 'kyotoLamp'), x, y, z);
  for (const s of [-1, 1]) cyl(p, r * 0.6, r * 0.6, r * 0.2, cap, x, y + s * r * 1.3, z, 9);
  cyl(p, 0.01, 0.01, r * 1.4, cap, x, y + r * 2, z, 5);
}

export function lampRow(p, from, to, count, sag, r = 0.17) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), at = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    at.lerpVectors(a, b, t);
    paperLamp(p, at.x, at.y - sag * 4 * t * (1 - t) - r * 2.7, at.z, r, i % 2 === 1);
  }
}

export function standingLamp(p, x, y, z, height = 1) {
  soft(p, 0.36, 0.06, 0.36, wood('#4a2c20'), x, y + 0.03, z, 0.02);
  box(p, 0.25, height - 0.2, 0.25, glow('#ffc678', 1.05), x, y + height / 2, z);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(p, 0.035, height, 0.035, wood('#4a2c20'), x + dx * 0.14, y + height / 2, z + dz * 0.14);
  for (const at of [0.12, 0.5, 0.88]) box(p, 0.3, 0.025, 0.3, wood('#4a2c20'), x, y + height * at, z);
  soft(p, 0.4, 0.05, 0.4, wood('#4a2c20'), x, y + height, z, 0.02);
  halo(p, 1.3, height * 2, x, y + height / 2, z + 0.16, 0.4);
  pool(p, 2.4, 2.8, x, z + 0.4, 0.45, '#ff9a3c', y + 0.02);
}

export function board(p, text, w, h, x, y, z, { back = '#e2c08c', letters = '#241410', trim = '#4a2a1c' } = {}) {
  soft(p, w + 0.14, h + 0.14, 0.09, wood(trim), x, y, z, 0.02);
  sign(p, text, w, h, back, letters, x, y, z + 0.052, 0.3);
}

export function hangingSign(p, side, x, y, z, text, red) {
  const tall = text.length * 0.5 + 0.2;
  soft(p, 0.62, tall + 0.14, 0.26, wood('#3c2018'), x, y, z, 0.03);
  sign(p, text, 0.5, tall, red ? '#b8200e' : '#ffd890', red ? '#fff0c8' : '#3a120a', x, y, z + 0.14, red ? 0.6 : 0.62);
  halo(p, 2.4, tall + 1.8, x, y, z - 0.15, 0.42, red ? '#ff3c18' : '#ff9a3c');
  cyl(p, 0.03, 0.03, 0.9, ink, x + side * 0.2, y + tall / 2 + 0.16, z, 8).rotation.z = Math.PI / 2;
}

export function stoneLantern(p, x, y, z, size = 1) {
  const post = group(p, x, y, z), dark = on('concrete', '#a8a49a');
  post.scale.setScalar(size);
  cyl(post, 0.36, 0.42, 0.16, granite, 0, 0.08, 0, 6);
  cyl(post, 0.25, 0.32, 0.14, dark, 0, 0.23, 0, 6);
  lathe(post, [[0.15, 0.28], [0.13, 0.5], [0.155, 0.62], [0.155, 0.68], [0.13, 0.8], [0.15, 1.02]], granite, 0, 0, 0);
  cyl(post, 0.36, 0.2, 0.16, granite, 0, 1.1, 0, 6);
  cyl(post, 0.17, 0.17, 0.34, glow('#ffb45a', 1.1), 0, 1.34, 0, 6);
  for (let i = 0; i < 6; i++) box(post, 0.075, 0.34, 0.075, granite, Math.cos(i * Math.PI / 3) * 0.2, 1.34, Math.sin(i * Math.PI / 3) * 0.2);
  lathe(post, [[0.5, 1.5], [0.52, 1.56], [0.34, 1.66], [0.16, 1.82], [0.1, 1.86], [0, 1.86]], granite, 0, 0, 0);
  halo(post, 1.7, 1.5, 0, 1.36, 0.3, 0.4);
  lathe(post, [[0.05, 1.84], [0.12, 1.92], [0.11, 2.02], [0, 2.14]], dark, 0, 0, 0);
}

const lintel = (width, height, lift) => {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, lift);
  shape.quadraticCurveTo(0, -lift * 0.7, width / 2, lift);
  shape.lineTo(width / 2 + height * 0.35, lift + height);
  shape.quadraticCurveTo(0, height - lift * 0.7, -width / 2 - height * 0.35, lift + height);
  shape.closePath();
  return shape;
};

export function torii(p, x, y, z, width, height, words) {
  const gate = group(p, x, y, z), r = height * 0.036, span = width / 2;
  for (const s of [-1, 1]) {
    cyl(gate, r * 0.86, r, height, vermilion, s * span, height / 2, 0, 14).rotation.z = s * 0.02;
    cyl(gate, r * 1.3, r * 1.4, height * 0.09, ink, s * (span + 0.02), height * 0.045, 0, 14);
  }
  const beam = (shape, depth, finish, at) =>
    add(gate, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 7 }), finish, 0, at, -depth / 2);
  beam(lintel(width * 1.36, height * 0.06, height * 0.025), r * 2.6, vermilion, height * 0.965);
  beam(lintel(width * 1.42, height * 0.035, height * 0.025), r * 3.4, ink, height * 1.03);
  box(gate, width * 1.2, height * 0.05, r * 1.5, vermilion, 0, height * 0.8, 0);
  if (words) board(gate, words, height * 0.1, height * 0.13, 0, height * 0.905, r, { back: '#1a1618', letters: '#ffcf60', trim: '#c8902c' });
  return gate;
}
