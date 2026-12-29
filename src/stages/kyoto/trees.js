import * as THREE from 'three';
import { add, group, cyl, box } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { grow } from '../../flora/grammar.js';
import { trace } from '../../flora/turtle.js';
import { leafCards, clusterCards } from '../../flora/leaves.js';

const up = new THREE.Vector3(0, 1, 0);
const LANE_EDGE = 3.7;
export const tones = {
  crimson: ['#a01410', '#e02c18', '#ff5a2c'],
  scarlet: ['#b82a10', '#f4461a', '#ff8434'],
  orange: ['#c44a0c', '#fa7e18', '#ffb43a'],
  gold: ['#d08c0c', '#fcc01c', '#ffe452'],
  green: ['#34521e', '#58802a', '#8aa83c'],
};
const reds = [tones.crimson, tones.scarlet, tones.scarlet, tones.orange];

const spreading = { A: ['[&FL!A]//[&FL!A]//[&FL!A]', '[&F!AL]/[&FL!A]///[&FL!A]', 'F[&FL!A]//[&FL!A]//[&F!A]L'] };
const upright = { A: ['F[&FL!B]//[&FL!B]//[&FL!B]/A', 'F[&FL!B]//[&FL!B]//A'], B: ['F[&FL]//[&FL]L', 'FL[&FL]'] };

function limb(p, { from, to, start, end }, bark) {
  const along = to.clone().sub(from), length = along.length();
  const mesh = add(p, new THREE.CylinderGeometry(end, start, length * 1.06, start > 0.1 ? 9 : 5, 1, true), bark);
  mesh.position.copy(from).addScaledVector(along, 0.5);
  mesh.quaternion.setFromUnitVectors(up, along.normalize());
}

function plant(p, x, y, z, { axiom, rules, generations, shape, surface, color, cards, spread, size, bark }) {
  const tree = group(p, x, y, z), spinBy = rand(0, 6), roadward = -Math.sign(x);
  const { segments, tips } = trace(grow(axiom, rules, generations), shape);
  const room = (height) => Math.abs(x) - LANE_EDGE + Math.max(0, height + y - 4) * 1.7;
  tips.forEach((tip) => {
    tip.applyAxisAngle(up, spinBy);
    if (tip.x * roadward > room(tip.y)) tip.x = roadward * room(tip.y);
  });
  segments.forEach(({ from, to }) => [from, to].forEach((v) => v.applyAxisAngle(up, spinBy)));
  segments.filter(({ start, to }) => start > 0.034 && to.x * roadward < room(to.y)).forEach((segment) => {
    limb(tree, segment, on('bark', bark));
    if (segment.start < 0.08) tips.push(segment.to);
  });
  leafCards(tree, surface, clusterCards(tips, cards, spread, size, color));
  if (surface !== 'kyotoSpray') pile(p, x, y, z, color);
}

function pile(p, x, y, z, color) {
  leafCards(p, 'kyotoLitter', Array.from({ length: 34 }, () => {
    const turn = rand(0, 6.3), far = 1.3 * Math.sqrt(Math.random());
    const facing = new THREE.Vector3(Math.cos(turn) * 0.3, 1, Math.sin(turn) * 0.3).normalize();
    return { at: new THREE.Vector3(x + Math.cos(turn) * far, y + 0.03 + 0.2 * (1 - far / 1.3), z + Math.sin(turn) * far), facing, light: up, size: rand(0.3, 0.48), tone: pick(color) };
  }));
}

export const maple = (p, x, y, z, { color = pick(reds), scale = 1 } = {}) => plant(p, x, y, z, {
  axiom: 'FFFA', rules: spreading, generations: 4, surface: 'kyotoMaple', color, cards: Math.round(1150 * scale), spread: 0.8, size: 0.33, bark: '#9a8078',
  shape: { step: rand(0.68, 0.8) * scale, angle: rand(0.48, 0.62), spin: 2.1, radius: 0.18 * scale, thin: 0.92, shrink: 0.82, droop: rand(0, 0.05) },
});

export const ginkgo = (p, x, y, z) => plant(p, x, y, z, {
  axiom: 'FFA', rules: upright, generations: 6, surface: 'kyotoGinkgo', color: tones.gold, cards: 1700, spread: 0.95, size: 0.36, bark: '#a89a8c',
  shape: { step: 1.12, angle: rand(0.85, 1), spin: 2.1, radius: 0.2, thin: 0.9, shrink: 0.9, droop: 0 },
});

export function bush(p, x, y, z, size, color = tones.green) {
  const tips = Array.from({ length: 6 }, () => new THREE.Vector3(rand(-0.5, 0.5), rand(-0.1, 0.3), rand(-0.5, 0.5)).multiplyScalar(size));
  leafCards(group(p, x, y, z), color === tones.green ? 'leaves' : 'kyotoMaple', clusterCards(tips, 60, size * 0.55, size * 0.3, color));
}

export function litter(p, x, y, z, width, length, count, color) {
  leafCards(p, 'kyotoLitter', Array.from({ length: count }, () => ({
    at: new THREE.Vector3(x + rand(-0.5, 0.5) * width, y + rand(0, 0.008), z + rand(-0.5, 0.5) * length),
    facing: up, light: up, size: rand(0.28, 0.5), tone: pick(color ?? pick([tones.crimson, tones.scarlet, tones.orange, tones.gold])),
  })));
}

export function bamboo(p, side, x, z) {
  const height = rand(9, 13), radius = rand(0.05, 0.085), stem = group(p, side * x, 0, z);
  stem.rotation.set(rand(-0.05, 0.05), 0, side * (Math.random() < 0.3 ? rand(0.12, 0.3) : rand(0, 0.1)));
  cyl(stem, radius * 0.6, radius, height, on('kyotoCulm', pick(['#8cb43c', '#a4c048', '#6e9c3a', '#b8bc50'])), 0, height / 2, 0, 7);
  leafCards(stem, 'kyotoSpray', Array.from({ length: 15 }, () => {
    const at = height * rand(0.42, 1.02), reach = (1.05 - at / height) * 2.2 + 0.25, turn = rand(0, 6.3);
    const facing = new THREE.Vector3(Math.cos(turn), rand(-0.2, 0.5), Math.sin(turn)).normalize();
    return {
      at: new THREE.Vector3(Math.cos(turn) * reach * Math.random(), at, Math.sin(turn) * reach * Math.random()), facing, upright: true,
      light: facing.clone().setY(1).normalize(), size: rand(0.5, 0.85), tone: pick(['#3f7a20', '#5f9a28', '#88b838', '#b4c044']), shade: rand(0.65, 1.05),
    };
  }));
}

export function grove(p, side, from, count) {
  for (let i = 0; i < count; i++) bamboo(p, side, from + 7 * Math.random() ** 1.4, rand(-12, 12));
  for (let z = -11; z < 12; z += 2.2) bamboo(p, side, from + rand(-0.1, 0.4), z + rand(-0.6, 0.6));
  box(p, 0.1, 14, 24, on('kyotoThicket'), side * (from + 7.6), 7, 0);
}
