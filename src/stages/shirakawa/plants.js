import * as THREE from 'three';
import { cyl, group, branch } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick, chance } from '../../art/random.js';
import { grow } from '../../flora/grammar.js';
import { trace } from '../../flora/turtle.js';
import { clusterCards } from '../../flora/leaves.js';
import { leafCards, crown, boughs } from './foliage.js';
import { landHeight } from './land.js';

const up = new THREE.Vector3(0, 1, 0);
export const summer = ['#356a24', '#5a9a30', '#98cc4a'];
const forestTones = [['#1f4520', '#35682a', '#8aa83c'], ['#1c4028', '#2c6038', '#5c9454'], ['#3c5a1c', '#6c8c28', '#c0c84c'], ['#28481f', '#446a30', '#8c9c48'], ['#1f4c2c', '#3c7c40', '#8cb860']];
const cedarTones = [['#1f4c2c', '#2c6034', '#45783c'], ['#234a2c', '#366238', '#588044'], ['#38582a', '#4e7230', '#7c9440']];
const turfTones = ['#5c8c34', '#6e9c3c', '#4a7a30', '#88a844', '#a8a450', '#3e6c2c'];
export const turf = () => pick(turfTones);

export function standing(x, y, z, size, tone) {
  const angle = rand(-0.9, 0.9);
  return { at: new THREE.Vector3(x, y + size * 0.92, z), facing: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)), light: new THREE.Vector3(rand(-0.25, 0.25), 1, rand(-0.1, 0.4)).normalize(), size, tone, upright: true, rooted: true };
}

function patch(g, surface, side, [from, to], count, size, tones, y = 0) {
  leafCards(g, surface, Array.from({ length: count }, () => {
    const d = rand(from, to), z = rand(-12, 12);
    return standing(side * d, y + landHeight(side, d, z), z, rand(...size), pick(tones));
  }));
}

export const grassy = (g, side, reach, count, size = [0.16, 0.36]) => leafCards(g, 'shirakawaTurf', Array.from({ length: Math.round(count * 1.7) }, () => {
  const d = rand(...reach), z = rand(-12, 12), lush = 0.5 + 0.5 * Math.sin(d * 1.3 + Math.sin(z * 0.7) * 2) * Math.cos(z * 0.9);
  return standing(side * d, landHeight(side, d, z), z, rand(...size) * (0.6 + 0.6 * lush), turf());
}));

export function wildflowers(g, side, [from, to], count) {
  const cards = [];
  while (cards.length < count * 2.6) {
    const d = rand(from, to), z = rand(-11.5, 11.5), cell = Math.floor(rand(0, 4)), spread = rand(0.3, 1.2);
    for (let i = rand(3, 12); i > 0; i--) {
      const at = Math.min(to, Math.max(from, d + rand(-0.5, 0.5) * spread)), dz = z + (rand(-1, 1) + rand(-1, 1)) * spread * 0.7;
      cards.push({ ...standing(side * at, landHeight(side, at, dz), dz, rand(0.16, 0.33), pick(['#ffffff', '#f0f0e0', '#e4ead4'])), cell });
    }
  }
  leafCards(g, 'shirakawaBlooms', cards);
}
export const ferns = (g, side, reach, count) => patch(g, 'shirakawaFern', side, reach, count, [0.3, 0.6], ['#5aa040', '#78b84c', '#468a38']);

export function bush(p, x, y, z, size, tones = summer, surface = 'shirakawaFoliage', count = 90) {
  const tips = Array.from({ length: 7 }, () => new THREE.Vector3(rand(-0.6, 0.6), rand(0.2, 0.7), rand(-0.6, 0.6)).multiplyScalar(size));
  leafCards(group(p, x, y, z), surface, clusterCards(tips, count, size * 0.42, size * 0.26, tones));
}

export function hydrangea(p, x, y, z, size = rand(0.6, 0.85)) {
  bush(p, x, y, z, size, summer, 'shirakawaFoliage', 130);
  const tones = pick([['#3c50c8', '#6c84f4', '#a8b8ff'], ['#7a3cc0', '#a870ec', '#d8b0ff'], ['#c04890', '#f080b8', '#ffc0dc']]);
  const heads = Array.from({ length: 13 }, () => {
    const a = rand(0, 6.3), tilt = rand(0.15, 1.2);
    return new THREE.Vector3(Math.cos(a) * Math.cos(tilt), 0.62 + Math.sin(tilt) * 0.55, Math.sin(a) * Math.cos(tilt)).multiplyScalar(size * 0.86);
  });
  const plant = group(p, x, y, z);
  for (const head of heads) leafCards(plant, 'blossom', clusterCards([head], 9, size * 0.13, size * 0.15, tones));
}

function limb(p, { from, to, start, end }, bark) {
  const along = to.clone().sub(from), length = along.length();
  const mesh = cyl(p, end, start, length * 1.06, bark, 0, 0, 0, start > 0.1 ? 9 : 5);
  mesh.position.copy(from).addScaledVector(along, 0.5);
  mesh.quaternion.setFromUnitVectors(up, along.normalize());
}

const treeRules = { A: ['[&FL!A]//[&FL!A]//[&F!AL]', 'F[&FL!A]//[&FL!A]/[&F!A]L', '[&F!AL]/[&FL!A]///[&FL!A]'] };

