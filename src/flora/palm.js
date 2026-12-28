import * as THREE from 'three';
import { add, branch, ball } from '../art/shapes.js';
import { on } from '../art/surfaces.js';
import { rand, pick } from '../art/random.js';

function frond(p, x, y, z, angle, length, lift) {
  const positions = [], normals = [], uvs = [], rows = 7, side = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
  const point = (t, s) => {
    const out = length * (t - 0.16 * t * t), droop = lift * t - length * 0.72 * t * t;
    const width = 0.62 * s, fold = -Math.abs(s) * 0.2;
    return [x + Math.cos(angle) * out + side.x * width, y + droop + fold, z + Math.sin(angle) * out + side.z * width];
  };
  for (let i = 0; i < rows; i++)
    for (const half of [-1, 1])
      for (const [r, s] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        const t = (i + r) / rows;
        positions.push(...point(t, s * half));
        normals.push(side.x * half * 0.35, 1, side.z * half * 0.35);
        uvs.push(0.5 + s * half * 0.5, t);
      }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  add(p, geometry, on('frond', pick(['#6fae4a', '#8cc254', '#5a9a44'])));
}

export function palm(p, x, y, z, height = rand(5.5, 7.5)) {
  const lean = rand(-0.9, 0.9), leanZ = rand(-0.5, 0.5);
  const top = [x + lean, y + height, z + leanZ];
  branch(p, [[x, y - 0.3, z], [x + lean * 0.12, y + height * 0.35, z + leanZ * 0.1], [x + lean * 0.5, y + height * 0.72, z + leanZ * 0.5], top], 0.22, 0.12, on('bark', '#c9b49a'));
  const count = 15;
  for (let i = 0; i < count; i++) frond(p, ...top, i * 2.4 + rand(-0.2, 0.2), rand(2.4, 3.1), i < 6 ? rand(1.6, 2.3) : rand(0.3, 1.1));
  for (let i = 0; i < 4; i++) ball(p, 0.13, on('plastic', '#7a5a34'), top[0] + Math.cos(i * 1.6) * 0.2, top[1] - 0.15, top[2] + Math.sin(i * 1.6) * 0.2);
}
