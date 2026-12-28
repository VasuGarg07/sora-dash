import * as THREE from 'three';
import { bake } from '../art/bake.js';
import { box, soft, ball, ring, cyl, lathe, extrude, sign, group } from '../art/shapes.js';
import { on, glow } from '../art/surfaces.js';

const gold = on('gold', '#ffc03a'), chrome = on('chrome', '#f2f2f6');

function coin(g) {
  lathe(g, [[0.12, -0.03], [0.15, -0.055], [0.28, -0.03], [0.32, -0.06], [0.37, -0.06], [0.39, -0.03], [0.39, 0.03], [0.37, 0.06], [0.32, 0.06], [0.28, 0.03], [0.15, 0.055], [0.12, 0.03], [0.12, -0.03]], gold).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    cyl(g, 0.018, 0.03, 0.03, gold, Math.cos(a) * 0.22, Math.sin(a) * 0.22, s * 0.045, 8).rotation.x = s * Math.PI / 2;
  }
}

function magnet(g) {
  const arch = new THREE.Shape();
  arch.absarc(0, 0, 0.42, Math.PI, 0, false);
  arch.lineTo(0.42, 0.3);
  arch.lineTo(0.18, 0.3);
  arch.lineTo(0.18, 0);
  arch.absarc(0, 0, 0.18, 0, Math.PI, true);
  arch.lineTo(-0.18, 0.3);
  arch.lineTo(-0.42, 0.3);
  extrude(g, arch, 0.18, on('carPaint', '#d0101e'), 0, -0.05, 0);
  for (const s of [-1, 1]) soft(g, 0.28, 0.2, 0.26, chrome, s * 0.3, 0.38, 0, 0.03);
}

function shield(g) {
  const crest = (k) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.5 * k);
    shape.quadraticCurveTo(0.22 * k, 0.4 * k, 0.42 * k, 0.4 * k);
    shape.quadraticCurveTo(0.44 * k, -0.2 * k, 0, -0.52 * k);
    shape.quadraticCurveTo(-0.44 * k, -0.2 * k, -0.42 * k, 0.4 * k);
    shape.quadraticCurveTo(-0.22 * k, 0.4 * k, 0, 0.5 * k);
    return shape;
  };
  extrude(g, crest(1), 0.08, gold);
  extrude(g, crest(0.8), 0.14, on('carPaint', '#1668b8'));
  for (const s of [-1, 1]) ball(g, 0.14, glow('#8fe4ff', 1.6), 0, 0.03, s * 0.08).scale.z = 0.5;
}

function sneakers(g) {
  for (const s of [-1, 1]) {
    const shoe = group(g, s * 0.21, 0, s * 0.08);
    shoe.rotation.x = -0.15;
    soft(shoe, 0.27, 0.1, 0.72, on('rubber', '#f4f4f2'), 0, -0.24, 0, 0.05);
    soft(shoe, 0.25, 0.2, 0.42, on('plastic', '#0e9c68'), 0, -0.12, -0.13, 0.09);
    soft(shoe, 0.24, 0.42, 0.34, on('plastic', '#0e9c68'), 0, -0.01, 0.16, 0.09);
    soft(shoe, 0.18, 0.05, 0.26, on('fabric', '#143c30'), 0, 0.2, 0.15, 0.02);
    for (let i = 0; i < 3; i++) soft(shoe, 0.2, 0.025, 0.03, '#ffffff', 0, 0.02 + i * 0.05, -0.1 + i * 0.05, 0.01);
    for (let i = 0; i < 3; i++) soft(shoe, 0.03, 0.09, 0.36 - i * 0.08, gold, s * 0.16, 0.16 - i * 0.1, 0.38 - i * 0.03, 0.012).rotation.x = -0.4;
    soft(shoe, 0.275, 0.035, 0.5, glow('#7dffc8', 1.6), 0, -0.21, 0.02, 0.015);
  }
}

function doubler(g) {
  cyl(g, 0.46, 0.46, 0.1, on('carPaint', '#d0480c'), 0, 0, 0, 48).rotation.x = Math.PI / 2;
  ring(g, 0.46, 0.06, gold);
  for (const s of [-1, 1]) {
    const face = sign(g, '×2', 0.84, 0.84, '#d0480c', '#fff2cc', 0, 0, s * 0.055, 0.6);
    face.geometry = new THREE.CircleGeometry(0.42, 40);
    face.rotation.y = s < 0 ? Math.PI : 0;
  }
}

function hourglass(g) {
  for (const s of [-1, 1]) {
    cyl(g, 0.34, 0.34, 0.08, gold, 0, s * 0.46, 0, 36);
    cyl(g, 0.3, 0.3, 0.04, on('carPaint', '#5a28d0'), 0, s * 0.52, 0, 36);
    for (const a of [0, 1, 2]) cyl(g, 0.03, 0.03, 0.88, gold, Math.cos(a * 2.09) * 0.28, 0, Math.sin(a * 2.09) * 0.28, 12);
  }
  lathe(g, [[0, -0.36], [0.17, -0.34], [0.14, -0.14], [0, -0.1]], glow('#a45cff', 1.05));
  lathe(g, [[0, 0.02], [0.05, 0.06], [0.15, 0.2], [0, 0.21]], glow('#a45cff', 1.05));
  box(g, 0.02, 0.3, 0.02, glow('#a45cff', 1.05), 0, -0.05, 0);
}

function flame(g) {
  const tongue = (k) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.5 * k);
    shape.bezierCurveTo(0.46 * k, -0.5 * k, 0.5 * k, -0.02 * k, 0.24 * k, 0.24 * k);
    shape.bezierCurveTo(0.24 * k, 0.06 * k, 0.14 * k, 0.04 * k, 0.12 * k, 0.1 * k);
    shape.bezierCurveTo(0.16 * k, 0.36 * k, 0.02 * k, 0.5 * k, -0.08 * k, 0.6 * k);
    shape.bezierCurveTo(-0.04 * k, 0.3 * k, -0.42 * k, 0.16 * k, -0.42 * k, -0.14 * k);
    shape.bezierCurveTo(-0.42 * k, -0.36 * k, -0.24 * k, -0.5 * k, 0, -0.5 * k);
    return shape;
  };
  extrude(g, tongue(1), 0.1, on('carPaint', '#e01c2c'));
  extrude(g, tongue(0.74), 0.17, glow('#ff7a12', 1.15), 0, -0.09, 0);
  extrude(g, tongue(0.44), 0.24, glow('#ffe06a', 1.15), 0, -0.21, 0);
}

export const pickups = Object.fromEntries(
  Object.entries({ coin, magnet, shield, jump: sneakers, double: doubler, slow: hourglass, fever: flame }).map(([name, build]) => [name, bake(build)]));
