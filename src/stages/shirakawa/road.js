import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { pane, box, soft, cyl, ball, group, decal, wire, lampGlow, sign, add } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { leafCards } from './foliage.js';
import { rand, pick, chance } from '../../art/random.js';
import { standing, turf, pollen } from './plants.js';
import { lanternString } from './festive.js';
import { CHUNK, ROAD_HALF } from '../../config.js';

const PX = 72, WIDE = ROAD_HALF * 2;
const stone = ['#b8b6a4', '#a0a290', '#c8c4b0', '#92987e'];
export const timber = (color = '#b98a5e', strength = 1.4) => ({ surface: 'bark', color, strength });

const paintRoad = () => paint(WIDE * PX, CHUNK * PX, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  for (const lane of [-1, 0, 1]) {
    const x = w / 2 + lane * 2.4 * PX, half = 0.95 * PX;
    const track = c.createLinearGradient(x - half, 0, x + half, 0);
    [[0, 0], [0.16, 0.2], [0.3, 0.04], [0.5, 0.14], [0.7, 0.04], [0.84, 0.2], [1, 0]].forEach(([at, a]) => track.addColorStop(at, `rgba(246,214,160,${a})`));
    c.fillStyle = track;
    c.fillRect(x - half, 0, half * 2, h);
  }
  for (let i = 0; i < 4200; i++) {
    c.fillStyle = pick(['rgba(226,200,160,.34)', 'rgba(84,58,36,.5)', 'rgba(150,124,92,.5)', 'rgba(64,42,26,.5)']);
    c.beginPath();
    c.ellipse(rand(0, w), rand(0, h), rand(0.8, 3.2), rand(0.8, 2.4), rand(0, 3), 0, 7);
    c.fill();
  }
  for (let i = 0; i < 46; i++) {
    const x = rand(0, w), y = rand(60, h - 60), r = rand(20, 60), damp = c.createRadialGradient(x, y, 0, x, y, r);
    damp.addColorStop(0, 'rgba(52,32,18,.42)');
    damp.addColorStop(1, 'rgba(52,32,18,0)');
    c.fillStyle = damp;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const sprout = (x, spread, count) => {
    for (let i = 0; i < count; i++) {
      const y = rand(0, h), wide = spread * (0.6 + 0.4 * Math.sin(y / h * Math.PI * 6 + x));
      c.strokeStyle = pick(['#5c8238', '#789c48', '#4a6e2c', '#94ac58', '#a49c58']);
      c.lineWidth = rand(0.8, 1.9);
      c.beginPath();
      const at = x + (rand(-1, 1) + rand(-1, 1)) / 2 * wide;
      c.moveTo(at, y);
      c.lineTo(at + rand(-6, 6), y - rand(4, 12));
      c.stroke();
    }
  };
  for (const s of [-1, 1]) {
    sprout(w / 2 + s * 1.2 * PX, 0.25 * PX, 9000);
    sprout(w / 2 + s * ROAD_HALF * PX, 0.55 * PX, 14000);
  }
});

let painted;

function channel(g, side) {
  const x = side * 4.72, hanging = [];
  pane(g, 1.2, CHUNK, on('shirakawaStream'), x, 0, 0).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) for (let z = -11.9; z < 11.9; z += rand(0.34, 0.56)) {
    const size = rand(0.14, 0.25), at = x + s * rand(0.45, 0.55);
    rock(g, at, rand(-0.02, 0.06), z, size, chance(0.55));
    for (let i = 0; i < 3; i++) hanging.push(standing(at + s * rand(-0.12, 0.1), rand(0.06, 0.14), z + rand(-0.25, 0.25), rand(0.1, 0.2), turf()));
  }
  for (let i = 0; i < 6; i++) rock(g, x + rand(-0.22, 0.22), -0.02, rand(-11.6, 11.6), rand(0.07, 0.15), chance(0.4));
  leafCards(g, 'shirakawaTurf', hanging);
}

function verge(g) {
  const tufts = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 330; i++) tufts.push(standing(s * rand(3.72, 4.25), 0, rand(-12, 12), rand(0.08, 0.17), turf()));
    for (let i = 0; i < 420; i++) tufts.push(standing(s * rand(5.2, 6.3), 0, rand(-12, 12), rand(0.13, 0.32), turf()));
    for (let i = 0; i < 260; i++) tufts.push(standing(s * (1.2 + rand(-0.17, 0.17)), 0, rand(-12, 12), rand(0.05, 0.1), turf()));
  }
  leafCards(g, 'shirakawaTurf', tufts);
}

