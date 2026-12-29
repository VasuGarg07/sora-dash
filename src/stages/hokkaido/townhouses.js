import { box, soft, cyl, pane, group, sign, lantern, ring } from '../../art/shapes.js';
import { on, glow } from '../../art/surfaces.js';
import { pick, rand, chance } from '../../art/random.js';
import { stone, planks, timber, darkIron } from './materials.js';
import { snowCap, icicles } from './snow.js';
import { facing, nearEnd, gabled, archedWindow, litWindow, door, chimney } from './buildings.js';
import { hangingBoard } from './street.js';
import { bloom } from './moving.js';

const names = [['ガラス館', '#17405a'], ['硝子工房', '#5a2230'], ['オルゴール', '#3a2450'], ['珈琲館', '#3a2218'], ['海鮮丼', '#14405c'], ['雪あかり', '#6a2c18'], ['スープカレー', '#7a3410']];
const blades = [['寿司', '#c01c24', '#fff0d0'], ['喫茶', '#ffbe5c', '#4a1c10'], ['地酒', '#1c50a0', '#eaf4ff'], ['ガラス', '#1a90a8', '#f0ffff'], ['ラーメン', '#d82c1c', '#fff0c8'], ['宿', '#ffc878', '#401c14'], ['温泉', '#1a7a8c', '#fff4d8']];
const walls = [
  () => stone(pick(['#d2c6b4', '#a8a8b0', '#c8ac94'])), () => on('brick', '#ffffff'), () => on('brick', '#e8b8a4'),
  () => planks('#6aa898'), () => planks('#a85a48'), () => planks('#e0b868'), () => planks('#e8dcc8'), () => planks('#7898c4'),
];
const roofs = ['#3c4658', '#7a3a34', '#2f5a58', '#4a4048'];
const trim = on('matte', '#ece4d4');

function awning(face, width, color) {
  const strips = Math.round(width / 0.45), size = width / strips;
  for (let i = 0; i < strips; i++) {
    const cloth = on('fabric', i % 2 ? '#efe6d6' : color), x = -width / 2 + size * (i + 0.5);
    box(face, size, 0.04, 1.4, cloth, x, 2.86, 0.66).rotation.x = 0.36;
    box(face, size, 0.22, 0.03, cloth, x, 2.52, 1.32);
  }
  snowCap(face, width - 0.1, 0.24, 0.9, 0, 2.99, 0.44).rotation.x = 0.36;
}

function shopFront(face, width) {
  const [name, color] = pick(names), goods = on(pick(['hokkaidoGlass', 'shop'])), panes = 3, w = (width - 1.9) / panes, left = -width / 2 + 0.3;
  soft(face, width - 0.3, 0.55, 0.3, stone('#8a8480'), 0, 0.35, 0.08, 0.04);
  for (let i = 0; i < panes; i++) {
    pane(face, w - 0.1, 1.9, goods, left + w * (i + 0.5), 1.62, 0.12);
    for (const s of [-1, 1]) box(face, 0.1, 2.05, 0.2, timber('#4a2c20'), left + w * (i + 0.5 + s / 2), 1.62, 0.12);
  }
  box(face, width - 1.7, 0.12, 0.24, timber('#4a2c20'), left + w * 1.5, 2.6, 0.12);
  door(face, width / 2 - 0.95, 1.1, pick(['#8a4a2c', '#2c6a5c', '#a83028']));
  if (chance(0.5)) awning(face, width - 0.4, pick(['#b8242c', '#1c5c78', '#c87818', '#2c6a4c']));
  else {
    box(face, width - 0.2, 0.1, 1.3, planks('#4a3428'), 0, 3.02, 0.6).rotation.x = 0.16;
    snowCap(face, width, 0.36, 1.45, 0, 3.05, 0.62).rotation.x = 0.16;
    icicles(face, width - 0.4, 2.92, 1.22);
    for (let x = -width / 2 + 0.6; x < width / 2; x += 0.95) lantern(face, x, 2.45, 1.05, 0.14);
  }
  hangingBoard(face, name, 0, 3.72, 0.2, Math.min(3.2, width - 2), 0.62, color);
  bloom(face, width * 1.15, 5, 0, 0.34, 1.7, '#ffa040', 0.62, true);
  bloom(face, width * 1.3, 4.4, 0, 1.7, 0.7, '#ff9838', 0.2);
}

function bladeSign(lot, side, x, y) {
  const [text, color, ink] = pick(blades), h = text.length * 0.78 + 0.3;
  const blade = group(lot, x, y + h / 2, 0.95);
  blade.rotation.y = side * Math.PI / 2;
  soft(blade, 1, h + 0.14, 0.24, darkIron, 0, 0, 0, 0.03);
  sign(blade, text, 0.88, h, color, ink, 0, 0, 0.13, 0.8);
  snowCap(blade, 1.1, 0.22, 0.36, 0, h / 2 + 0.06, 0);
  bloom(blade, 3.2, h + 2.4, 0, 0, 0.3, color, 0.24);
}

function balcony(face, y, width) {
  box(face, width, 0.14, 1, planks('#5a3a2c'), 0, y, 0.5);
  for (let x = -width / 2 + 0.1; x <= width / 2; x += 0.24) box(face, 0.05, 0.75, 0.05, darkIron, x, y + 0.42, 0.95);
  box(face, width, 0.07, 0.08, darkIron, 0, y + 0.8, 0.95);
  snowCap(face, width + 0.05, 0.18, 0.24, 0, y + 0.82, 0.95);
  snowCap(face, width - 0.2, 0.22, 0.7, 0, y + 0.07, 0.45);
  icicles(face, width - 0.2, y - 0.07, 0.95);
}