export function tree(p, x, y, z, { step = 0.95, cards = 1100, tones = summer } = {}) {
  const plant = group(p, x, y - 0.1, z);
  const { segments, tips } = trace(grow('FFA', treeRules, 4), { step: step * rand(0.9, 1.1), angle: 0.55, spin: 2.1, radius: step * 0.26, thin: 0.92, shrink: 0.8, droop: 0.03 });
  segments.filter(({ start }) => start > 0.04).forEach((segment) => limb(plant, segment, on('bark', '#a88a6c')));
  const cell = Math.floor(rand(0, 4));
  leafCards(plant, 'shirakawaFoliage', clusterCards(tips, Math.round(cards * 1.7), step * 1.15, step * 0.46, tones).map((card) => ({ ...card, cell })));
}

export function cedar(p, x, y, z, height, cards, bare = 0.12) {
  const plant = group(p, x, y, z), wide = height * rand(0.17, 0.23);
  cyl(plant, height * 0.004, height * (cards > 200 ? 0.03 : 0.018), height * 0.94, on('bark', '#c08a68'), 0, height * 0.47, 0, cards > 200 ? 12 : 6);
  boughs(plant, height, wide, Math.round(cards > 200 ? cards * 0.42 : cards), bare, pick(cedarTones));
}

export function overhang(g, side, z, { tones = pick(forestTones), high = rand(5.6, 6.6), at = 6.5 } = {}) {
  const x = side * at, bark = on('bark', '#96785c');
  branch(g, [[x, -0.2, z], [x + side * 0.25, high * 0.4, z + 0.2], [x - side * 0.3, high * 0.85, z], [x - side * 1.2, high * 1.2, z]], 0.42, 0.2, bark);
  for (const [dx, dy, dz, r] of [[-2.9, 0.2, 0.6, 2.1], [-1.2, 1.4, -1.9, 2.3], [0.9, 0.9, 1.5, 2.4], [2.4, 0, -0.9, 2.2], [0.2, 2.6, 0, 2.3]]) {
    branch(g, [[x - side * 0.3, high * 0.8, z], [x + side * dx * 0.6, high + dy * 0.6, z + dz * 0.6], [x + side * dx, high + dy + 0.9, z + dz]], 0.16, 0.05, bark);
    crown(g, x + side * dx, high + dy - 0.5, z + dz, r, tones, { count: 230, tall: 0.6 });
  }
}

export function pollen(g) {
  const facing = new THREE.Vector3(0, 0, 1);
  leafCards(g, 'shirakawaPollen', Array.from({ length: 46 }, () => ({ at: new THREE.Vector3(rand(-8, 8), rand(0.5, 4.6), rand(-12, 12)), facing, light: new THREE.Vector3().randomDirection(), size: rand(0.025, 0.06), tone: '#ffd98a', upright: true })));
}

export function woods(g, side, from, rows = 6) {
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < 6; i++) {
      const d = from + row * 5.2 + rand(-1.6, 1.6), z = -12 + (i + rand(0.1, 0.9)) * 4, y = landHeight(side, d, z) - 0.4;
      if (chance(0.38)) cedar(g, side * d, y, z, rand(8, 14), 130, 0.04);
      else crown(g, side * d, y, z, rand(2.3, 3.7), pick(forestTones), { tall: rand(0.8, 1.5) });
    }
}

export function sunflowers(g, side, [from, to]) {
  const heads = [], leaves = [];
  for (let d = from; d < to; d += 1) for (let z = -11.6; z < 12; z += 0.85) {
    const x = side * (d + rand(-0.22, 0.22)), at = z + rand(-0.25, 0.25), tall = rand(1.2, 2.05), y = landHeight(side, d, z);
    const facing = new THREE.Vector3(rand(-0.8, 0.8) - side * 0.35, rand(-0.25, 0.5), 1).normalize();
    cyl(g, 0.022, 0.034, tall, '#5c9434', x, y + tall / 2, at, 4);
    heads.push({ at: new THREE.Vector3(x, y + tall, at).addScaledVector(facing, 0.08), facing, light: facing, size: rand(0.24, 0.44), tone: pick(['#ffffff', '#ffe8b8', '#f4dca0', '#fff4dc']), upright: true });
    for (let i = 0; i < 4; i++) {
      const a = rand(0, 6.3), leaf = new THREE.Vector3(Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5).normalize();
      leaves.push({ at: new THREE.Vector3(x + Math.cos(a) * 0.2, y + tall * rand(0.2, 0.85), at + Math.sin(a) * 0.2), facing: leaf, light: leaf, size: rand(0.2, 0.3), tone: pick(summer), shade: rand(0.7, 1) });
    }
  }
  leafCards(g, 'shirakawaSunflower', heads);
  leafCards(g, 'shirakawaFoliage', leaves);
}

export function fireflies(g, side, [from, to], count) {
  const facing = new THREE.Vector3(0, 0, 1);
  leafCards(g, 'shirakawaFirefly', Array.from({ length: count }, () => ({
    at: new THREE.Vector3(side * rand(from, to), rand(0.5, 2.8), rand(-11, 11)), facing, light: new THREE.Vector3().randomDirection(), size: rand(0.12, 0.22), tone: '#ffffff', upright: true,
  })));
}
