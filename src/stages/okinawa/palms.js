import * as THREE from 'three';
import { add, branch, ball, group } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { beam } from './build.js';
import { bright } from './materials.js';

const FRONDS = 34, LEAFLETS = 28;
const fresh = ['#8ccc48', '#70bc3c'], grown = ['#3f9434', '#2f8038', '#54a43a'], old = ['#8c9438', '#b89a40', '#6c8c34'];
const tone = new THREE.Color(), gold = new THREE.Color('#e0cc60');

function crown(tree, top) {
  const positions = [], normals = [], colors = [];
  const face = (corners, light, shades) => corners.forEach((v, i) => {
    positions.push(v.x, v.y, v.z);
    normals.push(light.x, light.y, light.z);
    const { r, g, b } = tone;
    colors.push(r * shades[i], g * shades[i], b * shades[i]);
  });
  for (let i = 0; i < FRONDS; i++) {
    const age = i / (FRONDS - 1), turn = i * 2.4 + rand(-0.2, 0.2), length = rand(3, 3.8) * (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, age + 0.25)));
    const out = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn)), side = new THREE.Vector3(-out.z, 0, out.x);
    const rise = 1.35 - age * 1.5 + rand(-0.12, 0.12), bend = rand(1.15, 1.6), twist = rand(-0.3, 0.3);
    const color = new THREE.Color(pick(age < 0.22 ? fresh : age < 0.8 ? grown : old));
    const at = top.clone(), step = length / LEAFLETS;
    for (let k = 0; k < LEAFLETS; k++) {
      const t = k / LEAFLETS, slope = rise - bend * t * t - bend * 0.25 * t;
      const along = out.clone().multiplyScalar(Math.cos(slope)).setY(Math.sin(slope)), next = at.clone().addScaledVector(along, step * 1.05);
      const depth = (0.34 + 0.66 * Math.min(1, t * 1.7)) * (1 - age * 0.25);
      tone.set('#b4b058');
      const rib = side.clone().multiplyScalar(0.028 * (1.2 - t));
      face([at.clone().sub(rib), next.clone().sub(rib), next.clone().add(rib), at.clone().sub(rib), next.clone().add(rib), at.clone().add(rib)], new THREE.Vector3(0, 1, 0), Array(6).fill(depth));
      if (k > 2) for (const s of [-1, 1]) {
        const reach = (0.22 + 0.86 * Math.sin(Math.PI * (0.12 + 0.8 * t)) ** 0.8) * rand(0.85, 1.1), wide = 0.05 * rand(0.8, 1.2);
        const away = side.clone().multiplyScalar(s).addScaledVector(along, 0.55 + t * 0.6).normalize();
        away.y += 0.22 + twist * s;
        const middle = at.clone().addScaledVector(away, reach * 0.52), tip = at.clone().addScaledVector(away, reach);
        middle.y -= reach * 0.1;
        tip.y -= reach * rand(0.42, 0.62);
        const across = along.clone().multiplyScalar(wide), light = away.clone().multiplyScalar(0.6).addScaledVector(out, 0.35).setY(1.1 - age * 0.5).normalize();
        tone.copy(color).lerp(gold, Math.max(0, t - 0.6) * 0.3 + rand(0, 0.06)).multiplyScalar(rand(0.82, 1.12));
        const a = at.clone().sub(across), b = at.clone().add(across), c = middle.clone().sub(across), d = middle.clone().add(across);
        const inner = depth * 0.62, mid = depth;
        face([a, c, d, a, d, b, c, tip, d], light, [inner, mid, mid, inner, mid, inner, mid, mid * 1.15, mid]);
      }
      at.copy(next);
    }
  }
  const geometry = new THREE.BufferGeometry();
  for (const [name, values] of [['position', positions], ['normal', normals], ['color', colors]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
  add(tree, geometry, on('okinawaFrond'));
}

export function coconutPalm(p, x, y, z, height = rand(6.2, 8)) {
  const tree = group(p), lean = -Math.sign(x) * rand(-0.5, 0.8), swing = rand(-1.1, 1.1), bark = bright('bark', '#dcc09c', 2.4);
  const bow = [[x, y - 0.3, z], [x - lean * 0.35, y + height * 0.33, z - swing * 0.25], [x + lean * 0.15, y + height * 0.7, z + swing * 0.3], [x + lean, y + height, z + swing]];
  branch(tree, bow, 0.23, 0.13, bark);
  const spine = new THREE.CatmullRomCurve3(bow.map((v) => new THREE.Vector3(...v)));
  for (let i = 1; i < 26; i++) {
    const t = i / 26, r = 0.245 - t * 0.095;
    beam(tree, spine.getPointAt(t).toArray(), spine.getPointAt(t + 0.012).toArray(), r, bright('bark', i % 2 ? '#b08c68' : '#8c6c50', 2), r * 0.88, 9);
  }
  beam(tree, [x, y - 0.05, z], [x, y + 0.5, z], 0.38, bark, 0.21, 10);
  const top = new THREE.Vector3(...bow[3]);
  crown(tree, top);
  for (let i = 0; i < 9; i++) ball(tree, 0.045, on('matte', '#7c5c38'), top.x + rand(-0.12, 0.12), top.y - rand(0, 0.35), top.z + rand(-0.12, 0.12)).scale.y = 3;
  for (let i = 0; i < 7; i++) ball(tree, 0.14, on('plastic', pick(['#7c9434', '#a0802c', '#8c5c30'])), top.x + Math.cos(i * 0.9) * 0.25, top.y - 0.25 - (i % 3) * 0.12, top.z + Math.sin(i * 0.9) * 0.25).scale.y = 1.2;
}
