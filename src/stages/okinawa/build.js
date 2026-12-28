import * as THREE from 'three';
import { add } from '../../art/shapes.js';

const up = new THREE.Vector3(0, 1, 0);

export function beam(p, from, to, r, finish, end = r, sides = 8) {
  const a = new THREE.Vector3(...from), along = new THREE.Vector3(...to).sub(a), length = along.length();
  const mesh = add(p, new THREE.CylinderGeometry(end, r, length, sides), finish);
  mesh.position.copy(a).addScaledVector(along, 0.5);
  mesh.quaternion.setFromUnitVectors(up, along.normalize());
  return mesh;
}

export function loft(p, rows, finish) {
  const across = rows[0].length, index = [];
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < across - 1; j++) {
      const a = i * across + j, b = a + across;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return add(p, geometry, finish);
}

export const lump = (p, r, finish, x, y, z) => add(p, new THREE.SphereGeometry(r, 10, 7), finish, x, y, z);
