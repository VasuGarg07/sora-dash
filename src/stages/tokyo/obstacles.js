import * as THREE from 'three';
import { box, soft, cyl, ball, lantern, lampGlow, ring, lathe, pane, sign, sideProfile, outlineShape } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';

const steel = on('metal', '#a8abb2'), dark = on('plastic', '#1b1c20'), chrome = on('chrome', '#e4e4e8');
const glass = on('glass', '#3c4a58');

function wheel(g, x, z, r = 0.34) {
  const side = Math.sign(x);
  const tyre = lathe(g, [[r * 0.6, -0.11], [r * 0.92, -0.11], [r, -0.07], [r, 0.07], [r * 0.92, 0.11], [r * 0.6, 0.11]], on('rubber', '#17171a'), x, r, z);
  tyre.rotation.z = Math.PI / 2;
  cyl(g, r * 0.62, r * 0.62, 0.17, on('metal', '#c4c7cc'), x, r, z, 28).rotation.z = Math.PI / 2;
  cyl(g, r * 0.2, r * 0.2, 0.2, chrome, x, r, z, 18).rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    cyl(g, r * 0.13, r * 0.13, 0.02, '#2a2b30', x + side * 0.082, r + Math.cos(a) * r * 0.4, z + Math.sin(a) * r * 0.4, 12).rotation.z = Math.PI / 2;
  }
}

function bodyShape(points, arches, floor, r) {
  const shape = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)));
  for (const z of arches) {
    shape.lineTo(z - r, floor);
    shape.absarc(z, floor, r, Math.PI, 0, true);
  }
  shape.closePath();
  return shape;
}

function headlight(g, x, y, z, w = 0.42, h = 0.2) {
  soft(g, w + 0.05, h + 0.05, 0.08, dark, x, y, z, 0.04);
  soft(g, w * 0.94, h * 0.9, 0.09, chrome, x, y, z + 0.008, 0.04);
  for (const s of [-1, 1]) cyl(g, h * 0.36, h * 0.36, 0.02, glow('#ffe7b8', 1.1), x + s * w * 0.23, y, z + 0.058, 20).rotation.x = Math.PI / 2;
  lampGlow(g, 0.95, 0.7, x, y, z + 0.12, 0.62);
  lampGlow(g, 1.7, 5, x, 0.026, z + 2.7, 0.42, true);
}

function plate(g, y, z, text) {
  soft(g, 0.5, 0.22, 0.02, '#f0efe8', 0, y, z, 0.01);
  sign(g, text, 0.44, 0.17, '#f0efe8', '#1f5a3a', 0, y, z + 0.018, 0.1);
}

function taxi(g) {
  const yellow = on('carPaint', '#e89a10');
  sideProfile(g, bodyShape([[1.72, 0.3], [1.8, 0.45], [1.78, 0.74], [1.62, 0.9], [0.92, 1], [-1.7, 1.02], [-1.8, 0.85], [-1.78, 0.34], [-1.7, 0.28]], [-1.12, 1.12], 0.28, 0.42), 1.84, yellow, 0.07);
  sideProfile(g, outlineShape([[0.98, 0.96], [0.42, 1.56], [-1.42, 1.56], [-1.68, 0.98]]), 1.6, glass, 0.04);
  soft(g, 1.62, 0.09, 1.86, yellow, 0, 1.6, -0.5, 0.045);
  for (const s of [-1, 1]) {
    for (const [z, tilt] of [[0.7, -0.75], [-0.35, 0], [-1.56, 0.35]]) box(g, 0.06, tilt === -0.75 ? 0.86 : 0.64, 0.08, yellow, s * 0.8, 1.28, z).rotation.x = tilt;
    soft(g, 0.2, 0.15, 0.1, yellow, s * 1.02, 1.08, 0.72, 0.04);
    headlight(g, s * 0.68, 0.74, 1.85, 0.4, 0.19);
    for (const z of [0.05, -0.8]) soft(g, 0.03, 0.035, 0.18, chrome, s * 0.93, 0.86, z, 0.01);
    for (const z of [-1.12, 1.12]) wheel(g, s * 0.82, z);
    pane(g, 3, 0.09, on('plastic', '#b81820'), s * 0.925, 0.66, -0.1).rotation.y = s * Math.PI / 2;
  }
  soft(g, 1.84, 0.24, 0.2, dark, 0, 0.42, 1.76, 0.06);
  for (let i = 0; i < 4; i++) soft(g, 0.86, 0.022, 0.03, chrome, 0, 0.64 + i * 0.05, 1.9, 0.01);
  plate(g, 0.43, 1.875, 'TK 58-20');
  soft(g, 0.64, 0.24, 0.26, glow('#ffe9b0', 1.1), 0, 1.78, -0.35, 0.07);
  sign(g, 'TAXI', 0.56, 0.18, '#fff0c8', '#a8201c', 0, 1.78, -0.212, 1);
  for (const s of [-1, 1]) cyl(g, 0.008, 0.008, 0.6, dark, s * 0.32, 1.12, 0.93, 6).rotation.set(-0.75, 0, s * 1.05);
}

