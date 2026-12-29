import { box, soft, cyl, ball, pane, group, sign, extrude, outlineShape, lampGlow } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { ribbon } from './land.js';
import { timber } from './road.js';
import { hydrangea } from './plants.js';

const TRACK = 12, steel = on('metal', '#a8a4a0'), dark = on('plastic', '#25282c');

export function railway(g, side) {
  ribbon(g, side, { surface: 'asphalt', color: '#c8b8a4', strength: 1.6 }, [[TRACK - 1.7, 0], [TRACK - 1.2, 0.2], [TRACK + 1.2, 0.2], [TRACK + 1.7, 0]], 0);
  for (let z = -11.7; z < 12; z += 0.6) box(g, 1.9, 0.12, 0.22, timber('#7c5a44'), side * TRACK, 0.24, z);
  for (const s of [-1, 1]) box(g, 0.08, 0.14, 24, steel, side * TRACK + s * 0.55, 0.36, 0);
}

export function platform(g, side) {
  const x = side * 8.6;
  soft(g, 2.8, 0.85, 17, on('concrete', '#d8d4c4'), x, 0.42, -1, 0.05);
  box(g, 0.3, 0.02, 17, on('plastic', '#f0b81c'), side * 9.6, 0.86, -1);
  for (let i = 0; i < 3; i++) box(g, 1.6, 0.28 * (3 - i), 0.4, on('concrete', '#c4c0b0'), x, 0.14 * (3 - i), 7.7 + i * 0.4);

  const hall = group(g, x - side * 0.25, 0.85, -3.5);
  box(hall, 0.1, 2.2, 5, timber('#c89868'), -side * 0.95, 1.1, 0);
  for (const s of [-1, 1]) {
    box(hall, 1.6, 2.2, 0.1, timber('#c89868'), -side * 0.1, 1.1, s * 2.5);
    pane(hall, 0.9, 0.8, on('shirakawaShoji'), -side * 0.1, 1.35, s * 2.5 + 0.06);
    box(hall, 0.12, 2.3, 0.12, timber('#8a6040'), side * 0.8, 1.15, s * 2.4);
  }
  for (const z of [-1.3, 0, 1.3]) pane(hall, 1, 0.75, on('shirakawaShoji'), -side * 1.01, 1.4, z).rotation.y = -side * Math.PI / 2;
  extrude(hall, outlineShape([[-1.6, 2.2], [0, 3.05], [1.6, 2.2]]), 5.9, on('metalPlate', '#c0503c'), 0, 0, 0, 0.02);
  soft(hall, 0.5, 0.08, 3.6, timber('#d8b080'), -side * 0.55, 0.5, 0, 0.02);
  sign(hall, 'ほたる駅', 1.7, 0.42, '#fff8e4', '#1f4a80', 0, 2.52, 2.98, 0.5);

  const board = group(g, x, 0.85, 3.4);
  for (const s of [-1, 1]) cyl(board, 0.05, 0.05, 1.9, dark, s * 0.85, 0.95, 0, 10);
  soft(board, 1.9, 0.95, 0.08, on('plastic', '#fbfaf4'), 0, 1.45, 0, 0.03);
  sign(board, 'ほたる駅', 1.6, 0.5, '#fbfaf4', '#22262c', 0, 1.56, 0.045, 0.35);
  box(board, 1.9, 0.12, 0.02, on('plastic', '#2f9a58'), 0, 1.17, 0.045);
  cyl(g, 0.05, 0.07, 3.6, on('metal', '#5a6468'), x + side * 0.7, 2.6, 5.6, 10);
  cyl(g, 0.06, 0.28, 0.16, on('metalPlate', '#4a7a6a'), x + side * 0.7, 4.4, 5.6, 18);
  ball(g, 0.11, glow('#ffe0a0', 1.15), x + side * 0.7, 4.28, 5.6);
  lampGlow(g, 1.8, 1.4, x + side * 0.7, 4.26, 5.75, 0.5);
  for (const z of [6, -9.6]) hydrangea(g, side * 6.6, 0, z, 0.8);
}

