import * as THREE from 'three';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { add, cyl } from '../../art/shapes.js';
import { rand } from '../../art/random.js';
import { snow, ice } from './materials.js';

const noise = new SimplexNoise();
export const bumpy = (x, y) => noise.noise(x, y);

function heights(p, w, d, columns, rows, finish, shape) {
  const geometry = new THREE.PlaneGeometry(2, 2, columns, rows).rotateX(-Math.PI / 2);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) position.setXYZ(i, ...shape(position.getX(i), position.getZ(i), w / 2, d / 2));
  geometry.computeVertexNormals();
  return add(p, geometry, finish);
}

export function snowCap(p, w, h, d, x = 0, y = 0, z = 0, finish = snow) {
  const seed = rand(0, 99), detail = (size) => Math.min(22, Math.max(6, Math.round(size / 0.32)));
  const mesh = heights(p, w, d, detail(w), detail(d), finish, (u, v, halfW, halfD) => {
    const s = Math.sin(u * Math.PI / 2), t = Math.sin(v * Math.PI / 2);
    const rise = Math.sqrt(Math.max(0, (1 - s ** 8) * (1 - t ** 8)));
    const lump = 1 + 0.32 * bumpy(s * halfW * 0.9 + seed, t * halfD * 0.9);
    return [s * halfW, h * rise * lump, t * halfD];
  });
  mesh.position.set(x, y, z);
  return mesh;
}

export function snowField(p, from, to, length, finish, height, rows = 32) {
  const columns = Math.max(4, Math.round(Math.abs(to - from) / 0.28));
  return heights(p, 2, length, Math.min(26, columns), rows, finish, (u, v, _, halfD) => {
    const x = THREE.MathUtils.lerp(from, to, (u + 1) / 2), z = v * halfD;
    return [x, height(Math.abs(x), z), z];
  });
}

export function snowball(p, r, x, y, z, finish = snow) {
  const geometry = new THREE.IcosahedronGeometry(r, 4), { position } = geometry.attributes, v = new THREE.Vector3(), seed = rand(0, 99);
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    v.multiplyScalar(1 + 0.045 * bumpy(v.x / r * 1.6 + seed, (v.y + v.z) / r * 1.6));
    position.setXYZ(i, v.x, v.y, v.z);
  }
  return add(p, geometry, finish, x, y, z);
}

export function icicles(p, width, y, z) {
  for (let x = -width / 2 + 0.1; x < width / 2; x += rand(0.1, 0.34)) {
    const length = rand(0.12, 0.55);
    cyl(p, 0.035, 0.003, length, ice, x, y - length / 2, z, 6);
  }
}
