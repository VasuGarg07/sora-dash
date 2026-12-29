import * as THREE from 'three';
import { add, group, ball, soft } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { palm } from '../../flora/palm.js';
import { grow } from '../../flora/grammar.js';
import { trace } from '../../flora/turtle.js';
import { leafCards, clusterCards } from '../../flora/leaves.js';
import { beam } from './build.js';
import { timber } from './materials.js';

const jade = ['#1f5a30', '#37843a', '#74b848'];
const lush = ['#2c6a2c', '#4c9a38', '#9ccc50'];
const flowers = [['#a80c58', '#e8268c', '#ff62b0'], ['#a80c58', '#e8268c', '#ff62b0'], ['#c84a10', '#ff7c2a', '#ffb05a'], ['#7a1ca0', '#b040d8', '#dc84f4']];
const up = new THREE.Vector3(0, 1, 0);
const LANE_EDGE = 3.7;

const crownRules = {
  A: ['[&FL!A]//[&FL!A]//[&FL!A]F!A', '[&FL!A]///[&FL!A]/F!AL', 'F[&FL!A]//[&FL!A]//[&FL!A]L'],
};

export function shadeTree(p, x, y, z, size = 1, tones = jade) {
  const tree = group(p, x, y, z);
  const { segments, tips } = trace(grow('FFA', crownRules, 4), { step: 0.85 * size, angle: 0.62, spin: 2.1, radius: 0.2 * size, thin: 0.92, shrink: 0.78, droop: 0.02 });
  const roadward = -Math.sign(x), clearance = Math.abs(x) - LANE_EDGE;
  for (const tip of tips) if (tip.x * roadward > clearance) tip.x = roadward * clearance;
  for (const { from, to, start, end } of segments)
    if (start > 0.05 && to.x * roadward < clearance) beam(tree, from.toArray(), to.toArray(), start, timber('#9a7a60'), end, 7);
  leafCards(tree, 'leaves', clusterCards(tips, 620, 0.85 * size, 0.4 * size, tones));
}

const vineRules = { A: ['[&FL-FL!A]//[&FLFL!A]//[&FL+FL!A]', '[&FLFL!A]///[&FL!A]FL!A'] };

export function bougainvillea(p, x, y, z, size = 1, tones = pick(flowers)) {
  const plant = group(p, x, y, z);
  const { segments, tips } = trace(grow('FA', vineRules, 3), { step: 0.5 * size, angle: 0.72, spin: 2.2, radius: 0.06 * size, thin: 0.9, shrink: 0.88, droop: 0.5 });
  const kept = tips.filter((tip) => Math.abs(x + tip.x) > LANE_EDGE + 0.4);
  for (const { from, to, start, end } of segments) if (start > 0.03) beam(plant, from.toArray(), to.toArray(), start, timber('#8a6a50'), end, 5);
  if (!kept.length) return;
  leafCards(plant, 'leaves', clusterCards(kept, 90, 0.4 * size, 0.24 * size, lush));
  leafCards(plant, 'okinawaBracts', clusterCards(kept, 300, 0.5 * size, 0.22 * size, tones));
}

export function hibiscus(p, x, y, z, size = 0.6) {
  const plant = group(p, x, y, z), tone = pick([['#ff1c30'], ['#ff1c30'], ['#ff5a90'], ['#ffb020']])[0];
  const tips = Array.from({ length: 7 }, () => new THREE.Vector3(rand(-0.6, 0.6), rand(-0.3, 0.5), rand(-0.6, 0.6)).multiplyScalar(size));
  leafCards(plant, 'leaves', clusterCards(tips, 60, size * 0.55, size * 0.36, lush));
  leafCards(plant, 'okinawaHibiscus', Array.from({ length: 9 }, () => {
    const facing = new THREE.Vector3(rand(-0.4, 0.4) - Math.sign(x) * 0.6, rand(0.1, 0.9), rand(0.2, 1)).normalize();
    return { at: facing.clone().multiplyScalar(size * rand(0.95, 1.15)), facing, light: facing, size: rand(0.13, 0.19), tone };
  }));
}

export function coconutPalm(p, x, y, z) {
  const tree = group(p);
  palm(tree, x, y, z);
  tree.traverse(({ userData: { finish } }) => {
    if (finish?.surface === 'bark') Object.assign(finish, { color: '#d8b48c', strength: 2.6 });
    if (finish?.surface === 'frond') Object.assign(finish, { surface: 'okinawaFrond', color: pick(['#3f9a30', '#58b43a', '#7ac84a', '#2f8636']) });
  });
}

export function banana(p, x, y, z, height = rand(2, 2.8)) {
  const plant = group(p, x, y, z);
  beam(plant, [0, -0.2, 0], [0, height, 0], 0.17, on('matte', '#8a9a48'), 0.1, 10);
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4, reach = rand(1.4, 2), rise = rand(0.5, 1.5);
    const geometry = new THREE.PlaneGeometry(0.75, 1, 2, 7), { position } = geometry.attributes;
    for (let v = 0; v < position.count; v++) {
      const t = position.getY(v) + 0.5, across = position.getX(v);
      position.setXYZ(v, across, rise * t * 1.5 - reach * 0.75 * t * t - Math.abs(across) * 0.25, reach * t);
    }
    geometry.computeVertexNormals();
    const leaf = add(plant, geometry, on('okinawaBroadLeaf', pick(['#5aa83c', '#7cc44c', '#92d058'])), 0, height - 0.1, 0);
    leaf.rotation.y = angle;
  }
}

export function jungle(p, side, from, to, height) {
  for (let i = 0; i < 9; i++) {
    const x = side * rand(from, to), z = -10.5 + i * 2.6, r = rand(2.2, 3.4), y = rand(0.2, 0.5) * height;
    ball(p, r * 0.86, on('matte', '#1e4a24'), x, y, z).scale.y = 1.2;
    leafCards(p, 'leaves', Array.from({ length: 95 }, () => {
      const facing = new THREE.Vector3().randomDirection();
      facing.y = Math.abs(facing.y);
      const top = facing.y;
      return { at: new THREE.Vector3(x + facing.x * r, y + facing.y * r * 1.25, z + facing.z * r), facing, light: facing, size: rand(0.5, 0.85), tone: pick(top > 0.55 ? lush.slice(1) : jade), shade: 0.6 + 0.4 * top };
    }));
  }
}

export function scatter(p, x, z, width, length, count, y = 0.19, tones = flowers[0]) {
  leafCards(p, 'petals', Array.from({ length: count }, () => ({
    at: new THREE.Vector3(x + rand(-0.5, 0.5) * width, y + rand(0, 0.006), z + rand(-0.5, 0.5) * length),
    facing: up, light: up, size: rand(0.1, 0.18), tone: pick(tones),
  })));
}

export function planter(p, x, z, length) {
  soft(p, 0.7, 0.45, length, on('okinawaLimewash', '#f8efe0'), x, 0.36, z, 0.05);
  for (let i = -length / 2 + 0.4; i < length / 2; i += 0.75) hibiscus(p, x, 0.85, z + i, 0.45);
}