function deliveryTruck(g) {
  const green = on('carPaint', '#17633f');
  box(g, 1.7, 0.16, 3.6, dark, 0, 0.56, -0.1);
  soft(g, 2, 2.1, 2.45, on('carPaint', '#ecebe6'), 0, 1.78, -0.72, 0.05);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) box(g, 0.02, 1.9, 0.03, steel, s * 1.005, 1.78, -1.8 + i * 0.43);
  for (const y of [0.74, 2.82]) box(g, 2.04, 0.06, 2.48, steel, 0, y, -0.72);
  box(g, 2.03, 0.3, 2.3, on('carPaint', '#2c8a58'), 0, 1.35, -0.72);
  sideProfile(g, bodyShape([[1.84, 0.4], [1.9, 0.6], [1.88, 1.28], [1.7, 2.1], [1.5, 2.22], [0.6, 2.22], [0.6, 0.4]], [], 0.4, 0.4), 1.86, green, 0.08);
  const lean = -0.22;
  box(g, 1.72, 0.88, 0.05, dark, 0, 1.72, 1.9).rotation.x = lean;
  box(g, 1.6, 0.76, 0.05, glass, 0, 1.72, 1.915).rotation.x = lean;
  for (const s of [-1, 1]) cyl(g, 0.01, 0.01, 0.62, dark, s * 0.36, 1.46, 2.0, 6).rotation.set(lean, 0, s * 1.15);
  for (const s of [-1, 1]) {
    const window = soft(g, 0.03, 0.62, 0.72, glass, s * 0.94, 1.68, 1.18, 0.012);
    window.rotation.x = 0;
    headlight(g, s * 0.66, 0.86, 1.92);
    box(g, 0.05, 0.05, 0.4, dark, s * 1.05, 1.95, 1.9);
    soft(g, 0.17, 0.34, 0.07, dark, s * 1.12, 1.78, 2.08, 0.03);
    for (const z of [-1.3, 1.2]) wheel(g, s * 0.82, z, 0.38);
    ball(g, 0.05, glow('#ff9a28', 1.8), s * 0.86, 2.28, 1.45);
  }
  soft(g, 1.94, 0.26, 0.18, on('plastic', '#c4c6c8'), 0, 0.5, 1.92, 0.05);
  for (let i = 0; i < 4; i++) soft(g, 0.8, 0.03, 0.03, chrome, 0, 0.98 + i * 0.07, 1.98, 0.01);
  plate(g, 0.52, 2.02, 'TK 11-07');
  sign(g, 'EXPRESS', 1.5, 0.4, '#ecebe6', '#17633f', 0, 2.55, 0.515, 0.25);
}

function wood(color = '#7a4c2c') {
  return { surface: 'bark', color, strength: 1.4 };
}

