import { box, soft, cyl, lantern, pane, group, sign, wire, neonSign, halo } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { shrub } from '../../flora/plants.js';
import { pick, rand, chance } from '../../art/random.js';

const walls = [
  on('plaster', '#f0e6d8'), on('plaster', '#d8dde6'), on('brick', '#ffffff'), on('brick', '#ffd9c0'), on('tiles', '#e8dccb'),
  on('tiles', '#b9c4d0'), on('panels', '#cfd2d8'), on('concrete', '#f0ede6'), on('tiles', '#c98f78'),
];
const shops = [
  ['RAMEN', '#b8242c', '#fff4dc'], ['CAFE', '#2c5145', '#f4e6c8'], ['BOOKS', '#22386e', '#ffffff'],
  ['FLOWERS', '#c9567c', '#ffffff'], ['STREET EATS', '#d9691c', '#ffffff'], ['MINI MART', '#15805e', '#ffffff'],
];
const neon = [
  ['KARAOKE', '#ff1470'], ['ARCADE', '#8a3cff'], ['GRILL', '#ff2a1a'], ['SUSHI', '#00c8ff'], ['COFFEE', '#ff8a00'], ['HOTEL', '#2a6aff'], ['24H', '#10ff70'], ['BAR', '#ff30d0'],
];
const laundry = ['#f4f4f4', '#e08aa4', '#86b8dc', '#e8d08a'];
const frame = on('metal', '#5c5f68'), railing = on('metal', '#8d9098'), slab = on('concrete', '#e0dcd4');

function windowUnit(g, x, y, w) {
  const h = 1.45;
  pane(g, w, h, chance(0.55) ? on('room') : on('glass', '#5a6678'), x, y, 0.03);
  for (const s of [-1, 1]) box(g, 0.07, h + 0.12, 0.14, frame, x + s * w / 2, y, 0.06);
  for (const s of [-1, 1]) box(g, w + 0.14, 0.07, 0.14, frame, x, y + s * h / 2, 0.06);
  box(g, 0.05, h, 0.09, frame, x + w * 0.02, y, 0.06);
  box(g, w + 0.3, 0.07, 0.26, slab, x, y - h / 2 - 0.08, 0.1);
}

function balcony(g, x, y, w) {
  box(g, w, 0.14, 1, slab, x, y - 1.02, 0.5);
  soft(g, w, 0.07, 0.08, railing, x, y - 0.12, 0.95, 0.03);
  if (chance(0.5)) box(g, w, 0.8, 0.05, on('glass', '#8fa3ad'), x, y - 0.55, 0.95);
  else for (let i = -w / 2; i <= w / 2 + 0.01; i += 0.16) box(g, 0.025, 0.8, 0.025, railing, x + i, y - 0.55, 0.95);
  for (const s of [-1, 1]) box(g, 0.05, 0.85, 1, railing, x + s * w / 2, y - 0.55, 0.5);
  if (chance(0.45)) {
    cyl(g, 0.02, 0.02, 2.6, railing, x - w / 4, y + 0.62, 0.75, 8).rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) soft(g, 0.36, rand(0.45, 0.75), 0.02, on('fabric', pick(laundry)), x - w / 4 - 0.95 + i * 0.46, y + 0.28, 0.75, 0.01);
  }
}

function airCon(g, x, y) {
  soft(g, 0.8, 0.56, 0.34, on('plastic', '#d5d3cd'), x, y, 0.28, 0.04);
  cyl(g, 0.21, 0.21, 0.02, '#3c3e44', x - 0.12, y, 0.455, 24).rotation.x = Math.PI / 2;
  for (let i = -2; i <= 2; i++) box(g, 0.4, 0.012, 0.02, on('plastic', '#b5b3ae'), x - 0.12, y + i * 0.07, 0.47);
  cyl(g, 0.03, 0.03, 1.3, on('plastic', '#cfcac0'), x + 0.45, y - 0.7, 0.08, 8);
  for (const s of [-1, 1]) box(g, 0.04, 0.05, 0.42, railing, x + s * 0.3, y - 0.31, 0.2);
}

function upperFloors(g, width, floors, base, balconies) {
  const bays = Math.max(1, Math.floor(width / 2.1));
  const step = width / bays;
  for (let f = 0; f < floors; f++) {
    const y = base + 1.4 + f * 2.7;
    box(g, width + 0.08, 0.16, 0.12, slab, 0, y + 1.28, 0.04);
    for (let b = 0; b < bays; b++) {
      const x = -width / 2 + step * (b + 0.5);
      windowUnit(g, x, y, step * 0.62);
      if (!balconies && chance(0.3)) airCon(g, x, y - 1.05);
    }
    if (balconies) balcony(g, 0, y, width - 0.6);
  }
}

