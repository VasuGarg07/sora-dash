import * as THREE from 'three';
import { add, box, soft, cyl, pane, group, extrude, outlineShape, lantern } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { chance } from '../../art/random.js';
import { stone, timber, darkIron } from './materials.js';
import { snowCap, icicles } from './snow.js';
import { smoke } from './moving.js';

export function facing(g, side, z, front) {
  const lot = group(g, side * front, 0.1, z);
  lot.rotation.y = -side * Math.PI / 2;
  return lot;
}

export function nearEnd(lot, side, width, depth) {
  const end = group(lot, side * width / 2, 0, -depth / 2);
  end.rotation.y = side * Math.PI / 2;
  return end;
}

export function gabled(p, { wide, deep, tall, rise, wall, roof, snowy = 0.5, overhang = 0.45 }) {
  const body = outlineShape([[-wide / 2, 0], [-wide / 2, tall], [0, tall + rise], [wide / 2, tall], [wide / 2, 0]]);
  extrude(p, body, deep - 0.02, wall, 0, 0, -deep / 2, 0.01);
  const angle = Math.atan2(rise, wide / 2), slope = Math.hypot(wide / 2, rise) + overhang, length = deep + 1;
  for (const s of [-1, 1]) {
    const slab = group(p, s * wide / 4, tall + rise / 2, -deep / 2);
    slab.rotation.z = -s * angle;
    box(slab, slope, 0.18, length, roof, s * overhang / 2, 0.08, 0);
    snowCap(slab, slope + 0.62, snowy, length + 0.16, s * (overhang / 2 - 0.25), 0.14, 0);
    const eave = group(p, s * (wide / 2 + Math.cos(angle) * overhang * 0.9), tall - Math.sin(angle) * overhang, -deep / 2);
    eave.rotation.y = Math.PI / 2;
    icicles(eave, length - 0.4, 0, 0);
  }
}

export function litWindow(g, x, y, w, h, frame = timber('#5a3826')) {
  pane(g, w, h, chance(0.85) ? on('room') : on('glass', '#4a5a78'), x, y, 0.04);
  for (const s of [-1, 1]) {
    box(g, 0.1, h + 0.16, 0.14, frame, x + s * w / 2, y, 0.06);
    box(g, w + 0.18, 0.1, 0.14, frame, x, y + s * h / 2, 0.06);
  }
  box(g, 0.05, h, 0.08, frame, x, y, 0.06);
  box(g, w, 0.05, 0.08, frame, x, y + h * 0.1, 0.06);
  box(g, w + 0.36, 0.08, 0.3, frame, x, y - h / 2 - 0.08, 0.12);
  snowCap(g, w + 0.4, 0.15, 0.34, x, y - h / 2 - 0.05, 0.15);
}

export function archedWindow(g, x, y, w, h) {
  pane(g, w, h, on('room'), x, y, 0.05);
  add(g, new THREE.CircleGeometry(w / 2, 18, 0, Math.PI), glow('#d98a38', 1), x, y + h / 2, 0.05);
  add(g, new THREE.TorusGeometry(w / 2 + 0.09, 0.1, 6, 18, Math.PI), stone('#e8dccb'), x, y + h / 2, 0.06);
  for (const s of [-1, 1]) box(g, 0.18, h, 0.16, stone('#e8dccb'), x + s * (w / 2 + 0.09), y, 0.06);
  for (const dx of [-w / 6, w / 6]) box(g, 0.05, h + w * 0.46, 0.07, darkIron, x + dx, y + w * 0.23, 0.08);
  for (const dy of [0, h / 2]) box(g, w, 0.06, 0.07, darkIron, x, y + dy, 0.08);
  box(g, w + 0.5, 0.12, 0.34, stone('#e8dccb'), x, y - h / 2 - 0.05, 0.12);
  snowCap(g, w + 0.5, 0.16, 0.36, x, y - h / 2, 0.15);
}

export function door(g, x, w = 1.1, color = '#8a4a2c') {
  soft(g, w + 0.24, 2.5, 0.12, timber('#4a2c20'), x, 1.35, 0.04, 0.02);
  soft(g, w, 2.25, 0.12, timber(color), x, 1.27, 0.09, 0.02);
  pane(g, w * 0.62, 0.9, on('room'), x, 1.72, 0.16);
  cyl(g, 0.03, 0.03, 0.4, on('gold', '#e0b040'), x + w * 0.38, 1.15, 0.2, 8);
  box(g, w + 0.8, 0.1, 1, timber('#5a3826'), x, 2.75, 0.45);
  snowCap(g, w + 0.95, 0.28, 1.1, x, 2.8, 0.47);
  lantern(g, x - w / 2 - 0.35, 2.05, 0.35, 0.16);
}

export function chimney(p, x, y, z) {
  box(p, 0.8, 1.8, 0.8, on('brick', '#d8a08c'), x, y, z);
  snowCap(p, 0.95, 0.36, 0.95, x, y + 0.9, z);
  smoke(p, x, y + 1.25, z);
}
