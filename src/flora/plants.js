import * as THREE from 'three';
import { add, group, soft, cyl } from '../art/shapes.js';
import { on } from '../art/surfaces.js';
import { rand, pick, chance } from '../art/random.js';
import { grow } from './grammar.js';
import { trace } from './turtle.js';
import { leafCards, clusterCards } from './leaves.js';

const blossom = ['#d47a9c', '#f2b0c6', '#ffdfe8'];
const greens = ['#3c5c2c', '#5c8a3c', '#8fb654'];
const azalea = ['#5c8a3c', '#d8487c', '#ff8fb4'];
const up = new THREE.Vector3(0, 1, 0);
const LANE_EDGE = 3.6;

function limb(p, { from, to, start, end }, bark) {
  const along = to.clone().sub(from), length = along.length();
  const mesh = add(p, new THREE.CylinderGeometry(end, start, length * 1.06, start > 0.1 ? 9 : 5, 1, true), bark);
  mesh.position.copy(from).addScaledVector(along, 0.5);
  mesh.quaternion.setFromUnitVectors(up, along.normalize());
}

const cherryRules = {
  A: ['[&FL!A]//[&FL!A]//[&F!A]', '[&F!AL]/[&FL!A]///[&FL!A]', 'F[&FL!A]//[&FL!A]L', '[&&FL!A]//[&FL!A]/F!A'],
};

export function cherry(p, x, y, z) {
  const tree = group(p, x, y, z);
  const spinBy = rand(0, 6);
  const { segments, tips } = trace(grow('FFFA', cherryRules, 4), {
    step: rand(0.68, 0.78), angle: rand(0.42, 0.56), spin: 2.1, radius: 0.17, thin: 0.92, shrink: 0.8, droop: rand(0.02, 0.09),
  });
  const bark = on('bark', '#b59a92');
  const roadward = -Math.sign(x), clearance = Math.abs(x) - LANE_EDGE;
  const turned = tips.map((tip) => tip.applyAxisAngle(up, spinBy));
  segments.forEach(({ from, to }) => [from, to].forEach((v) => v.applyAxisAngle(up, spinBy)));
  turned.forEach((tip) => { if (tip.x * roadward > clearance) tip.x = roadward * clearance; });
  const kept = segments.filter(({ start, to }) => start > 0.034 && to.x * roadward < clearance);
  kept.forEach((segment) => limb(tree, segment, bark));
  tips.push(...kept.filter(({ start }) => start < 0.085).map(({ to }) => to));
  leafCards(tree, 'blossom', clusterCards(tips, 1350, 0.78, 0.29, blossom));
}

const pineRules = { A: ['F[&&F!L][/&&F!L]//A', 'F[&&F!L]//[&&F!L]/A', 'F[&F!L]///[&&FF!L]A'] };

export function pottedPine(p, x, y, z) {
  const plant = group(p, x, y, z);
  cyl(plant, 0.24, 0.17, 0.34, on('concrete', '#4a5a78'), 0, 0.17, 0, 24);
  const { segments, tips } = trace(grow('A', pineRules, 4), { step: 0.19, angle: 0.62, spin: 2.2, radius: 0.045, thin: 0.9, shrink: 0.8, droop: 0.05 });
  const top = group(plant, 0, 0.32, 0);
  segments.forEach((segment) => limb(top, segment, on('bark', '#a08070')));
  leafCards(top, 'leaves', clusterCards(tips, 46, 0.09, 0.1, greens));
}

export function shrub(p, x, y, z, size) {
  const tips = Array.from({ length: 5 }, () => new THREE.Vector3(rand(-0.4, 0.4), rand(-0.1, 0.35), rand(-0.4, 0.4)).multiplyScalar(size));
  const plant = group(p, x, y, z);
  leafCards(plant, 'leaves', clusterCards(tips, 24, size * 0.5, size * 0.34, greens));
  leafCards(plant, 'blossom', clusterCards(tips, 14, size * 0.62, size * 0.26, azalea.map((c, i) => (i ? c : '#c03a68'))));
}

export function hedge(p, x, z, length) {
  soft(p, 0.72, 0.2, length, on('concrete', '#cfc9c0'), x, 0.24, z, 0.03);
  soft(p, 0.5, 0.5, length - 0.25, '#22341a', x, 0.55, z, 0.1);
  const inBloom = chance(0.5);
  const cards = (count, tones, lift) => Array.from({ length: count }, () => {
    const side = pick([-1, 1, 0, 0]);
    const facing = new THREE.Vector3(side + rand(-0.4, 0.4), side ? rand(0, 0.7) : 1, rand(-0.4, 0.4)).normalize();
    return {
      at: new THREE.Vector3(x + (side ? side * (0.27 + lift) : rand(-0.28, 0.28)), side ? rand(0.36, 0.8) : 0.83 + lift, z + rand(-0.5, 0.5) * (length - 0.2)),
      facing, light: facing, size: rand(0.1, 0.16), tone: pick(tones), shade: rand(0.75, 1.05),
    };
  });
  leafCards(p, 'leaves', cards(Math.round(length * 48), greens, 0));
  if (inBloom) leafCards(p, 'blossom', cards(Math.round(length * 14), ['#d8487c', '#ff8fb4', '#ffffff'], 0.05));
}

export function grassTuft(p, x, y, z) {
  const cards = Array.from({ length: 4 }, (_, i) => {
    const facing = new THREE.Vector3(Math.cos(i * 0.8), 0, Math.sin(i * 0.8)), size = rand(0.08, 0.15);
    return { at: new THREE.Vector3(x + rand(-0.05, 0.05), y + size * 0.85, z + rand(-0.05, 0.05)), facing, light: up, size, tone: pick(['#7c9c44', '#94ac50', '#66883a']), upright: true };
  });
  leafCards(p, 'grass', cards);
}

export function ivy(p, side, wallX, z, height) {
  const cards = [], facing = new THREE.Vector3(-side, 0.25, 0.2).normalize();
  const climb = (y, at, vigour) => {
    while (y < height && vigour > 0) {
      y += rand(0.08, 0.2);
      at += rand(-0.13, 0.13);
      vigour -= rand(0, 0.035);
      const spread = 0.16 + 0.3 * vigour;
      for (let i = 0; i < 2; i++)
        cards.push({
          at: new THREE.Vector3(wallX - side * rand(0.03, 0.12), y + rand(-0.1, 0.1), at + rand(-spread, spread)),
          facing, light: facing, size: rand(0.1, 0.18), tone: pick(greens), shade: rand(0.7, 1.1),
        });
      if (chance(0.07)) climb(y, at + rand(-0.3, 0.3), vigour * 0.6);
    }
  };
  for (let i = 0; i < 3; i++) climb(0.1, z + rand(-0.25, 0.25), rand(0.7, 1));
  if (cards.length) leafCards(p, 'leaves', cards.slice(0, 220));
}

export function fallenPetals(p, x, y, z, width, length, count) {
  leafCards(p, 'petals', Array.from({ length: count }, () => ({
    at: new THREE.Vector3(x + rand(-1, 1) * width * Math.random(), y + rand(0, 0.006), z + rand(-0.5, 0.5) * length),
    facing: up, light: up, size: rand(0.1, 0.2), tone: pick(blossom),
  })));
}
