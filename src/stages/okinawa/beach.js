import * as THREE from 'three';
import { add, box, soft, cyl, ball, group, decal, extrude, lathe, lantern, sign } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { paint } from '../../art/canvas.js';
import { pick, rand, chance } from '../../art/random.js';
import { beam, loft, lump } from './build.js';
import { sandy, coral, timber } from './materials.js';
import { CHUNK } from '../../config.js';

const paints = ['#ff4a3c', '#ffb81c', '#12a8c4', '#ff5c98', '#26b884', '#ff7a1c'];

export function shore(p, from) {
  const rows = [];
  for (let i = 0; i <= 16; i++) {
    const z = i * CHUNK / 16 - CHUNK / 2, inside = Math.sin(Math.PI * i / 16);
    rows.push(Array.from({ length: 12 }, (_, j) => {
      const x = from + j * 1.5, slope = 0.2 - Math.max(0, x - 7.4) * 0.16;
      return [x, slope + (j ? Math.sin(x * 1.7 + z * 0.9) * Math.cos(z * 0.6 + x) * 0.09 * inside : 0), z];
    }));
  }
  loft(p, rows, sandy);
}

const reefs = [];
const reefTexture = () => paint(1024, 1024, (c, w) => {
  const wash = c.createLinearGradient(0, 0, w, 0);
  wash.addColorStop(0, 'rgba(0,226,196,0)');
  wash.addColorStop(0.16, 'rgba(0,226,196,.62)');
  wash.addColorStop(0.5, 'rgba(0,196,204,.5)');
  wash.addColorStop(1, 'rgba(0,150,210,0)');
  c.fillStyle = wash;
  c.fillRect(0, 0, w, w);
  c.filter = 'blur(6px)';
  for (let i = 0; i < 11; i++) {
    const cx = rand(170, w - 170), cy = rand(170, w - 170), size = rand(50, 125);
    c.fillStyle = 'rgba(150,255,232,.5)';
    c.beginPath();
    c.ellipse(cx + 20, cy + 14, size * 1.35, size, rand(0, 3), 0, 7);
    c.fill();
    for (let k = 0; k < 42; k++) {
      const a = rand(0, 7), far = Math.sqrt(Math.random()) * size;
      c.fillStyle = pick(['rgba(4,74,92,.95)', 'rgba(6,86,100,.95)', 'rgba(14,100,92,.9)', 'rgba(116,104,58,.8)', 'rgba(190,74,104,.75)', 'rgba(230,160,80,.6)']);
      c.beginPath();
      c.ellipse(cx + Math.cos(a) * far * 1.3, cy + Math.sin(a) * far * 0.8, rand(8, 26), rand(6, 16), rand(0, 3), 0, 7);
      c.fill();
    }
  }
});

export function reef(p, x = 22.5) {
  if (reefs.length < 3) reefs.push(reefTexture());
  const patch = decal(p, reefs.length < 3 ? reefs.at(-1) : pick(reefs), CHUNK, CHUNK, x, -0.42, 0);
  patch.rotation.x = -Math.PI / 2;
  patch.renderOrder = 1;
  Object.assign(patch.material, { polygonOffsetFactor: -6, polygonOffsetUnits: -60, roughness: 1, envMapIntensity: 0.25 });
}

export function rocks(p, x, y, z, size, count = 6) {
  for (let i = 0; i < count; i++) {
    const r = size * rand(0.35, 1), rock = add(p, new THREE.DodecahedronGeometry(r, 1), coral(), x + rand(-1, 1) * size, y + r * 0.3, z + rand(-1, 1) * size);
    rock.scale.set(1, rand(0.7, 1.3), 1);
    rock.rotation.set(rand(0, 3), rand(0, 3), 0);
  }
}

export function parasol(p, x, y, z) {
  const spot = group(p, x, y, z), color = pick(paints);
  spot.rotation.z = rand(-0.13, 0.13);
  cyl(spot, 0.035, 0.035, 2.5, on('plastic', '#ffffff'), 0, 1.15, 0, 10);
  for (let i = 0; i < 10; i++)
    add(spot, new THREE.ConeGeometry(1.45, 0.52, 2, 1, true, i * Math.PI / 5, Math.PI / 5), on('fabric', i % 2 ? '#e8e0d0' : color), 0, 2.22, 0);
  ball(spot, 0.06, on('plastic', color), 0, 2.52, 0);
  for (const dx of [-0.75, 0.75]) lounger(spot, dx, 0.02, 0.2, color);
}

function lounger(p, x, y, z, color) {
  const chair = group(p, x, y, z), wood = timber('#d8a870');
  for (const s of [-1, 1]) {
    box(chair, 0.05, 0.06, 1.2, wood, s * 0.3, 0.3, 0.2);
    for (const dz of [-0.35, 0.72]) box(chair, 0.05, 0.32, 0.05, wood, s * 0.3, 0.14, dz);
  }
  soft(chair, 0.58, 0.08, 1.2, on('fabric', color), 0, 0.36, 0.2, 0.03);
  soft(chair, 0.58, 0.08, 0.8, on('fabric', '#e8e0d0'), 0, 0.6, -0.62, 0.03).rotation.x = 0.7;
}

export function surfboard(p, color, stripe, length = 2.2) {
  const outline = (w, l) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, l / 2);
    shape.bezierCurveTo(w * 0.62, l * 0.3, w * 0.62, -l * 0.28, w * 0.26, -l / 2);
    shape.lineTo(-w * 0.26, -l / 2);
    shape.bezierCurveTo(-w * 0.62, -l * 0.28, -w * 0.62, l * 0.3, 0, l / 2);
    return shape;
  };
  const board = group(p);
  extrude(board, outline(0.56, length), 0.03, on('carPaint', color), 0, 0, 0, 0.025);
  extrude(board, outline(0.3, length * 0.86), 0.08, on('carPaint', stripe), 0, 0, 0, 0.004);
  box(board, 0.025, length * 0.94, 0.095, on('plastic', '#e8e0d0'), 0, 0, 0);
  return board;
}