function ramenCart(g) {
  soft(g, 1.95, 1, 1.6, wood('#c98a5c'), 0, 0.85, 0, 0.03);
  soft(g, 2.06, 0.07, 1.75, wood('#f0c090'), 0, 1.38, 0, 0.02);
  for (const x of [-0.92, 0.92]) for (const z of [-0.7, 0.7]) box(g, 0.08, 1.5, 0.08, wood('#a06a44'), x, 2.1, z);
  for (const s of [-1, 1]) box(g, 2.3, 0.07, 1.2, on('metalPlate', '#c86a50'), 0, 2.95, s * 0.52).rotation.x = s * 0.28;
  [...'RAMEN'].forEach((char, i) => {
    soft(g, 0.37, 0.55, 0.02, on('fabric', '#a81c22'), -0.77 + i * 0.385, 2.5, 0.86, 0.008);
    sign(g, char, 0.35, 0.5, '#a81c22', '#f4e8cc', -0.77 + i * 0.385, 2.5, 0.88, 0.45);
  });
  pane(g, 1.7, 0.85, on('shop'), 0, 1.86, -0.6);
  for (const x of [-0.5, 0.1, 0.6]) {
    lathe(g, [[0.09, 0], [0.12, 0.02], [0.23, 0.17], [0.215, 0.17], [0.1, 0.05], [0, 0.04]], on('plastic', '#f2ece0'), x, 1.42, 0.45);
    cyl(g, 0.19, 0.19, 0.01, on('plastic', '#b8722c'), x, 1.55, 0.45);
  }
  cyl(g, 0.26, 0.26, 0.4, steel, -0.6, 1.6, -0.2, 28);
  for (const x of [-1, 1]) {
    lantern(g, x, 2.2, 0.95, 0.2);
    wheel(g, x * 0.98, 0, 0.42);
  }
}

function roadworkBarrier(g) {
  for (const x of [-0.75, 0.75]) {
    for (const s of [-1, 1]) cyl(g, 0.03, 0.03, 1, steel, x, 0.47, s * 0.17, 12).rotation.x = -s * 0.34;
    cyl(g, 0.07, 0.08, 0.05, dark, x, 0.98, 0);
    lathe(g, [[0.1, 0], [0.11, 0.05], [0.09, 0.15], [0, 0.19]], glow('#ff3a20', 2), x, 1, 0);
  }
  for (const y of [0.42, 0.74]) {
    soft(g, 2, 0.24, 0.05, on('plastic', '#e8b010'), 0, y, 0.1, 0.02);
    for (let i = 0; i < 6; i++) box(g, 0.14, 0.24, 0.012, on('plastic', '#17171a'), -0.82 + i * 0.33, y, 0.13).geometry.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, -0.45, 0, 0, 0));
  }
}

function trafficCones(g) {
  const orange = on('plastic', '#e84410');
  for (const x of [-0.7, 0, 0.7]) {
    soft(g, 0.54, 0.06, 0.54, on('rubber', '#202024'), x, 0.03, 0, 0.02);
    lathe(g, [[0.23, 0.05], [0.21, 0.09], [0.055, 0.88], [0.04, 0.9], [0, 0.9]], orange, x, 0, 0);
    lathe(g, [[0.172, 0.33], [0.128, 0.55]], on('plastic', '#f2f2f0'), x, 0, 0);
    lathe(g, [[0.112, 0.64], [0.084, 0.77]], on('plastic', '#f2f2f0'), x, 0, 0);
  }
  for (let i = 0; i < 7; i++) cyl(g, 0.026, 0.026, 0.23, on('plastic', i % 2 ? '#17171a' : '#e8b010'), -0.69 + i * 0.23, 0.82, 0, 12).rotation.z = Math.PI / 2;
}

