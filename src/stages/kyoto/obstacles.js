import * as THREE from 'three';
import { add, box, soft, cyl, ball, group, lathe, ring, sign, sideProfile, outlineShape } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { cloth } from './living.js';
import { halo, pool, wood, vermilion, ink, granite, paperLamp, board, torii, stoneLantern, gabledRoof } from './crafts.js';

const chrome = on('chrome', '#e8e4dc'), cane = on('plastic', '#dcb84c'), rope = on('fabric', '#f2e2b0');

export function barrel(g, x, y, z) {
  cyl(g, 0.33, 0.31, 0.58, on('kyotoBarrel'), x, y + 0.3, z, 24).rotation.y = -Math.PI * 0.75;
  cyl(g, 0.29, 0.29, 0.04, wood('#d8a868'), x, y + 0.6, z, 24);
  for (const at of [0.03, 0.57]) ring(g, 0.315, 0.035, rope, x, y + at, z).rotation.x = Math.PI / 2;
}

function sakeBarrels(g) {
  soft(g, 2.15, 0.14, 0.8, wood('#7a4630'), 0, 0.07, 0, 0.02);
  for (const x of [-0.7, 0, 0.7]) barrel(g, x, 0.14, 0);
}

function bambooBarrier(g) {
  for (const x of [-0.95, 0, 0.95]) cyl(g, 0.06, 0.06, 0.95, cane, x, 0.48, 0, 10);
  for (const y of [0.24, 0.82]) cyl(g, 0.055, 0.055, 2.2, cane, 0, y, 0.07, 10).rotation.z = Math.PI / 2;
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) cyl(g, 0.026, 0.026, 0.86, on('plastic', '#eccc68'), -0.84 + i * 0.24, 0.53, 0.03 * s, 7).rotation.z = s * 0.6;
  for (const x of [-0.95, 0, 0.95]) {
    for (const y of [0.24, 0.82]) soft(g, 0.15, 0.13, 0.16, ink, x, y, 0.05, 0.03);
    ball(g, 0.08, on('fabric', '#e02420'), x, 0.97, 0);
  }
}

function teaBench(g) {
  soft(g, 2.1, 0.1, 0.9, wood('#8a5a3c'), 0, 0.46, 0, 0.02);
  soft(g, 1.9, 0.06, 0.96, on('fabric', '#e01e1e'), 0, 0.52, 0, 0.02);
  for (const s of [-1, 1]) soft(g, 1.9, 0.3, 0.02, on('fabric', '#d01a1a'), 0, 0.38, s * 0.48, 0.008);
  for (const x of [-0.9, 0.9]) for (const z of [-0.34, 0.34]) box(g, 0.1, 0.44, 0.1, wood('#5c3a2e'), x, 0.22, z);
  cyl(g, 0.26, 0.26, 0.04, ink, -0.45, 0.58, 0, 24);
  lathe(g, [[0.05, 0], [0.13, 0.08], [0.12, 0.13], [0.07, 0.16], [0, 0.18]], on('plastic', '#2c5a4a'), -0.48, 0.6, 0);
  for (const x of [0.2, 0.5, 0.8]) {
    cyl(g, 0.09, 0.06, 0.12, on('plastic', '#f4ead4'), x, 0.61, 0.1, 16);
    cyl(g, 0.075, 0.075, 0.01, on('plastic', '#7ca032'), x, 0.67, 0.1, 16);
  }
}

function littleTorii(g) {
  const gate = torii(g, 0, 0, 0, 2.1, 3);
  box(gate, 2.05, 0.75, 0.08, wood('#7a2c1c'), 0, 2.02, 0);
  for (let i = 0; i < 9; i++) box(gate, 0.06, 0.75, 0.13, vermilion, -0.92 + i * 0.23, 2.02, 0);
  box(gate, 2.2, 0.14, 0.18, vermilion, 0, 1.62, 0);
  for (let i = 0; i < 20; i++) cyl(gate, 0.08, 0.08, 0.13, rope, -0.98 + i * 0.103, 1.56 - 0.08 * Math.sin((i + 0.5) / 20 * Math.PI), 0.14, 10).rotation.z = 0.9;
  for (const x of [-0.66, 0, 0.66]) for (let i = 0; i < 3; i++) box(gate, 0.13, 0.13, 0.012, on('plastic', '#ffffff'), x + (i % 2 ? 0.06 : -0.03), 1.46 - i * 0.1, 0.23).rotation.z = 0.3;
  board(gate, '参道', 0.86, 0.42, 0, 2.04, 0.12, { back: '#1a1618', letters: '#ffcf60', trim: '#c8902c' });
}

