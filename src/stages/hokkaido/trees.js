import * as THREE from 'three';
import { add, group } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { grow } from '../../flora/grammar.js';
import { trace } from '../../flora/turtle.js';
import { leafCards, clusterCards } from '../../flora/leaves.js';
import { timber } from './materials.js';
import { twinkle, bloom } from './moving.js';

const up = new THREE.Vector3(0, 1, 0);
const needles = ['#1f4a40', '#2c6250', '#3d7a5c'];
const frost = ['#8fa8d0', '#bccfec', '#e4edfa'];
const LANE_EDGE = 4;

function limb(p, { from, to, start, end }, finish) {
  const along = to.clone().sub(from), length = along.length();
  const mesh = add(p, new THREE.CylinderGeometry(end, start, length * 1.06, start > 0.08 ? 9 : 5, 1, true), finish);
  mesh.position.copy(from).addScaledVector(along, 0.5);
  mesh.quaternion.setFromUnitVectors(up, along.normalize());
}

const firRules = { A: ['F[&B]/[&B]/[&B]/[&B]/[&B]/[&B]!A', 'F[&B]//[&B]/[&B]/[&B]/[&B]!A'], B: ['FLFL'] };

export function fir(p, x, y, z, height = rand(6, 8.5)) {
  const tree = group(p, x, y, z);
  tree.scale.setScalar(height / 7);
  tree.rotation.y = rand(0, 6);
  const { segments, tips } = trace(grow('A', firRules, 13), { step: 1, angle: 1.8, spin: 1.05, radius: 0.16, thin: 0.98, shrink: 0.875, droop: 0.02 });
  segments.filter(({ start }) => start > 0.05).forEach((segment) => limb(tree, segment, timber('#5a4038')));
  const green = [], white = [];
  for (const tip of tips) {
    const reach = Math.hypot(tip.x, tip.z), out = new THREE.Vector3(tip.x, 0, tip.z).normalize();
    const size = 0.3 + 0.4 * (1 - tip.y / 8), light = out.clone().setY(0.45).normalize();
    for (let i = 0; i < 3; i++) {
      const facing = out.clone().multiplyScalar(0.8).add(new THREE.Vector3(rand(-0.6, 0.6), rand(0.1, 0.9), rand(-0.6, 0.6))).normalize();
      const at = tip.clone().add(new THREE.Vector3(rand(-0.25, 0.25), rand(-0.3, 0.05), rand(-0.25, 0.25)));
      green.push({ at, facing, light, size: size * rand(0.8, 1.15), tone: pick(needles), shade: 0.45 + 0.55 * Math.min(1, reach / 1.4) });
    }
    white.push({
      at: tip.clone().add(new THREE.Vector3(rand(-0.1, 0.1), 0.13, rand(-0.1, 0.1))).addScaledVector(out, 0.08),
      facing: out.clone().multiplyScalar(0.75).setY(1).normalize(), light: out.clone().multiplyScalar(0.5).setY(1).normalize(),
      size: size * rand(0.85, 1.25), tone: pick(['#b4c6e2', '#c8d7ec', '#d2dff0']),
    });
  }
  leafCards(tree, 'hokkaidoFir', green);
  leafCards(tree, 'hokkaidoClump', white);
  return tree;
}

export function festiveFir(p, x, y, z, height = 2.6) {
  const tree = fir(p, x, y, z, height);
  for (let i = 0; i < 46; i++) {
    const t = i / 46, r = 1.9 * (1 - t) + 0.12, a = i * 1.1;
    add(tree, new THREE.IcosahedronGeometry(0.095, 0), twinkle(pick(['#ffb84a', '#ffd894', '#ff7a4a'])), Math.cos(a) * r, 0.75 + t * 6, Math.sin(a) * r);
  }
}

const birchRules = { A: ['F[&FL!A]//[&F!AL]//[&FL!A]', '[&F!AL]/[&FL!A]F!A', 'F[&FL!A]//[&FL!A]L'] };

export function birch(p, x, y, z, lights = 0) {
  const tree = group(p, x, y, z), spinBy = rand(0, 6);
  const { segments, tips } = trace(grow('FFFFA', birchRules, 4), {
    step: rand(0.85, 1.05), angle: rand(0.36, 0.5), spin: 2.1, radius: 0.15, thin: 0.93, shrink: 0.8, droop: 0.01,
  });
  const inward = -Math.sign(x), roomAt = (height) => Math.abs(x) - (height > 5.4 ? 0.8 : LANE_EDGE);
  const placed = new Set([...tips, ...segments.flatMap(({ from, to }) => [from, to])]);
  placed.forEach((v) => v.applyAxisAngle(up, spinBy));
  tips.forEach((tip) => { tip.x = inward * Math.min(tip.x * inward, roomAt(tip.y)); });
  const bark = on('hokkaidoBirch', '#d4d4da');
  const kept = segments.filter(({ start, to }) => start > 0.026 && to.x * inward < roomAt(to.y));
  kept.forEach((segment) => limb(tree, segment, bark));
  tips.push(...kept.filter(({ start }) => start < 0.075).map(({ to }) => to));
  leafCards(tree, 'hokkaidoTwigs', clusterCards(tips, 720, 0.75, 0.44, frost));
  for (let i = 0; i < lights; i++) {
    const at = pick(tips), turn = rand(0, 6.28), x = at.x + Math.cos(turn) * 0.7, y = at.y + rand(-0.6, 0.6), z = at.z + Math.sin(turn) * 0.7;
    add(tree, new THREE.IcosahedronGeometry(0.06, 0), twinkle(pick(['#ffc060', '#ffe0a0']), 2), x, y, z);
    bloom(tree, 0.7, 0.7, x, y, z + 0.05, '#ffa848', 0.4);
  }
}
