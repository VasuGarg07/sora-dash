import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surfaces } from './surfaces.js';

const tint = new THREE.Color();
const NO_SHADOW = ['glass', 'room', 'shop', 'chrome', 'gold', 'grass', 'petals', 'asphalt', 'pavers'];
const KEPT = ['position', 'normal', 'uv', 'color'];

function projectUv(g, metres) {
  const { position: p, normal: n, uv } = g.attributes;
  const facing = (axis, i) => {
    const first = i - i % 3;
    return Math.abs(n.getComponent(first, axis) + n.getComponent(first + 1, axis) + n.getComponent(first + 2, axis));
  };
  for (let i = 0; i < p.count; i++) {
    const x = facing(0, i), y = facing(1, i), z = facing(2, i);
    if (y > x && y > z) uv.setXY(i, p.getX(i) / metres, p.getZ(i) / metres);
    else if (x > z) uv.setXY(i, p.getZ(i) / metres, p.getY(i) / metres);
    else uv.setXY(i, p.getX(i) / metres, p.getY(i) / metres);
  }
}

function pickCell(g, [columns, rows]) {
  const column = Math.floor(Math.random() * columns), row = Math.floor(Math.random() * rows);
  const { uv } = g.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + column) / columns, (uv.getY(i) + row) / rows);
}

function prepare(mesh, { surface, color, strength }) {
  const { gain = 1, metres, atlas } = surfaces[surface];
  let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  for (const name of Object.keys(g.attributes)) if (!KEPT.includes(name)) g.deleteAttribute(name);
  g.applyMatrix4(mesh.matrixWorld);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  if (metres) projectUv(g, metres);
  if (atlas) pickCell(g, atlas);
  if (!g.attributes.color) {
    tint.set(color).multiplyScalar(strength * gain);
    const values = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < values.length; i += 3) tint.toArray(values, i);
    g.setAttribute('color', new THREE.BufferAttribute(values, 3));
  }
  return g;
}

function darkenNearGround(g) {
  const { position, color: c } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    const k = 0.7 + 0.3 * Math.min(1, Math.max(0, position.getY(i) / 2.5));
    c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
  }
}

export function bake(build, { groundShade = false } = {}) {
  const source = new THREE.Group();
  build(source);
  source.updateMatrixWorld(true);
  const result = new THREE.Group();
  const layers = {};

  source.traverse((mesh) => {
    if (!mesh.isMesh) return;
    let finish = mesh.userData.finish;
    if (!finish) {
      const copy = new THREE.Mesh(mesh.geometry, mesh.material);
      mesh.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
      copy.receiveShadow = !!mesh.userData.receiveShadow;
      copy.renderOrder = mesh.renderOrder;
      result.add(copy);
      return;
    }
    if (typeof finish === 'string') finish = { surface: 'matte', color: finish, strength: 1 };
    const g = prepare(mesh, finish);
    if (groundShade && !surfaces[finish.surface].unlit) darkenNearGround(g);
    (layers[finish.surface] ??= []).push(g);
  });

  for (const [name, parts] of Object.entries(layers)) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), surfaces[name].material);
    mesh.receiveShadow = !surfaces[name].unlit;
    mesh.castShadow = mesh.receiveShadow && !NO_SHADOW.includes(name);
    result.add(mesh);
  }
  return result;
}
