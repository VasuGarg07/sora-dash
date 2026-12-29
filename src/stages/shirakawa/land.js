import * as THREE from 'three';
import { add } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { CHUNK } from '../../config.js';

const { smoothstep } = THREE.MathUtils;
export const hillFrom = (side) => (side < 0 ? 24 : 38);

export function landHeight(side, d, z) {
  const hill = smoothstep(d, hillFrom(side), hillFrom(side) + 44) * 25;
  return hill * (1 + 0.16 * Math.sin(d * 0.3) * Math.cos(Math.PI * z / CHUNK) ** 2);
}

function sheet(g, side, finish, columns, rows, place) {
  const positions = [], index = [];
  for (let i = 0; i <= columns; i++) for (let j = 0; j <= rows; j++) {
    const z = (j / rows - 0.5) * CHUNK, [d, y] = place(i, z);
    positions.push(side * d, y, z);
    if (i === columns || j === rows) continue;
    const a = i * (rows + 1) + j, b = a + rows + 1;
    index.push(...(side > 0 ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1]));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return add(g, geometry, finish);
}

const lush = new THREE.Color('#8fb070'), dry = new THREE.Color('#fff0b0'), shade = new THREE.Color();
export function land(g, side, tone = '#ffffff') {
  const { geometry } = sheet(g, side, on('shirakawaMeadow'), 44, 24, (i, z) => {
    const d = 5 + 90 * (i / 44) ** 1.5;
    return [d, landHeight(side, d, z)];
  });
  const { position } = geometry.attributes, colors = [], wave = Math.PI * 2 / CHUNK;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i) * wave;
    const patch = 0.5 + 0.25 * Math.sin(x * 0.9 + Math.sin(z * 2) * 1.6) + 0.25 * Math.cos(z * 3 + Math.sin(x * 0.5) * 2);
    shade.lerpColors(lush, dry, patch).multiply(new THREE.Color(tone));
    colors.push(shade.r, shade.g, shade.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
}

export const bend = (z, level) => 0.55 * Math.sin(z / CHUNK * Math.PI * 2 + level * 1.7);

export function ribbon(g, side, finish, profile, level = 0) {
  for (let i = 1; i < profile.length; i++)
    sheet(g, side, finish, 1, 24, (end, z) => {
      const [d, y] = profile[i - 1 + end];
      return [d + bend(z, level), y];
    });
}