function norenBeam(g) {
  for (const x of [-1.05, 1.05]) {
    cyl(g, 0.09, 0.1, 2.9, wood('#7a4630'), x, 1.45, 0, 12);
    soft(g, 0.34, 0.18, 0.34, granite, x, 0.09, 0, 0.03);
    paperLamp(g, x, 2.05, 0.32, 0.2);
  }
  box(g, 2.5, 0.16, 0.18, wood('#7a4630'), 0, 2.74, 0);
  gabledRoof(g, 2.8, 1.1, 0.4, 0, 2.9, 0);
  add(g, new THREE.PlaneGeometry(1.95, 1.3, 9, 6), cloth('湯豆腐', '#6a1f7c'), 0, 2.02, 0);
}

function teaStall(g) {
  soft(g, 2, 0.95, 1.3, wood('#a8683c'), 0, 0.55, 0, 0.03);
  soft(g, 2.12, 0.08, 1.45, wood('#dca468'), 0, 1.06, 0, 0.02);
  for (const x of [-0.92, 0.92]) for (const z of [-0.55, 0.55]) box(g, 0.09, 1.5, 0.09, wood('#6a4030'), x, 1.8, z);
  box(g, 1.8, 1.3, 0.05, on('kyotoShoji'), 0, 1.7, -0.52);
  gabledRoof(g, 2.35, 1.9, 0.6, 0, 2.55, 0);
  [...'抹茶'].forEach((char, i) => {
    soft(g, 0.8, 0.5, 0.03, on('fabric', '#2c6a38'), -0.42 + i * 0.84, 2.24, 0.62, 0.01);
    sign(g, char, 0.5, 0.44, '#2c6a38', '#fff4dc', -0.42 + i * 0.84, 2.24, 0.64, 0.45);
  });
  sign(g, 'だんご', 1.5, 0.5, '#f0d09a', '#8a1c14', 0, 0.62, 0.66, 0.3);
  for (let i = 0; i < 5; i++) {
    cyl(g, 0.012, 0.012, 0.42, wood('#e8c890'), -0.7 + i * 0.2, 1.3, 0.3, 5);
    ['#f0a0b0', '#fff4e4', '#8ab050'].forEach((tone, k) => ball(g, 0.07, on('plastic', tone), -0.7 + i * 0.2, 1.24 + k * 0.12, 0.3));
  }
  lathe(g, [[0.2, 0], [0.26, 0.1], [0.24, 0.28], [0.1, 0.34], [0, 0.4]], on('metal', '#4a4644'), 0.6, 1.1, 0.1);
  for (const x of [-1.02, 1.02]) paperLamp(g, x, 1.95, 0.72, 0.2);
}

function greatLantern(g) {
  soft(g, 1.7, 0.26, 1.5, granite, 0, 0.13, 0, 0.04);
  stoneLantern(g, 0, 0.22, 0, 1.45);
  const cord = ring(g, 0.27, 0.06, rope, 0, 1.2, 0);
  cord.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) cyl(g, 0.045, 0.045, 0.75, vermilion, s * 0.78, 0.6, z, 10);
  for (const s of [-1, 1]) box(g, 1.62, 0.07, 0.07, vermilion, 0, 0.92, s * 0.5);
  for (const s of [-1, 1]) box(g, 0.07, 0.07, 1.06, vermilion, s * 0.78, 0.92, 0);
}

function spokedWheel(g, x, r, z = 0) {
  const spin = group(g, x, r, z);
  spin.rotation.y = Math.PI / 2;
  ring(spin, r - 0.04, 0.04, on('rubber', '#1c181a'), 0, 0, 0);
  ring(spin, r - 0.09, 0.025, on('gold', '#e0b050'), 0, 0, 0);
  cyl(spin, 0.09, 0.09, 0.18, on('gold', '#e0b050'), 0, 0, 0, 14).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) cyl(spin, 0.015, 0.015, r * 1.8, on('gold', '#e0b050'), 0, 0, 0, 6).rotation.z = i * Math.PI / 8;
}