function ground(g) {
  painted ??= paintRoad();
  pane(g, WIDE, CHUNK, { surface: 'shirakawaEarth', color: '#c88850', strength: 1.45 }, 0, 0, 0).rotation.x = -Math.PI / 2;
  const tracks = decal(g, painted, WIDE, CHUNK, 0, 0.004, 0);
  tracks.rotation.x = -Math.PI / 2;
  Object.assign(tracks.material, { roughness: 1, envMapIntensity: 0.35 });
  for (const side of [-1, 1]) {
    for (const [wide, d] of [[0.5, 3.97], [1.1, 5.78]]) pane(g, wide, CHUNK, on('shirakawaMeadow', '#8ca860'), side * d, 0.06, 0).rotation.x = -Math.PI / 2;
    channel(g, side);
  }
  verge(g);
}

function pole(g) {
  const x = -5.6, z = 8;
  cyl(g, 0.1, 0.15, 7.6, timber('#8a6a50'), x, 3.8, z, 12);
  box(g, 1.5, 0.11, 0.11, timber('#8a6a50'), x, 7, z);
  for (const dx of [-0.6, 0.6]) {
    cyl(g, 0.05, 0.07, 0.18, on('plastic', '#f4f0e6'), x + dx, 7.14, z, 10);
    wire(g, [x + dx, 7.24, z], [x + dx, 7.24, z - CHUNK], 0.5);
  }
  cyl(g, 0.02, 0.02, 1.1, on('metal', '#5a6060'), x + 0.5, 4.6, z, 8).rotation.z = 1.2;
  cyl(g, 0.06, 0.3, 0.16, on('metalPlate', '#4a7a6a'), x + 1.02, 4.72, z, 20);
  ball(g, 0.1, glow('#ffe0a0', 1.15), x + 1.02, 4.6, z);
  lampGlow(g, 1.7, 1.3, x + 1.02, 4.58, z + 0.12, 0.5);
  lampGlow(g, 5, 6, x + 1.8, 0.03, z, 0.34, true);
}

function mirror(g, side, z) {
  const spot = group(g, side * 5.6, 0, z), orange = on('carPaint', '#f0701c');
  cyl(spot, 0.05, 0.05, 2.9, orange, 0, 1.45, 0, 14);
  const face = group(spot, 0, 2.7, 0.08);
  face.rotation.set(0.12, -side * 0.35, 0);
  cyl(face, 0.47, 0.47, 0.07, orange, 0, 0, 0, 32).rotation.x = Math.PI / 2;
  cyl(face, 0.41, 0.41, 0.08, on('chrome', '#e8f0f4'), 0, 0, 0.012, 32).rotation.x = Math.PI / 2;
  box(face, 0.9, 0.05, 0.3, orange, 0, 0.47, 0.08);
}

function signpost(g, side, z) {
  const spot = group(g, side * 5.7, 0, z);
  cyl(spot, 0.07, 0.08, 2.1, timber(), 0, 1.05, 0, 10);
  [['みどり村', 1.8, 0.07], ['ほたる川', 1.35, -0.06]].forEach(([text, y, tilt]) => {
    const board = group(spot, -side * 0.12, y, 0.08);
    board.rotation.z = tilt;
    soft(board, 1.3, 0.36, 0.06, timber('#d8b080'), 0, 0, 0, 0.02);
    sign(board, text, 1.2, 0.3, '#e8cc98', '#3a2414', 0, 0, 0.036, 0.12);
  });
}

function pavingStones(g) {
  for (let x = -3.55; x < 3.8; x += 0.72) for (const z of [-0.8, 0, 0.8])
    soft(g, 0.66, 0.05, 0.72, on('concrete', pick(stone)), x + rand(-0.03, 0.03), -0.012, z + 3 + rand(-0.03, 0.03), 0.02);
  for (const s of [-1, 1]) soft(g, 1.25, 0.12, 2.4, on('concrete', '#b4b29e'), s * 4.72, 0.2, 3, 0.04);
}

function boulder(g, x, y, z, size, tone) {
  const geometry = new THREE.IcosahedronGeometry(size, 1), { position } = geometry.attributes;
  const a = rand(0, 6), b = rand(0, 6);
  for (let i = 0; i < position.count; i++) {
    const k = 0.88 + 0.16 * Math.sin(position.getX(i) / size * 2.6 + a) * Math.cos(position.getZ(i) / size * 2.2 + b);
    position.setXYZ(i, position.getX(i) * k, position.getY(i) * k * 0.72, position.getZ(i) * k);
  }
  geometry.computeVertexNormals();
  add(g, geometry, on('concrete', tone), x, y, z).rotation.y = rand(0, 6);
}
export const rock = (g, x, y, z, size, mossy = chance(0.5)) => boulder(g, x, y, z, size, mossy ? pick(['#7c9a58', '#6c8c50']) : pick(stone));

const road = (extras) => (g) => {
  ground(g);
  pole(g);
  pollen(g);
  extras(g);
};

export const roads = [
  road((g) => lanternString(g, -3)),
  road((g) => signpost(g, 1, 3)),
  road((g) => {
    pavingStones(g);
    mirror(g, 1, 4.8);
    lanternString(g, -7);
  }),
];