function paperLantern(g, x, y, z) {
  lantern(g, x, y, z, 0.22);
  cyl(g, 0.008, 0.008, 0.4, '#1c1a1c', x, y + 0.5, z, 6);
}

function planter(g, x, z) {
  soft(g, 1.1, 0.42, 0.42, on('concrete', '#c0785c'), x, 0.36, z, 0.04);
  shrub(g, x - 0.28, 0.72, z, 0.36);
  shrub(g, x + 0.28, 0.7, z, 0.34);
}

function awning(g, width, color) {
  const strips = Math.floor(width / 0.4), size = width / strips;
  for (let i = 0; i < strips; i++) {
    const x = -width / 2 + size * (i + 0.5), cloth = on('fabric', i % 2 ? '#ece6da' : color);
    box(g, size, 0.03, 1.3, cloth, x, 2.68, 0.62).rotation.x = 0.36;
    box(g, size, 0.2, 0.02, cloth, x, 2.35, 1.23);
  }
  for (const s of [-1, 1]) cyl(g, 0.02, 0.02, 1.35, railing, s * (width / 2 - 0.05), 2.42, 0.6, 8).rotation.x = Math.PI / 2 + 0.05;
}

function shopFront(g, width) {
  const [name, color, ink] = pick(shops);
  box(g, width - 0.1, 0.5, 0.2, on('tiles', '#6a6460'), 0, 0.3, 0.06);
  const panes = Math.floor(width / 1.6), w = (width - 0.5) / panes, door = Math.floor(panes / 2);
  for (let i = 0; i < panes; i++) {
    const x = -width / 2 + 0.25 + w * (i + 0.5), isDoor = i === door;
    pane(g, w - 0.06, isDoor ? 2.35 : 1.85, on('shop'), x, isDoor ? 1.25 : 1.5, 0.09);
    for (const s of [-1, 1]) box(g, 0.07, 2.45, 0.16, frame, x + s * w / 2, 1.28, 0.08);
    if (isDoor) {
      cyl(g, 0.022, 0.022, 0.7, on('chrome', '#dddddd'), x + w * 0.3, 1.2, 0.18, 10);
      for (let j = -1; j < 2; j++) soft(g, w / 3 - 0.04, 0.55, 0.025, on('fabric', color), x + j * w / 3, 2.1, 0.22, 0.01);
    }
  }
  box(g, width - 0.2, 0.09, 0.2, frame, 0, 2.5, 0.08);
  if (chance(0.75)) awning(g, width - 0.3, color);
  soft(g, width - 0.3, 0.95, 0.24, on('plastic', color), 0, 3.3, 0.12, 0.04);
  sign(g, name, Math.min(width - 0.8, 4.2), 0.78, color, ink, 0, 3.3, 0.25, 0.75);
  for (const x of [-width / 3, 0, width / 3]) {
    cyl(g, 0.02, 0.02, 0.5, railing, x, 3.95, 0.4, 8).rotation.x = 1.1;
    soft(g, 0.34, 0.07, 0.12, glow('#ffdfae', 1.05), x, 3.98, 0.62, 0.03);
  }
  if (chance(0.55)) for (const x of [-width / 2 + 0.4, width / 2 - 0.4]) paperLantern(g, x, 1.85, 1.35);
  if (chance(0.6)) planter(g, -width / 2 + 0.9, 0.7);
}

function roof(g, x, width, depth, top) {
  for (const s of [-1, 1]) box(g, depth + 0.2, 0.7, 0.2, slab, x, top + 0.3, s * width / 2);
  for (const s of [-1, 1]) box(g, 0.2, 0.7, width, slab, x + s * depth / 2, top + 0.3, 0);
  if (chance(0.5)) {
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) cyl(g, 0.05, 0.05, 1.1, railing, x + dx, top + 0.7, dz, 8);
    cyl(g, 0.9, 0.9, 1.5, on('metalPlate', '#dfe6ea'), x, top + 2, 0, 28);
    cyl(g, 0.08, 0.96, 0.4, on('metal', '#8a939c'), x, top + 2.95, 0, 28);
  } else {
    soft(g, 1.6, 1, 1.8, on('shutter', '#e4e4e4'), x, top + 0.9, 1, 0.05);
    cyl(g, 0.03, 0.04, 3, railing, x, top + 1.8, -1, 8);
    for (const y of [2.2, 2.6, 3]) box(g, 0.03, 0.03, 1 - (y - 2.2) * 0.6, railing, x, top + y, -1);
  }
}

