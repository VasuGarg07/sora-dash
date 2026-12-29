import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { pane, soft, cyl, group, decal, lampGlow } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import { CHUNK, LANE, ROAD_HALF, WALK_EDGE } from '../../config.js';
import { snow, packedSnow, darkIron } from './materials.js';
import { lampLit } from './moving.js';
import { overhead } from './lights.js';
import { bumpy, snowField, snowCap } from './snow.js';

const PX = 70;
const { smoothstep, lerp } = THREE.MathUtils;
const slush = [84, 98, 128], fresh = [172, 191, 224], marking = [206, 200, 192];

function looping(x, z, seed, stretch) {
  const at = (away) => bumpy(x * stretch + seed, away * stretch * 0.4);
  return lerp(at(z), at(z - CHUNK), z / CHUNK);
}

const paintRoad = (seed, crossing) => paint(ROAD_HALF * 2 * PX, CHUNK * PX, (c, w, h) => {
  const image = c.createImageData(w, h);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = px / PX - ROAD_HALF, z = py / PX;
    const middle = Math.sin(z / CHUNK * Math.PI), lane = Math.round(x / LANE);
    const inLane = Math.abs(x - lane * LANE + bumpy(z * 0.16, seed + lane * 9) * 0.26 * middle);
    const rut = smoothstep(0.3 - Math.abs(inLane - 0.62), 0, 0.24);
    const ownPatch = bumpy(x * 0.6 + seed, z * 0.3) * middle;
    const zebra = crossing && z > 9.4 && z < 13;
    const ridge = smoothstep(Math.abs(x - lane * LANE), 0.82, 1.2), edge = smoothstep(Math.abs(x), 3.05, 3.7);
    let depth = 0.06 + ridge * 0.42 + edge * 0.8 + looping(x, z, 5, 0.5) * 0.42 + looping(x, z, 30, 2.6) * 0.2 + ownPatch * 0.3 - rut * 0.24;
    if (crossing) depth -= 0.12 * smoothstep(2.5 - Math.abs(z - 11.2) + looping(x, z, 80, 1.4) * 0.6, 0, 1.1);
    const tread = rut * 0.05 * Math.sign(Math.sin((z + Math.abs(inLane - 0.62)) * 38));
    const cover = smoothstep(depth + tread, 0.12, 0.42), grain = rand(-9, 9) + tread * 160;
    const stripe = zebra && (x + ROAD_HALF - 0.5) % 0.9 < 0.48 && x > -3.4 ? (1 - cover) * (0.5 + 0.3 * bumpy(x * 1.4, z * 0.7 + 40)) : 0;
    const i = (py * w + px) * 4, whiten = smoothstep(depth, 0.3, 0.95);
    for (let k = 0; k < 3; k++) image.data[i + k] = lerp(lerp(slush[k], fresh[k], whiten) + grain, marking[k], stripe);
    image.data[i + 3] = 255 * Math.max(cover * 0.97, stripe);
  }
  c.putImageData(image, 0, 0);
});

const wave = (z, times, shift = 0) => Math.sin(z / CHUNK * Math.PI * 2 * times + shift);
const bank = (crossing) => (x, z) => {
  const across = (x - 3.74) / 1.75;
  if (across <= 0) return -0.02;
  const lumps = 0.5 + 0.12 * wave(z, 2) + 0.09 * wave(z, 5, x * 2) + 0.07 * wave(z, 11, x * 5);
  const gap = crossing ? 1 - 0.85 * smoothstep(2.6 - Math.abs(z + 0.8), 0, 0.8) : 1;
  return 0.14 + Math.sin(Math.min(1, across) * Math.PI) ** 0.75 * lumps * gap;
};
const trodden = (x, z) => 0.2 + 0.035 * wave(z, 9, x * 5) + 0.03 * wave(z, 21, x * 11);

export const land = (g, side, from = WALK_EDGE, to = 27, rise = 0) =>
  snowField(g, side * (side > 0 ? from : to), side * (side > 0 ? to : from), CHUNK, snow,
    (x, z) => 0.22 + smoothstep(x, 11, 27) * rise + smoothstep(x, 7, 9) * (0.12 * wave(z, 2, x) + 0.08 * wave(z, 4, x * 1.7)), 24);

function signal(g, side) {
  const x = side * 4.45;
  cyl(g, 0.08, 0.1, 5.7, darkIron, x, 2.85, 2.2, 14);
  cyl(g, 0.045, 0.045, 1.5, darkIron, x - side * 0.7, 5.4, 2.2, 10).rotation.z = Math.PI / 2;
  const lights = group(g, x - side * 1.3, 4.9, 2.25);
  soft(lights, 0.5, 1.5, 0.26, on('plastic', '#d8dce0'), 0, 0, 0, 0.12);
  snowCap(lights, 0.6, 0.24, 0.42, 0, 0.74, 0);
  [['#4a1818', 0.45], ['#4a3a18', 0], ['#20e898', -0.45]].forEach(([color, y], i) => {
    cyl(lights, 0.17, 0.17, 0.03, i === 2 ? glow(color, 1.25) : on('plastic', color), 0, y, 0.14, 24).rotation.x = Math.PI / 2;
    snowCap(lights, 0.4, 0.07, 0.2, 0, y + 0.17, 0.2);
  });
  lampGlow(lights, 0.9, 0.9, 0, -0.45, 0.2, 0.2);
}

export const road = (seed, crossing, strung) => (g) => {
  pane(g, ROAD_HALF * 2, CHUNK, on('asphalt', '#7c8cb0'), 0, 0, 0).rotation.x = -Math.PI / 2;
  const cover = decal(g, paintRoad(seed, crossing), ROAD_HALF * 2, CHUNK, 0, 0.004, 0);
  cover.rotation.x = -Math.PI / 2;
  cover.material.roughness = 0.85;
  lampLit(cover.material, true);
  if (strung) overhead(g, strung === 'festival' ? 0.5 : -0.5, strung);
  for (const side of [-1, 1]) {
    const edges = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    snowField(g, ...edges(3.72, 5.5), CHUNK, snow, bank(crossing), 72);
    snowField(g, ...edges(5.35, WALK_EDGE + 0.15), CHUNK, packedSnow, trodden, 60);
    if (crossing) signal(g, side);
  }
};