function drinkCrates(g) {
  [[-0.66, 0, '#b01c24'], [0, 0, '#d89a14'], [0.66, 0, '#1c5496'], [-0.33, 0.4, '#d89a14'], [0.33, 0.4, '#b01c24']].forEach(([x, y, color]) => {
    const shell = on('plastic', color);
    soft(g, 0.62, 0.05, 0.46, shell, x, y + 0.03, 0, 0.02);
    for (const s of [-1, 1]) {
      for (const h of [0.12, 0.3]) soft(g, 0.62, 0.09, 0.035, shell, x, y + h, s * 0.215, 0.012);
      for (const h of [0.12, 0.3]) soft(g, 0.035, 0.09, 0.46, shell, x + s * 0.295, y + h, 0, 0.012);
      for (const t of [-1, 1]) soft(g, 0.06, 0.36, 0.06, shell, x + s * 0.28, y + 0.18, t * 0.2, 0.015);
    }
    for (const dx of [-0.2, 0, 0.2]) for (const dz of [-0.11, 0.11]) {
      lathe(g, [[0, 0], [0.065, 0.01], [0.068, 0.2], [0.028, 0.3], [0.026, 0.38], [0, 0.385]], on('glass', '#4a7a34'), x + dx, y + 0.06, dz);
      cyl(g, 0.03, 0.03, 0.02, on('gold', '#e0b040'), x + dx, y + 0.45, dz, 10);
    }
  });
}

function norenGate(g) {
  for (const x of [-1.05, 1.05]) {
    cyl(g, 0.09, 0.1, 3, wood('#b07850'), x, 1.5, 0);
    soft(g, 0.32, 0.16, 0.32, on('concrete', '#b8b4ac'), x, 0.08, 0, 0.03);
  }
  soft(g, 2.6, 0.16, 0.22, wood('#c08a60'), 0, 2.92, 0, 0.02);
  for (const s of [-1, 1]) box(g, 2.9, 0.06, 0.55, on('metalPlate', '#5a6070'), 0, 3.12, s * 0.24).rotation.x = s * 0.35;
  cyl(g, 0.05, 0.05, 2.9, on('metalPlate', '#4a5060'), 0, 3.24, 0).rotation.z = Math.PI / 2;
  [...'BAR'].forEach((char, i) => {
    soft(g, 0.64, 1.35, 0.03, on('fabric', '#1c2c5c'), -0.67 + i * 0.67, 2.12, 0, 0.01);
    sign(g, char, 0.6, 1.2, '#1c2c5c', '#efe8d8', -0.67 + i * 0.67, 2.12, 0.022, 0.4);
  });
  for (const x of [-1.05, 1.05]) lantern(g, x, 2.35, 0.26, 0.18);
}

function heightLimitBar(g) {
  for (const x of [-1.05, 1.05]) {
    cyl(g, 0.07, 0.07, 3, steel, x, 1.5, 0);
    for (let i = 0; i < 4; i++) cyl(g, 0.078, 0.078, 0.18, on('plastic', i % 2 ? '#17171a' : '#e8b010'), x, 0.3 + i * 0.18, 0);
    cyl(g, 0.15, 0.17, 0.12, on('concrete', '#c4c0b8'), x, 0.06, 0);
  }
  soft(g, 2.25, 1.25, 0.1, on('metalPlate', '#e8b010'), 0, 2.05, 0, 0.03);
  sign(g, 'LOW BAR', 2.05, 0.6, '#17171a', '#ffc830', 0, 2.28, 0.056, 0.8);
  for (let i = 0; i < 6; i++) box(g, 0.17, 0.3, 0.012, on('plastic', '#17171a'), -0.85 + i * 0.34, 1.68, 0.056).rotation.z = -0.5;
  for (const x of [-0.8, 0.8]) ring(g, 0.07, 0.03, glow('#ff3a20', 2), x, 2.82, 0);
}

ramenCart.steams = true;

export const obstacles = {
  low: [roadworkBarrier, trafficCones, drinkCrates],
  high: [norenGate, heightLimitBar],
  full: [deliveryTruck, taxi, ramenCart],
  vehicle: [deliveryTruck, taxi],
};