function billboard(g, width, height) {
  const [text, color] = pick(neon), w = Math.min(width - 1, 5.2);
  soft(g, w + 0.3, 2.1, 0.3, on('metal', '#55585f'), 0, height - 1.6, 0.25, 0.04);
  neonSign(g, text, w, 1.8, color, 0, height - 1.6, 0.42);
  for (const s of [-1, 1]) box(g, w + 0.3, 0.05, 0.05, glow(pick(['#ff4fa0', '#50e0ff', '#ffd050']), 2.4), 0, height - 1.6 + s * 1.05, 0.44);
}

function bladeSign(g, side, front, width, height, order) {
  const [text, color] = pick(neon);
  const x = front - side * 0.8, h = Math.max(1.6, text.length * 0.74 + 0.3), y = Math.min(height - h / 2 - 0.3, rand(4.8, 6.2) + order * 4.6 + h / 2);
  const z = width / 2 - 0.6 - order * width * 0.28;
  soft(g, 1.14, h + 0.12, 0.28, on('metal', '#7d8088'), x, y, z, 0.03);
  neonSign(g, text, 1.06, h, color, x, y, z + 0.145);
  halo(g, 5, h + 3, color, front - side * 0.06, y, z, 0.32).rotation.y = Math.PI / 2;
  if (y < 9) halo(g, 3.4, 4.6, color, side * 5.4, 0.2, z + 1, 0.22).rotation.x = -Math.PI / 2;
  for (const dy of [-h / 3, h / 3]) box(g, 0.35, 0.06, 0.06, frame, front - side * 0.12, y + dy, z);
}

export function building(g, side, z, width, rules) {
  const floors = pick(rules.floors), hasBalconies = chance(rules.balconies);
  const height = 3.9 + floors * 2.7;
  const depth = 7, front = side * 7.1, x = front + side * depth / 2;
  const lot = group(g, 0, 0.1, z);
  box(lot, depth, height, width, pick(rules.walls ?? walls), x, height / 2, 0);

  const street = group(lot, front, 0, 0);
  street.rotation.y = -side * Math.PI / 2;
  if (chance(rules.shops)) shopFront(street, width);
  else {
    pane(street, width - 0.8, 2.7, on('shutter'), 0, 1.4, 0.04);
    for (const s of [-1, 1]) box(street, 0.12, 2.8, 0.14, frame, s * (width / 2 - 0.36), 1.4, 0.06);
  }
  upperFloors(street, width, floors, 3.9, hasBalconies);

  const end = group(lot, x, 0, width / 2);
  upperFloors(end, depth - 0.6, floors, 3.9, false);
  roof(lot, x, width, depth, height);
  for (let i = 0; i < rules.signs; i++) bladeSign(lot, side, front, width, height, i);
  if (rules.signs > 1) billboard(street, width, height);
  cyl(lot, 0.06, 0.06, height - 0.4, on('plastic', '#b8b2a8'), front - side * 0.08, height / 2, -width / 2 + 0.2, 10);
}

export function utilityPole(g, side) {
  const x = side * 4.75, steel = on('metal', '#7a7d84');
  cyl(g, 0.12, 0.17, 9, on('concrete', '#c8c4bc'), x, 4.5, 8);
  for (const y of [7.6, 8.4]) box(g, 1.9, 0.1, 0.1, steel, x, y, 8);
  cyl(g, 0.32, 0.32, 0.95, on('metalPlate', '#c4c9cc'), x + side * 0.5, 6.7, 8, 24);
  soft(g, 0.4, 0.6, 0.25, on('plastic', '#c9c6be'), x, 3, 8.2, 0.03);
  for (const y of [7.7, 8.5]) for (const dx of [-0.8, 0, 0.8]) {
    cyl(g, 0.05, 0.07, 0.18, on('plastic', '#efeae2'), x + dx, y + 0.08, 8, 10);
    wire(g, [x + dx, y + 0.18, 8], [x + dx, y + 0.18, -16], 0.45);
  }
  wire(g, [x, 6.3, 8], [side * 7.1, 5.2, 2], 0.3);
}

export function crossWires(g) {
  for (const z of [-3, 4]) {
    wire(g, [-7, 8.6, z], [7, 8, z + 1], 0.5);
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      lantern(g, -7 + 14 * t, 8.32 - 0.6 * t - 2 * t * (1 - t), z + t, 0.16);
    }
  }
}
