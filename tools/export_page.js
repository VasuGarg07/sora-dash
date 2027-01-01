import * as THREE from 'three';
import { bake } from './art/bake.js';
import { surfaces } from './art/surfaces.js';
import { learnLettering } from './art/lettering.js';
import { scans } from './art/surfaces.js';
import { fontsReady } from './ui/fonts.js';
import { pickups } from './world/pickups.js';
import { paint } from './art/canvas.js';
const HOST = 'http://127.0.0.1:9400/';
const post = (name, body) => fetch(HOST + name, { method: 'POST', body });
let chunks, size, materials, textures, matIds;
const write = (array) => {
  const at = size;
  const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
  chunks.push(bytes); size += bytes.length;
  const pad = (4 - size % 4) % 4; if (pad) { chunks.push(new Uint8Array(pad)); size += pad; }
  return at;
};
async function texture(t, folder) {
  if (!t) return null;
  if (textures.has(t.uuid)) return textures.get(t.uuid);
  const image = t.image, src = image?.src;
  let name;
  if (src?.includes('/materials/')) name = 'scan:' + src.split('/materials/')[1].split('?')[0];
  else {
    name = `t${textures.size}.png`;
    if (!image.toBlob) { name = `t${textures.size}_${image.width}.raw`; await post(`${folder}/${name}`, new Blob([image.data])); textures.set(t.uuid, name); return name; }
    const blob = await new Promise((done) => image.toBlob(done, 'image/png'));
    await post(`${folder}/${name}`, blob);
  }
  textures.set(t.uuid, name);
  return name;
}
async function material(m, folder) {
  if (matIds.has(m.uuid)) return matIds.get(m.uuid);
  const id = materials.length;
  matIds.set(m.uuid, id);
  const surface = Object.keys(surfaces).find((key) => surfaces[key].material === m);
  const d = { id, surface: surface ?? null, type: m.type, side: m.side, transparent: m.transparent, depthWrite: m.depthWrite, blending: m.blending, alphaTest: m.alphaTest, a2c: m.alphaToCoverage, fog: m.fog, toneMapped: m.toneMapped, polygonOffset: m.polygonOffset ? m.polygonOffsetFactor : 0, vertexColors: m.vertexColors };
  for (const k of ['roughness', 'metalness', 'emissiveIntensity', 'bumpScale', 'clearcoat', 'clearcoatRoughness', 'opacity']) if (m[k] !== undefined) d[k] = m[k];
  for (const k of ['color', 'emissive']) if (m[k]) d[k] = m[k].toArray();
  if (m.normalScale && m.normalMap) d.normalScale = m.normalScale.x;
  for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap', 'emissiveMap']) if (m[k]) { d[k] = await texture(m[k], folder); d.wrap = m[k].wrapS === THREE.RepeatWrapping; }
  const key = m.customProgramCacheKey?.(); if (key && key.length < 90) d.key = key;
  Object.assign(d, m.userData);
  materials[id] = d;
  return id;
}
function weld(g) {
  const { position: p, normal: n, uv, color: c } = g.attributes, count = p.count;
  const source = g.index ? g.index.array : null, total = source ? source.length : count;
  const rows = new Float32Array(count * 11);
  for (let i = 0; i < count; i++) {
    const o = i * 11;
    rows[o] = p.getX(i); rows[o + 1] = p.getY(i); rows[o + 2] = p.getZ(i);
    if (n) { rows[o + 3] = Math.round(n.getX(i) * 2000) / 2000; rows[o + 4] = Math.round(n.getY(i) * 2000) / 2000; rows[o + 5] = Math.round(n.getZ(i) * 2000) / 2000; } else rows[o + 4] = 1;
    if (uv) { rows[o + 6] = uv.getX(i); rows[o + 7] = uv.getY(i); }
    rows[o + 8] = c ? c.getX(i) : 1; rows[o + 9] = c ? c.getY(i) : 1; rows[o + 10] = c ? c.getZ(i) : 1;
  }
  const bits = new Int32Array(rows.buffer), mask = (1 << Math.ceil(Math.log2(count * 2 + 2))) - 1, table = new Int32Array(mask + 1).fill(-1);
  const remap = new Int32Array(count), kept = [];
  for (let i = 0; i < count; i++) {
    let h = 17;
    for (let k = 0; k < 11; k++) h = Math.imul(h ^ bits[i * 11 + k], 0x5bd1e995) ^ (h >>> 15);
    h &= mask;
    for (;;) {
      const at = table[h];
      if (at < 0) { table[h] = kept.length; remap[i] = kept.length; kept.push(i); break; }
      let same = true; const j = kept[at];
      for (let k = 0; k < 11; k++) if (bits[i * 11 + k] !== bits[j * 11 + k]) { same = false; break; }
      if (same) { remap[i] = at; break; }
      h = (h + 1) & mask;
    }
  }
  const v = new Float32Array(kept.length * 11);
  kept.forEach((i, at) => v.set(rows.subarray(i * 11, i * 11 + 11), at * 11));
  const index = new Uint32Array(total);
  for (let i = 0; i < total; i++) index[i] = remap[source ? source[i] : i];
  return { v, index };
}
function join(list) {
  const v = new Float32Array(list.reduce((s, g) => s + g.v.length, 0)), index = new Uint32Array(list.reduce((s, g) => s + g.index.length, 0));
  let a = 0, b = 0;
  for (const g of list) { v.set(g.v, a); for (let i = 0; i < g.index.length; i++) index[b + i] = g.index[i] + a / 11; a += g.v.length; b += g.index.length; }
  return { v, index };
}
async function prefab(root, folder) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert(), groups = new Map();
  const list = [];
  root.traverse((mesh) => { if (mesh.isMesh && !mesh.isInstancedMesh) list.push(mesh); });
  for (const mesh of list) {
    if (mesh.material.isShaderMaterial && !Object.values(surfaces).some((s) => s.material === mesh.material)) continue;
    const g = mesh.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
    const id = await material(mesh.material, folder), key = [id, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder].join();
    if (!groups.has(key)) groups.set(key, { material: id, cast: mesh.castShadow, receive: mesh.receiveShadow, order: mesh.renderOrder, parts: [] });
    groups.get(key).parts.push(weld(g));
  }
  return [...groups.values()].map(({ parts, ...rest }) => {
    const { v, index } = join(parts);
    return { ...rest, vertices: v.length / 11, indices: index.length, v: write(v), i: write(index) };
  });
}
const plain = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'function' ? undefined : v)));
const begin = () => { chunks = []; size = 0; materials = []; textures = new Map(); matIds = new Map(); };
async function finish(folder, data) {
  await post(`${folder}/data.bin`, new Blob(chunks));
  await post(`${folder}/data.json`, JSON.stringify({ ...data, materials }));
  return { mb: (size / 1e6).toFixed(1), materials: materials.length, textures: textures.size };
}
export async function exportPickups() {
  await Promise.all([fontsReady, ...scans]);
  begin();
  const out = {};
  for (const [name, model] of Object.entries(pickups)) out[name] = await prefab(model, 'common');
  return finish('common', { pickups: out });
}
export async function exportCity(id, variants = 3) {
  await Promise.all([fontsReady, ...scans]);
  const stage = (await import(`./stages/${id}/index.js`)).default, card = (await import(`./stages/${id}/city.js`)).default;
  await learnLettering(stage.lettering);
  begin();
  const out = { id, card, stage: plain({ ...stage, roads: undefined, districts: undefined, obstacles: undefined }), roads: [], districts: [], obstacles: {} };
  for (const build of stage.roads) out.roads.push(await prefab(bake(build, { groundShade: true }), id));
  for (const d of stage.districts) {
    const sides = [[], []];
    for (const [k, side] of [-1, 1].entries()) for (let i = 0; i < variants; i++) sides[k].push(await prefab(bake((g) => d.buildSide(g, side), { groundShade: true }), id));
    out.districts.push({ name: d.name, sides });
  }
  for (const kind of ['low', 'high', 'full', 'vehicle']) {
    out.obstacles[kind] = [];
    for (const build of stage.obstacles[kind]) out.obstacles[kind].push({ name: build.name, steams: !!build.steams, parts: await prefab(bake(build), id) });
  }
  if (stage.life) {
    const place = new THREE.Group();
    stage.life(place);
    out.life = [];
    for (const child of place.children) {
      const node = { type: child.type, position: child.position.toArray(), scale: child.scale.toArray(), material: child.material?.type, instances: child.isInstancedMesh ? child.count : 0 };
      if (child.isInstancedMesh) { const g = weld(child.geometry); node.v = write(g.v); node.i = write(g.index); node.vertices = g.v.length / 11; node.indices = g.index.length; }
      else if (child.isGroup && child.children.some((c) => c.isGroup)) { node.children = []; for (const c of child.children) node.children.push({ position: c.position.toArray(), parts: await prefab(c, id) }); }
      else if (child.isGroup) { const p = child.position.clone(); node.parts = await prefab(child, id); }
      out.life.push(node);
    }
  }
  const sky = paint(2800, 700, stage.paintHorizon);
  await post(`${id}/horizon.png`, await new Promise((done) => sky.image.toBlob(done, 'image/png')));
  return finish(id, out);
}