function rickshaw(g) {
  const black = on('carPaint', '#201418'), red = on('fabric', '#d81e22');
  for (const x of [-0.82, 0.82]) {
    spokedWheel(g, x, 0.62, -0.3);
    cyl(g, 0.035, 0.04, 2.3, black, x * 0.62, 0.66, 1.2, 10).rotation.x = Math.PI / 2 + 0.06;
    paperLamp(g, x * 0.98, 1.2, 0.5, 0.17);
  }
  cyl(g, 0.035, 0.035, 1.1, black, 0, 0.6, 2.32, 10).rotation.z = Math.PI / 2;
  cyl(g, 0.04, 0.04, 1.6, chrome, 0, 0.62, -0.3, 10).rotation.z = Math.PI / 2;
  soft(g, 1.2, 0.12, 1.15, black, 0, 0.72, 0.1, 0.05);
  soft(g, 1.24, 0.42, 0.9, black, 0, 0.98, -0.34, 0.1);
  soft(g, 1.04, 0.16, 0.8, red, 0, 1.24, -0.26, 0.06);
  soft(g, 1.12, 0.85, 0.2, red, 0, 1.6, -0.72, 0.08).rotation.x = -0.14;
  for (const s of [-1, 1]) {
    soft(g, 0.14, 0.5, 0.85, black, s * 0.6, 1.34, -0.32, 0.06);
    soft(g, 0.17, 0.05, 0.7, on('gold', '#e0b050'), s * 0.6, 1.61, -0.3, 0.02);
  }
  for (let i = 0; i < 7; i++) {
    const a = 0.1 + i * 0.27, r = 0.98;
    soft(g, 1.36, 0.05, 0.33, on('fabric', i % 2 ? '#a81420' : '#d02028'), 0, 1.5 + Math.sin(a + 0.5) * r, -0.55 - Math.cos(a + 0.5) * r * 0.62, 0.02).rotation.x = -(Math.PI / 2 - a * 0.94 - 0.36);
  }
  for (const s of [-1, 1]) sideProfile(g, outlineShape([[-1.02, 1.5], [-1.05, 1.95], [-0.86, 2.32], [-0.5, 2.46], [-0.1, 2.38], [-0.62, 1.6]]), 0.05, on('fabric', '#a81420'), 0.01).position.x = s * 0.67;
}

function van(g) {
  const green = on('carPaint', '#1f6a50'), cream = on('carPaint', '#f8e6c0'), glass = on('glass', '#4a5a64');
  sideProfile(g, outlineShape([[1.75, 0.42], [1.86, 0.7], [1.8, 1.15], [-1.75, 1.15], [-1.78, 0.42]]), 1.8, green, 0.09);
  sideProfile(g, outlineShape([[1.76, 1.14], [1.58, 1.72], [1.34, 2.18], [1.1, 2.3], [-1.6, 2.3], [-1.74, 2.12], [-1.76, 1.14]]), 1.74, cream, 0.09);
  const slope = -0.42;
  soft(g, 1.46, 0.74, 0.05, ink, 0, 1.62, 1.68, 0.02).rotation.x = slope;
  for (const s of [-1, 1]) {
    soft(g, 0.66, 0.64, 0.06, glass, s * 0.35, 1.62, 1.695, 0.02).rotation.x = slope;
    soft(g, 0.03, 0.56, 0.72, glass, s * 0.88, 1.66, 0.85, 0.01);
    soft(g, 0.03, 0.56, 1.6, on('kyotoWood', '#c88a50'), s * 0.88, 1.66, -0.7, 0.01);
    cyl(g, 0.2, 0.2, 0.09, chrome, s * 0.6, 0.86, 1.92, 24).rotation.x = Math.PI / 2;
    cyl(g, 0.16, 0.16, 0.1, glow('#ffe2a8', 1.15), s * 0.6, 0.86, 1.935, 24).rotation.x = Math.PI / 2;
    halo(g, 1.1, 0.9, s * 0.6, 0.86, 2.02, 0.6);
    pool(g, 1.7, 5, s * 0.6, 4.4, 0.45);
    for (const z of [-1.15, 1.15]) {
      cyl(g, 0.38, 0.38, 0.22, on('rubber', '#1c1a1c'), s * 0.8, 0.38, z, 26).rotation.z = Math.PI / 2;
      cyl(g, 0.2, 0.2, 0.24, on('metal', '#f0e4c8'), s * 0.8, 0.38, z, 20).rotation.z = Math.PI / 2;
    }
  }
  soft(g, 1.84, 0.14, 0.14, chrome, 0, 0.5, 1.9, 0.05);
  for (let i = 0; i < 4; i++) soft(g, 0.62, 0.03, 0.03, chrome, 0, 0.74 + i * 0.07, 1.9, 0.01);
  sign(g, '京菓子', 0.9, 0.3, '#f8e6c0', '#8a1f34', 0, 2.62, 0.96, 0.5);
  soft(g, 1.2, 0.4, 0.12, wood('#6a4030'), 0, 2.62, 0.89, 0.02);
  for (const x of [-0.75, 0.75]) box(g, 0.05, 0.12, 2.6, chrome, x, 2.4, -0.2);
  for (const x of [-0.42, 0.42]) barrel(g, x, 2.36, -0.6);
}


teaStall.steams = true;

export const obstacles = {
  low: [sakeBarrels, bambooBarrier, teaBench],
  high: [littleTorii, norenBeam],
  full: [teaStall, greatLantern, rickshaw, van],
  vehicle: [van, rickshaw],
};
