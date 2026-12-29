import { pane, box, soft, cyl, group, lathe, wire } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { CHUNK, ROAD_HALF } from '../../config.js';
import { rand } from '../../art/random.js';
import { litter } from './trees.js';
import { granite, wood, ink, paperLamp, lampRow, pool } from './crafts.js';

const flatPane = (g, w, d, finish, x, y, z) => (pane(g, w, d, finish, x, y, z).rotation.x = -Math.PI / 2);

export function kerb(g, side) {
  for (let z = -11; z < 12; z += 2) soft(g, 0.24, 0.2, 1.97, granite, side * (ROAD_HALF + 0.08), 0.08, z, 0.03);
}

export function incense(g, x, y, z) {
  const bronze = on('metal', '#8a6a40'), spot = group(g, x, y, z);
  lathe(spot, [[0.2, 0], [0.24, 0.1], [0.16, 0.3], [0.42, 0.5], [0.46, 0.75], [0.4, 0.82], [0.34, 0.74], [0, 0.72]], bronze, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const at = i * 0.9;
    cyl(spot, 0.012, 0.012, 0.24, wood('#8a5a3c'), Math.cos(at) * 0.2, 0.84, Math.sin(at) * 0.2, 5);
    cyl(spot, 0.016, 0.016, 0.03, glow('#ff5a20', 2), Math.cos(at) * 0.2, 0.96, Math.sin(at) * 0.2, 5);
  }
  pane(spot, 1.7, 3.2, on('kyotoSmoke'), 0, 2.45, 0);
}

function lampPost(g, side, z) {
  const post = group(g, side * 4.3, 0, z);
  soft(post, 0.26, 0.4, 0.26, granite, 0, 0.2, 0, 0.03);
  box(post, 0.12, 4.1, 0.12, wood('#5c3626'), 0, 2, 0);
  box(post, 1.1, 0.09, 0.09, wood('#5c3626'), -side * 0.35, 3.8, 0);
  box(post, 1.3, 0.05, 0.4, ink, -side * 0.35, 4.08, 0);
  paperLamp(post, -side * 0.6, 3.2, 0, 0.27);
  pool(g, 4.6, 6, side * 3.4, z, 0.62);
}

export const lane = (style) => (g) => {
  flatPane(g, ROAD_HALF * 2, CHUNK, on('kyotoPaving', '#bcaa9c'), 0, 0, 0);
  for (const x of [-1.2, 1.2]) flatPane(g, 0.16, CHUNK, on('kyotoCobble', '#40383c'), x, 0.005, 0);
  for (const side of [-1, 1]) {
    flatPane(g, 0.5, CHUNK, on('kyotoCobble', '#4c4448'), side * (ROAD_HALF - 0.25), 0.005, 0);
    lampPost(g, side, side * 6);
    litter(g, side * 3.5, 0.007, 0, 0.9, CHUNK, 60);
    for (const z of [rand(-10, -4), rand(1, 9)]) litter(g, side * 3.4, 0.008, z, 1.3, 2.6, 26);
  }
  litter(g, 0, 0.007, 0, 5.4, CHUNK, 22);
  if (style === 'band') for (const z of [-3.4, 3.4]) flatPane(g, ROAD_HALF * 2, 0.7, on('kyotoCobble', '#5c5054'), 0, 0.007, z);
  const cords = { lamps: [-8, 4], band: [0] }[style] ?? [];
  for (const z of cords) {
    for (const side of [-1, 1]) cyl(g, 0.05, 0.08, 6.8, wood('#5c3626'), side * 4.3, 3.4, z, 10);
    wire(g, [-4.3, 6.6, z], [4.3, 6.6, z], 0.35);
    lampRow(g, [-4.3, 6.6, z], [4.3, 6.6, z], 9, 0.35, 0.18);
  }
};