function parapet(lot, width, deep, tall, wall) {
  box(lot, width, tall, deep, wall, 0, tall / 2, -deep / 2);
  box(lot, width + 0.4, 0.3, deep + 0.4, trim, 0, tall, -deep / 2);
  for (let x = -width / 2 + 0.3; x < width / 2; x += 0.6) box(lot, 0.22, 0.24, 0.3, trim, x, tall - 0.26, 0.1);
  snowCap(lot, width + 0.5, 0.6, deep + 0.5, 0, tall + 0.14, -deep / 2);
  icicles(lot, width, tall - 0.12, 0.2);
}

function clockTower(lot, tall, wall) {
  const top = tall + 3;
  box(lot, 2.4, 3.2, 2.4, wall, 0, tall + 1.5, -1.3);
  box(lot, 2.8, 0.22, 2.8, trim, 0, top + 0.1, -1.3);
  for (const turn of [0, Math.PI / 2, -Math.PI / 2]) {
    const dial = group(lot, Math.sin(turn) * 1.23, tall + 1.7, -1.3 + Math.cos(turn) * 1.23);
    dial.rotation.y = turn;
    cyl(dial, 0.8, 0.8, 0.05, glow('#ffe2a4', 1.15), 0, 0, 0, 32).rotation.x = Math.PI / 2;
    ring(dial, 0.82, 0.07, darkIron, 0, 0, 0.03);
    box(dial, 0.07, 0.55, 0.03, darkIron, 0, 0.24, 0.05);
    box(dial, 0.4, 0.07, 0.03, darkIron, 0.17, 0, 0.05);
    bloom(dial, 4, 4, 0, 0, 0.3, '#ffbe60', 0.35);
  }
  const spire = cyl(lot, 0.05, 1.85, 2.2, on('metalPlate', '#2f5a58'), 0, top + 1.3, -1.3, 4);
  spire.rotation.y = Math.PI / 4;
  const snowy = cyl(lot, 0.05, 1.2, 1.5, on('hokkaidoSnow', '#c3d3ea'), 0, top + 1.72, -1.3, 4);
  snowy.rotation.y = Math.PI / 4;
}

function upstairs(face, width, floors, wall) {
  const bays = Math.max(2, Math.round(width / 2.2)), bay = width / bays, arched = chance(0.4), shutter = on('hokkaidoPlanks', pick(['#2c6a5c', '#7a2c28', '#2c4a7a', '#4a3428']));
  for (let f = 0; f < floors; f++) {
    const y = 5.35 + f * 2.75, withBalcony = width < 10 && chance(0.3);
    if (withBalcony) balcony(face, y - 0.95, width - 0.8);
    else box(face, width + 0.1, 0.14, 0.2, trim, 0, y - 1.15, 0.06);
    for (let b = 0; b < bays; b++) {
      const x = -width / 2 + bay * (b + 0.5);
      if (arched) archedWindow(face, x, y - 0.15, bay * 0.42, 1.05);
      else {
        litWindow(face, x, y, bay * 0.46, 1.35);
        if (!withBalcony) for (const s of [-1, 1]) box(face, bay * 0.17, 1.45, 0.06, shutter, x + s * bay * 0.35, y, 0.06);
      }
    }
  }
}

export function townhouse(g, side, z, width, front, { shop = true, floors = pick([1, 2, 2, 3]), kind = pick(['gable', 'gable', 'eaves', 'eaves', 'parapet', 'tower']) } = {}) {
  const lot = facing(g, side, z, front), wide = width - 0.25, deep = 7, tall = 4.1 + floors * 2.75, wall = pick(walls)(), roof = on('metalPlate', pick(roofs));
  if (kind === 'gable') gabled(lot, { wide, deep, tall, rise: wide * rand(0.26, 0.42), wall, roof });
  else if (kind === 'eaves') {
    const turned = group(lot, wide / 2, 0, -deep / 2);
    turned.rotation.y = Math.PI / 2;
    gabled(turned, { wide: deep, deep: wide, tall, rise: rand(1.8, 2.8), wall, roof, overhang: 0.7 });
    icicles(lot, wide - 0.3, tall - 0.42, 0.6);
  } else {
    parapet(lot, wide, deep, tall, wall);
    if (kind === 'tower') clockTower(lot, tall, wall);
  }
  if (shop) shopFront(lot, wide);
  else for (let x = -wide / 2 + 1.1; x < wide / 2; x += 2.1) archedWindow(lot, x, 1.7, 1.05, 1.5);
  upstairs(lot, wide, floors, wall);
  const end = nearEnd(lot, side, wide, deep);
  for (let f = 0; f < floors; f++) for (const x of [-2, 0.2]) litWindow(end, x, 5.35 + f * 2.75, 1.1, 1.25);
  if (kind === 'gable') litWindow(lot, 0, tall + 0.9, 0.9, 0.9);
  if (shop) {
    bladeSign(lot, side, side * (wide / 2 - 0.5), 4.5);
    if (floors > 1) bladeSign(lot, side, side * (0.5 - wide / 2), rand(6, 7));
  }
  if (chance(0.6)) chimney(lot, side * wide * 0.28, tall + (kind === 'gable' ? 1.4 : 0.9), -deep * 0.65);
}
