import * as THREE from 'three';
import { cyl, group } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { grow } from '../../flora/grammar.js';
import { trace } from '../../flora/turtle.js';
import { leafCards, clusterCards } from '../../flora/leaves.js';
import { landHeight } from './land.js';

const up = new THREE.Vector3(0, 1, 0);
export const summer = ['#356a24', '#5a9a30', '#98cc4a'];
const forestTones = [['#2c5c26', '#4a8a30', '#86bc48'], ['#2a5a30', '#3f8040', '#6cae58'], ['#3c6a20', '#66a030', '#a8d050']];
const cedarTones = ['#1f4a2a', '#2f6a34', '#4c8c40'];

export function standing(x, y, z, size, tone) {
  const angle = rand(-0.9, 0.9);
  return { at: new THREE.Vector3(x, y + size * 0.92, z), facing: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)), light: up, size, tone, upright: true };
}

function patch(g, surface, side, [from, to], count, size, tones, y = 0) {
  leafCards(g, surface, Array.from({ length: count }, () => {
    const d = rand(from, to), z = rand(-12, 12);
    return standing(side * d, y + landHeight(side, d, z), z, rand(...size), pick(tones));
  }));
}

export const grassy = (g, side, reach, count, size = [0.14, 0.3]) => patch(g, 'shirakawaBlades', side, reach, count, size, ['#6fae38', '#8cc648', '#5a9a30', '#a4d458']);
export const wildflowers = (g, side, reach, count) => patch(g, 'shirakawaWildflowers', side, reach, count, [0.24, 0.4], ['#ffffff', '#f4f4e4']);
export const ferns = (g, side, reach, count) => patch(g, 'shirakawaFern', side, reach, count, [0.3, 0.6], ['#5aa040', '#78b84c', '#468a38']);

export function bush(p, x, y, z, size, tones = summer, surface = 'leaves', count = 60) {
  const tips = Array.from({ length: 7 }, () => new THREE.Vector3(rand(-0.6, 0.6), rand(0.2, 0.7), rand(-0.6, 0.6)).multiplyScalar(size));
  leafCards(group(p, x, y, z), surface, clusterCards(tips, count, size * 0.42, size * 0.24, tones));
}

export function hydrangea(p, x, y, z, size = rand(0.6, 0.85)) {
  bush(p, x, y, z, size, summer, 'leaves', 110);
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
  leafCards(plant, 'leaves', clusterCards(tips, cards, step * 1.15, step * 0.42, tones));
}

export function cedar(p, x, y, z, height, cards, bare = 0.12) {
  const plant = group(p, x, y, z), wide = height * 0.2, size = height * (cards > 200 ? 0.04 : 0.1);
  cyl(plant, height * 0.008, height * 0.032, height * 0.94, on('bark', '#c08a68'), 0, height * 0.47, 0, cards > 200 ? 12 : 6);
  leafCards(plant, 'shirakawaCedar', Array.from({ length: cards }, () => {
    const t = Math.random() ** 1.35, tier = (t * 11) % 1, a = rand(0, Math.PI * 2);
    const out = wide * (1 - t) ** 0.75 * (1 - tier * 0.45) * Math.sqrt(rand(0.35, 1)) + 0.08;
    const facing = new THREE.Vector3(Math.cos(a), rand(0.1, 0.9), Math.sin(a) + 0.5).normalize();
    return {
      at: new THREE.Vector3(Math.cos(a) * out, height * (bare + (1 - bare) * t), Math.sin(a) * out), facing, light: facing,
      size: size * rand(0.8, 1.25) * (1.1 - t * 0.55), tone: pick(cedarTones), shade: 0.55 + 0.5 * (1 - tier) * rand(0.7, 1), upright: true,
    };
  }));
}

export function woods(g, side, from) {
  for (let row = 0; row < 6; row++)
    for (let i = 0; i < 6; i++) {
      const d = from + row * 5.2 + rand(-1.6, 1.6), z = -12 + (i + rand(0.1, 0.9)) * 4, y = landHeight(side, d, z) - 0.4;
      if ((i + row) % 3 === 0) cedar(g, side * d, y, z, rand(9, 13), 130, 0.04);
      else bush(g, side * d, y, z, rand(3, 4.4), pick(forestTones), 'leaves', 120);
    }
}

export function sunflowers(g, side, [from, to]) {
  const heads = [], leaves = [];
  for (let d = from; d < to; d += 1) for (let z = -11.6; z < 12; z += 0.85) {
    const x = side * (d + rand(-0.22, 0.22)), at = z + rand(-0.25, 0.25), tall = rand(1.35, 1.95), y = landHeight(side, d, z);
    const facing = new THREE.Vector3(rand(-0.35, 0.35) - side * 0.35, rand(0.05, 0.4), 1).normalize();
    cyl(g, 0.022, 0.034, tall, '#5c9434', x, y + tall / 2, at, 4);
    heads.push({ at: new THREE.Vector3(x, y + tall, at).addScaledVector(facing, 0.08), facing, light: facing, size: rand(0.34, 0.46), tone: pick(['#ffffff', '#fff0d0']), upright: true });
    for (let i = 0; i < 4; i++) {
      const a = rand(0, 6.3), leaf = new THREE.Vector3(Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5).normalize();
      leaves.push({ at: new THREE.Vector3(x + Math.cos(a) * 0.2, y + tall * rand(0.2, 0.85), at + Math.sin(a) * 0.2), facing: leaf, light: leaf, size: rand(0.2, 0.3), tone: pick(summer), shade: rand(0.7, 1) });
    }
  }
  leafCards(g, 'shirakawaSunflower', heads);
  leafCards(g, 'leaves', leaves);
}

export function fireflies(g, side, [from, to], count) {
  const facing = new THREE.Vector3(0, 0, 1);
  leafCards(g, 'shirakawaFirefly', Array.from({ length: count }, () => ({
    at: new THREE.Vector3(side * rand(from, to), rand(0.5, 2.8), rand(-11, 11)), facing, light: new THREE.Vector3().randomDirection(), size: rand(0.12, 0.22), tone: '#ffffff', upright: true,
  })));
}