export function boardRack(p, x, y, z, turn) {
  const rack = group(p, x, y, z);
  rack.rotation.y = turn;
  for (const h of [0.5, 1.35]) box(rack, 3, 0.09, 0.09, timber('#c89058'), 0, h, -0.2);
  for (const s of [-1, 1]) box(rack, 0.1, 1.55, 0.1, timber('#c89058'), s * 1.5, 0.77, -0.24);
  for (let i = 0; i < 5; i++) {
    const [a, b] = [pick(paints), pick(['#e8e0d0', '#1c4c80', '#ffe04c'])], board = surfboard(rack, a, b, rand(2, 2.5));
    board.position.set(-1.15 + i * 0.58, 1.17, 0);
    board.rotation.x = -0.12;
  }
}

export function hull(p, length, beamWidth, depth, finish, inside) {
  const rows = [], deck = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, z = -length / 2 + t * length, w = beamWidth / 2 * (0.78 + 0.5 * t - 1.28 * t ** 4), sheer = 0.34 * t ** 2.4 * depth, keel = -depth * (1 - 0.65 * t ** 5);
    rows.push([[-w, sheer, z], [-w * 0.86, keel * 0.45, z], [-w * 0.42, keel * 0.9, z], [0, keel, z], [w * 0.42, keel * 0.9, z], [w * 0.86, keel * 0.45, z], [w, sheer, z]].reverse());
    deck.push([[-w * 0.97, sheer - depth * 0.24, z], [w * 0.97, sheer - depth * 0.24, z]]);
  }
  loft(p, rows, finish);
  loft(p, deck, inside);
  loft(p, [rows[0].slice(3).reverse(), rows[0].slice(0, 4)], finish);
  for (const s of [0, 6]) for (let i = 0; i < 14; i++) beam(p, rows[i][s], rows[i + 1][s], 0.035, on('plastic', '#e8e0d0'), 0.035, 6);
}

export function sabani(p, x, y, z, turn) {
  const boat = group(p, x, y, z), color = pick(paints);
  boat.rotation.set(0.03, turn, rand(-0.12, 0.12));
  hull(boat, 4.6, 1.15, 0.55, on('carPaint', color), timber('#c89a64'));
  for (const dz of [-1.2, 0, 1.1]) box(boat, 0.95, 0.05, 0.25, timber('#e0b47c'), 0, 0, dz);
  for (const s of [-1, 1]) beam(boat, [s * 0.2, 0.06, -1.6], [s * 0.35, 0.12, 1.2], 0.025, timber('#e8c490'));
}

export function beachHut(p, x, y, z) {
  const hut = group(p, x, y, z), post = timber('#b07c48'), straw = on('matte', '#d8a850');
  hut.rotation.y = -Math.PI / 2 + 0.3;
  soft(hut, 3.4, 0.2, 2.6, timber('#d8a870'), 0, 0.1, 0, 0.03);
  for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(hut, 0.07, 0.08, 2.5, post, s * 1.5, 1.4, t * 1.1, 9);
  soft(hut, 3.1, 0.95, 0.16, on('plastic', '#18a4b8'), 0, 0.68, 1.05, 0.03);
  soft(hut, 3.3, 0.08, 0.5, timber('#e8bc84'), 0, 1.2, 1.1, 0.03);
  box(hut, 2.8, 1.3, 0.05, on('shop'), 0, 1.75, -1);
  for (let i = 0; i < 4; i++) add(hut, new THREE.CylinderGeometry(0.4 + i * 0.52, 0.95 + i * 0.52, 0.42, 4, 1), straw, 0, 3.75 - i * 0.33, 0).rotation.y = Math.PI / 4;
  for (let i = 0; i < 90; i++) {
    const s = pick([-1, 1]), long = chance(0.5), t = rand(-1.7, 1.7);
    beam(hut, long ? [t, 2.65, s * 1.66] : [s * 1.66, 2.65, t], long ? [t, 2.2, s * 1.84] : [s * 1.84, 2.2, t], 0.05, on('matte', pick(['#e4bc64', '#c4903c', '#d4a44c'])), 0.012, 4);
  }
  sign(hut, '海の家', 2.2, 0.55, '#ece0c4', '#e0402c', 0, 0.7, 1.14, 0.35);
  for (const s of [-1, 1]) lantern(hut, s * 1.45, 1.95, 1.35, 0.17);
}

export function toys(p, x, y, z) {
  const beachBall = group(p, x, y + 0.26, z);
  for (let i = 0; i < 6; i++) add(beachBall, new THREE.SphereGeometry(0.28, 5, 12, i * Math.PI / 3, Math.PI / 3), on('plastic', i % 2 ? '#ffffff' : paints[i / 2]));
  beachBall.rotation.set(0.5, 0, 0.6);
  const castle = group(p, x + 0.9, y - 0.05, z - 0.9);
  soft(castle, 0.9, 0.3, 0.9, sandy, 0, 0.15, 0, 0.05);
  for (const s of [-1, 1]) for (const t of [-1, 1]) lathe(castle, [[0.15, 0], [0.13, 0.5], [0.17, 0.5], [0, 0.78]], sandy, s * 0.36, 0, t * 0.36);
  lump(castle, 0.2, sandy, 0, 0.35, 0);
  soft(castle, 0.22, 0.24, 0.22, on('plastic', pick(paints)), 0.8, 0.12, 0.3, 0.04);
}