export function train(g, side) {
  const car = group(g, side * TRACK, 0.42, -2.5), long = 15, cream = on('carPaint', '#fbeccb'), red = on('carPaint', '#d83a1e');
  soft(car, 2.5, 1.15, long, red, 0, 1.15, 0, 0.12);
  soft(car, 2.5, 1.5, long, cream, 0, 2.35, 0, 0.18);
  soft(car, 2.3, 0.3, long - 0.3, on('metalPlate', '#8a949a'), 0, 3.15, 0, 0.12);
  box(car, 2.52, 0.12, long - 0.3, red, 0, 2.96, 0);
  box(car, 2, 0.5, long - 1.5, dark, 0, 0.42, 0);
  for (const z of [-5.2, -3.6, 3.6, 5.2]) for (const s of [-1, 1]) cyl(car, 0.38, 0.38, 0.12, dark, s * 0.6, 0.32, z, 20).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -4.5 + i * 1.5;
      soft(car, 0.05, 0.95, 1.28, dark, s * 1.25, 2.25, z, 0.02);
      pane(car, 1.14, 0.8, on('shirakawaCabin'), s * 1.281, 2.25, z).rotation.y = s * Math.PI / 2;
    }
    for (const z of [-6.3, 6.3]) {
      soft(car, 0.05, 1.95, 1, on('metalPlate', '#f0dcb0'), s * 1.25, 1.8, z, 0.02);
      pane(car, 0.6, 0.8, on('shirakawaCabin'), s * 1.281, 2.25, z).rotation.y = s * Math.PI / 2;
    }
  }
  const nose = long / 2;
  for (const x of [-0.78, 0, 0.78]) {
    soft(car, 0.7, 0.92, 0.06, dark, x, 2.28, nose, 0.02);
    pane(car, 0.6, 0.8, on('shirakawaCabin'), x, 2.28, nose + 0.034);
  }
  for (const x of [-0.8, 0.8]) {
    ball(car, 0.15, glow('#fff0c8', 1.25), x, 1.35, nose + 0.02);
    lampGlow(car, 1.6, 1.4, x, 1.35, nose + 0.25, 0.6);
  }
  sign(car, 'ほたる', 0.8, 0.3, '#fbeccb', '#d83a1e', 0, 2.9, nose + 0.03, 0.8);
  soft(car, 2.1, 0.22, 0.2, dark, 0, 0.62, nose + 0.05, 0.04);
}

export function railCrossing(g, side, z) {
  const spot = group(g, side * 9.6, 0, z), yellow = on('plastic', '#f4c01c');
  for (let i = 0; i < 7; i++) cyl(spot, 0.065, 0.065, 0.45, i % 2 ? on('plastic', '#1c1c20') : yellow, 0, 0.22 + i * 0.45, 0, 12);
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) {
    const arm = box(spot, 0.3, 0.17, 0.05, i % 2 ? on('plastic', '#1c1c20') : yellow, i * 0.24, 2.85 + s * i * 0.24, 0.09);
    arm.rotation.z = s * Math.PI / 4;
  }
  soft(spot, 1, 0.34, 0.1, on('plastic', '#1c1c20'), 0, 2.15, 0.08, 0.05);
  for (const s of [-1, 1]) cyl(spot, 0.12, 0.12, 0.03, on('plastic', '#a01c18'), s * 0.32, 2.15, 0.14, 20).rotation.x = Math.PI / 2;
  for (const dz of [-1.4, -0.7, 0, 0.7, 1.4]) box(g, 4.4, 0.1, 0.62, timber(pick(['#c89a6c', '#b88a5c'])), side * TRACK, 0.36, z - 3 + dz + rand(-0.02, 0.02));
}
