import { box, cyl } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { CHUNK } from '../../config.js';
import { grove, bush, litter, maple, tones } from './trees.js';
import { kerb } from './paving.js';
import { standingLamp, stoneLantern, paperLamp, pool } from './crafts.js';

const cane = () => on('plastic', pick(['#c4a04c', '#b08c3c', '#d4b464']));

function brushFence(g, side) {
  const x = side * 6;
  box(g, 0.24, 1, CHUNK, on('kyotoTwigs', '#d8b890'), x, 0.62, 0);
  for (const y of [0.42, 0.8]) for (const s of [-1, 1]) cyl(g, 0.045, 0.045, CHUNK, cane(), x + s * 0.15, y, 0, 8).rotation.x = Math.PI / 2;
  for (const s of [-1, 0, 1]) cyl(g, 0.06, 0.06, CHUNK, cane(), x + s * 0.085, s ? 1.12 : 1.19, 0, 8).rotation.x = Math.PI / 2;
  for (let z = -11; z < 12; z += 2) {
    cyl(g, 0.065, 0.065, 1.35, cane(), x - side * 0.2, 0.68, z, 8);
    for (const y of [0.42, 0.8, 1.14]) box(g, 0.18, 0.1, 0.12, '#2a1c18', x - side * 0.12, y, z);
  }
}

export function bambooGrove(g, side) {
  kerb(g, side);
  box(g, 23, 0.14, CHUNK, on('kyotoMoss'), side * 15.4, 0.07, 0);
  box(g, 1.7, 0.03, CHUNK, on('kyotoGravel', '#c8b498'), side * 4.85, 0.145, 0);
  brushFence(g, side);
  grove(g, side, 6.7, 95);
  for (let z = -10.5; z < 12; z += 3) standingLamp(g, side * 5.3, 0.16, z + rand(-0.3, 0.3), 0.72);
  for (const z of [-10, -4, 2, 8]) {
    paperLamp(g, side * rand(6.6, 7.2), rand(3, 4.4), z, 0.24, z % 4 === 0);
    pool(g, 5, 5, side * 8, z, 0.5, '#ffb45c', 0.16);
  }
  stoneLantern(g, side * 5.1, 0.16, rand(-1, 1), 0.95);
  for (let i = 0; i < 9; i++) bush(g, side * rand(6.6, 7.4), 0.45, rand(-11.5, 11.5), rand(0.5, 0.8), pick([tones.green, tones.green, tones.orange]));
  maple(g, side * 6.9, 0.1, rand(-8, 8), { scale: 1 });
  litter(g, side * 5, 0.17, 0, 1.6, CHUNK, 44);
}
