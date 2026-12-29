import * as THREE from 'three';
import { add, box, soft, cyl, lantern, lampGlow, pane, sign, ring, group } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { snow, ice, timber, planks, packedSnow, iron, darkIron } from './materials.js';
import { snowCap, snowball, icicles } from './snow.js';
import { snowman, hangingBoard } from './street.js';
import { snowplough, redBus, buriedCar } from './vehicles.js';

const red = on('plastic', '#d81c28'), orange = on('plastic', '#f07010'), black = on('plastic', '#17171a');

function smallSnowmen(g) {
  soft(g, 2.1, 0.16, 0.8, planks('#8a5030'), 0, 0.1, 0, 0.03);
  snowman(g, -0.68, 0.14, 0, 0.6, '#d81c28');
  snowman(g, 0, 0.14, 0.05, 0.64, '#1868c0');
  snowman(g, 0.68, 0.14, 0, 0.6, '#f08a10');
}

function snowHeap(g) {
  snowCap(g, 2.2, 0.72, 1.1, 0, 0, 0, packedSnow);
  for (const [x, y, r] of [[-0.6, 0.55, 0.2], [0.35, 0.62, 0.24], [0.75, 0.4, 0.2]]) snowball(g, r, x, y, 0.2);
  for (const x of [-0.95, 0.95]) {
    cyl(g, 0.045, 0.045, 1, black, x, 0.5, 0.5, 10);
    for (let i = 0; i < 3; i++) cyl(g, 0.05, 0.05, 0.16, orange, x, 0.2 + i * 0.32, 0.5, 10);
  }
  soft(g, 1.96, 0.26, 0.05, orange, 0, 0.66, 0.6, 0.02);
  for (let i = 0; i < 6; i++) box(g, 0.14, 0.26, 0.012, black, -0.8 + i * 0.32, 0.66, 0.63).geometry.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, -0.45, 0, 0, 0));
}

function sledge(g) {
  for (const s of [-1, 1]) {
    soft(g, 2.1, 0.07, 0.08, red, 0, 0.07, s * 0.34, 0.02);
    ring(g, 0.16, 0.035, red, 1, 0.22, s * 0.34);
    for (const x of [-0.7, 0, 0.7]) box(g, 0.07, 0.22, 0.07, timber(), x, 0.18, s * 0.34);
  }
  soft(g, 1.95, 0.08, 0.85, planks('#c88850'), 0, 0.32, 0, 0.02);
  for (const [x, color] of [[-0.6, '#d81c28'], [0.02, '#1878b8'], [0.63, '#18906a']]) {
    soft(g, 0.52, 0.44, 0.6, on('plastic', color), x, 0.58, 0, 0.04);
    soft(g, 0.09, 0.455, 0.615, on('plastic', '#ffd24a'), x, 0.58, 0, 0.01);
    snowCap(g, 0.54, 0.12, 0.62, x, 0.79, 0);
  }
}

function iceLanterns(g) {
  snowCap(g, 2.1, 0.2, 0.9, 0, 0, 0, packedSnow);
  for (const x of [-0.7, 0, 0.7]) {
    cyl(g, 0.25, 0.29, 0.62, ice, x, 0.42, 0, 12);
    cyl(g, 0.16, 0.18, 0.44, glow('#ff9a30', 1.5), x, 0.44, 0.13, 12);
    cyl(g, 0.27, 0.27, 0.06, ice, x, 0.75, 0, 12);
    snowCap(g, 0.5, 0.12, 0.5, x, 0.76, 0);
    lampGlow(g, 1.1, 1.1, x, 0.45, 0.4, 0.5);
  }
}

