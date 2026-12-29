import * as THREE from 'three';
import { add, branch, ball, cyl, group } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { bright } from './materials.js';

function frond(p, top, angle, length, lift, sag, color) {
  const rows = 7, positions = [], normals = [], uvs = [];
  const out = [Math.cos(angle), Math.sin(angle)], side = [-out[1], out[0]];
  const point = (t, s) => {
    const far = length * t * (1 - 0.2 * t), wide = 0.72 * s;
    return [top[0] + out[0] * far + side[0] * wide, top[1] + lift * t - sag * t * t - Math.abs(s) * 0.3, top[2] + out[1] * far + side[1] * wide];
  };
  for (let i = 0; i < rows; i++) for (const half of [-1, 1])
    for (const [r, s] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const t = (i + r) / rows;
      positions.push(...point(t, s * half));
      normals.push(side[0] * half * 0.4 + out[0] * t * 0.6, 1, side[1] * half * 0.4 + out[1] * t * 0.6);
      uvs.push(0.5 + s * half * 0.5, t);
    }
  const geometry = new THREE.BufferGeometry();
  for (const [name, values, size] of [['position', positions, 3], ['normal', normals, 3], ['uv', uvs, 2]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
  add(p, geometry, on('okinawaFrond', color));
}

export function coconutPalm(p, x, y, z, height = rand(5.6, 7.6)) {
  const tree = group(p), lean = -Math.sign(x) * rand(0.1, 0.9), swing = rand(-0.7, 0.7), bark = bright('bark', '#d8b48c', 2.6);
  const top = [x + lean, y + height, z + swing];
  branch(tree, [[x, y - 0.3, z], [x + lean * 0.05, y + height * 0.35, z + swing * 0.1], [x + lean * 0.4, y + height * 0.72, z + swing * 0.5], top], 0.24, 0.13, bark);
  cyl(tree, 0.2, 0.36, 0.5, bark, x, y + 0.12, z, 10);
  for (let i = 0; i < 22; i++) {
    const young = 1 - i / 21, color = pick(young > 0.6 ? ['#8ccc48', '#6cb83c'] : ['#2f8636', '#3f9a30', '#54aa38']);
    frond(tree, top, i * 2.4 + rand(-0.2, 0.2), rand(3, 3.9), 0.2 + young * 2.6, rand(2.2, 3), color);
  }
  for (let i = 0; i < 6; i++) ball(tree, 0.15, on('plastic', i % 2 ? '#8c9c34' : '#9c6830'), top[0] + Math.cos(i * 1.1) * 0.24, top[1] - 0.2 - (i % 2) * 0.12, top[2] + Math.sin(i * 1.1) * 0.24);
}
