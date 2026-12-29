import * as THREE from 'three';
import { add, cyl, group, wire, box } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { leafCards, clusterCards } from '../../flora/leaves.js';
import { beam, lump } from './build.js';
import { timber, coral } from './materials.js';
import { CHUNK } from '../../config.js';

const warm = ['#ff9418', '#ff5c1c', '#ffb428'], sea = ['#08c8c0', '#1480f0', ...warm];
const blooms = [['#b00c5c', '#f0288c', '#ff6cb4'], ['#c84a10', '#ff7c2a', '#ffb05a'], ['#7a1ca0', '#b040d8', '#dc84f4']];

function float(p, x, y, z, r, colors) {
  lump(p, r, glow(pick(colors), 1.2), x, y, z);
  for (const turn of [0, Math.PI / 2]) add(p, new THREE.TorusGeometry(r * 1.01, r * 0.05, 3, 14), on('okinawaCord', '#6a4830'), x, y, z).rotation.y = turn;
}

export function floatString(p, from, to, sag, count, colors = sea, size = 0.11) {
  wire(p, from, to, sag, '#3c3028', 0.014);
  for (let i = 1; i < count; i++) {
    const t = i / count, at = from.map((v, k) => v + (to[k] - v) * t);
    float(p, at[0], at[1] - 4 * sag * t * (1 - t) - size * 1.4, at[2], size * rand(0.85, 1.3), colors);
  }
}

const POLE = 8, LAMP = -4;

export function kerbStrings(p) {
  floatString(p, [-4.6, 4.5, POLE], [-4.6, 4.5, POLE - CHUNK], 0.5, 18);
  floatString(p, [4.42, 4, LAMP], [4.42, 4, LAMP + CHUNK], 0.42, 18);
}

export function crossStrings(p) {
  const near = [-4.7, 6.7, POLE], far = [-4.7, 6.7, POLE - CHUNK], right = [[4.8, 6.4, 3], [4.8, 6.4, -9]];
  for (const [x, , z] of right) cyl(p, 0.06, 0.09, 6.5, timber('#c09060'), x, 3.2, z, 8);
  floatString(p, near, right[0], 0.22, 10, warm, 0.15);
  floatString(p, near, right[1], 0.3, 17, sea, 0.15);
  floatString(p, right[0], far, 0.3, 17, warm, 0.15);
  floatString(p, right[1], far, 0.22, 10, sea, 0.15);
}

export function flags(p, from, to) {
  wire(p, from, to, 0.3, '#e8dcc0', 0.018);
  for (let i = 1; i < 32; i++) {
    const t = i / 32, at = from.map((v, k) => v + (to[k] - v) * t);
    box(p, 0.32, 0.36, 0.015, on('okinawaCloth', ['#18a4b8', '#f0a020', '#f04c64', '#30a874', '#e8e0d0'][i % 5]), at[0], at[1] - 0.2 - 1.2 * t * (1 - t), at[2]).rotation.y = 0.9;
  }
}

export function flowerArch(p, z, tones = pick(blooms)) {
  const arch = group(p, 0, 0, z), wood = timber('#8c5c38'), tips = [], rim = (t) => [Math.cos(Math.PI * t) * 5, 3.5 + Math.sin(Math.PI * t) * 2.5];
  const spread = (t) => Math.min(1, Math.sin(Math.PI * t) * 2);
  for (const s of [-1, 1]) {
    cyl(arch, 0.12, 0.2, 3.6, wood, s * 5, 1.8, 0, 10);
    cyl(arch, 0.3, 0.36, 0.4, coral(), s * 5, 0.3, 0, 10);
  }
  for (const dz of [-0.75, 0.75])
    for (let i = 0; i < 12; i++) beam(arch, [...rim(i / 12), dz * spread(i / 12)], [...rim((i + 1) / 12), dz * spread((i + 1) / 12)], 0.08, wood);
  for (let i = 2; i <= 10; i++) beam(arch, [...rim(i / 12), -0.95], [...rim(i / 12), 0.95], 0.05, wood);
  for (let i = 0; i < 74; i++) {
    const t = i / 73, [x, y] = rim(t), edge = Math.abs(x) > 3.5 ? rand(-2.4, 0.3) : rand(-0.1, 0.4);
    tips.push(new THREE.Vector3(x + rand(-0.2, 0.2) + (edge < -0.4 ? Math.sign(x) * 0.25 : 0), y + edge, rand(-0.9, 0.9)));
  }
  leafCards(arch, 'leaves', clusterCards(tips, 380, 0.42, 0.26, ['#1f5a2a', '#3c8a34', '#80bc48']));
  leafCards(arch, 'okinawaBracts', clusterCards(tips, 900, 0.6, 0.3, tones));
  for (const x of [-3.1, -1.6, 0, 1.6, 3.1]) {
    const y = 3.5 + Math.sqrt(1 - (x / 5) ** 2) * 2.5;
    cyl(arch, 0.012, 0.012, 0.7, '#3c281c', x, y - 0.35, 0, 5);
    float(arch, x, y - 0.8, 0, 0.18, x % 3.2 ? sea : warm);
  }
}