function timberGate(g) {
  for (const x of [-1.05, 1.05]) {
    box(g, 0.2, 3, 0.2, timber('#9a5a34'), x, 1.5, 0);
    snowCap(g, 0.6, 0.32, 0.6, x, 0, 0, packedSnow);
    lantern(g, x, 2.1, 0.28, 0.17);
  }
  for (const y of [2.98, 2.5]) box(g, 2.6, 0.18, 0.22, timber('#9a5a34'), 0, y, 0);
  box(g, 2.9, 0.12, 0.8, planks('#4a3630'), 0, 3.12, 0);
  snowCap(g, 3, 0.5, 0.95, 0, 3.16, 0);
  icicles(g, 2.6, 3.06, 0.38);
  ['冬', 'ま', 'つ', 'り'].forEach((char, i) => {
    soft(g, 0.44, 1.02, 0.03, on('fabric', '#a81c22'), -0.69 + i * 0.46, 1.96, 0.1, 0.01);
    sign(g, char, 0.42, 0.98, '#a81c22', '#fff0d0', -0.69 + i * 0.46, 1.96, 0.12, 0.5);
  });
}

function liftBar(g) {
  for (const x of [-1.05, 1.05]) {
    cyl(g, 0.08, 0.08, 3, iron, x, 1.5, 0);
    for (let i = 0; i < 5; i++) cyl(g, 0.088, 0.088, 0.2, on('plastic', i % 2 ? '#f0f0f0' : '#d81c28'), x, 0.3 + i * 0.2, 0);
    snowCap(g, 0.6, 0.3, 0.6, x, 0, 0, packedSnow);
  }
  hangingBoard(g, 'リフト', 0, 2.5, 0, 1.95, 0.62, '#1660a8', '#ffffff');
  soft(g, 2.2, 0.36, 0.34, on('plastic', '#f4b818'), 0, 1.6, 0, 0.14);
  for (const x of [-0.8, -0.27, 0.27, 0.8]) soft(g, 0.16, 0.375, 0.355, black, x, 1.6, 0, 0.14);
  snowCap(g, 2, 0.16, 0.36, 0, 1.76, 0);
  for (const x of [-0.7, 0.7]) cyl(g, 0.03, 0.03, 0.5, darkIron, x, 1.98, 0, 8);
}

function igloo(g) {
  const dome = snowball(g, 1.06, 0, 0, -0.1);
  dome.scale.set(1, 1.95, 1.2);
  for (const [y, r] of [[0.5, 1.045], [0.95, 0.95], [1.4, 0.77], [1.78, 0.48]]) {
    const course = ring(g, r, 0.022, on('matte', '#6c8cc0'), 0, y, -0.1);
    course.rotation.x = Math.PI / 2;
    course.scale.y = 1.2;
  }
  add(g, new THREE.TorusGeometry(0.52, 0.17, 10, 24, Math.PI), snow, 0, 0.62, 1.12);
  for (const s of [-1, 1]) cyl(g, 0.17, 0.2, 0.66, snow, s * 0.52, 0.3, 1.12, 12);
  add(g, new THREE.CircleGeometry(0.45, 24, 0, Math.PI), glow('#ff9e3c', 1.15), 0, 0.62, 1.16);
  pane(g, 0.9, 0.64, glow('#e8782a', 1.05), 0, 0.31, 1.16);
  const table = group(g, 0, 0, 1.2);
  soft(table, 0.6, 0.08, 0.06, '#5a2818', 0, 0.34, 0, 0.02);
  for (const x of [-0.13, 0.13]) cyl(table, 0.06, 0.06, 0.12, '#7a2418', x, 0.44, 0, 12);
  lampGlow(g, 1.9, 1.9, 0, 0.6, 1.4, 0.5);
  lampGlow(g, 2.4, 3.4, 0, 0.028, 2.4, 0.5, true);
  for (const s of [-1, 1]) {
    lantern(g, s * 0.86, 0.32, 1.1, 0.17);
  }
  soft(g, 1.1, 0.42, 0.06, on('plastic', '#a81c22'), 0, 1.5, 1.02, 0.02);
  sign(g, '雪あかり', 1.02, 0.34, '#a81c22', '#fff0d0', 0, 1.5, 1.055, 0.7);
}

export const obstacles = {
  low: [smallSnowmen, snowHeap, sledge, iceLanterns],
  high: [timberGate, liftBar],
  full: [buriedCar, igloo, snowplough, redBus],
  vehicle: [snowplough, redBus],
};
