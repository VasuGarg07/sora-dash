import * as THREE from 'three';
import { scene } from '../core/view.js';
import { bake } from '../art/bake.js';
import { pick, rand, chance } from '../art/random.js';
import { pickups } from './pickups.js';
import { powerNames } from '../powers.js';
import { nextRow, resetPacing, CLEAR } from './pacing.js';
import { LANE, CHUNK } from '../config.js';

const SIDES_PER_DISTRICT = 3;
const DISTRICT_CHUNKS = [5, 8];
const CHUNKS_AHEAD = 7;
const ROW_START = -90;
const FEVER_ODDS = 0.3;
const CLEAR_METRES = 34;
const ONCOMING_SPEED = 0.3;
const KINDS = { L: 'low', H: 'high', F: 'full', M: 'vehicle', O: 'vehicle' };
const OBSTACLES = ['low', 'high', 'full'];
const baked = new Map();
const JUMP_AIR_SECONDS = 0.72;
let things = [];
let wrecks = [];
let street = [];
let rowGap = 0;
let plan = [];
let current;
let lastPicks = [];
let coinLane = 0;
let powerBag = [];

function prefabs(stage) {
  if (!baked.has(stage)) {
    const obstacles = {};
    for (const kind of ['low', 'high', 'full', 'vehicle'])
      obstacles[kind] = stage.obstacles[kind].map((build) => {
        const model = bake(build);
        model.userData.steams = build.steams;
        return model;
      });
    baked.set(stage, {
      obstacles,
      roads: stage.roads.map((build) => bake(build, { groundShade: true })),
      districts: stage.districts.map((district) => ({
        district,
        sides: [-1, 1].map((side) =>
          Array.from({ length: SIDES_PER_DISTRICT }, () => bake((g) => district.buildSide(g, side), { groundShade: true }))),
      })),
    });
  }
  return baked.get(stage);
}

function add(kind, model, x, y, z, extra) {
  const node = model.clone();
  node.position.set(x, y, z);
  scene.add(node);
  things.push({ kind, node, ...extra });
}

export function remove(thing) {
  scene.remove(thing.node);
  things = things.filter((t) => t !== thing);
}

export function smash(thing, awayFrom) {
  things = things.filter((t) => t !== thing);
  const side = Math.sign(thing.node.position.x - awayFrom) || pick([-1, 1]);
  wrecks.push({ node: thing.node, velocity: new THREE.Vector3(side * rand(5, 12), rand(11, 17), -rand(22, 34)), spin: rand(5, 11) });
}

function tossWrecks(dt, move) {
  for (const { node, velocity, spin } of wrecks) {
    velocity.y -= 26 * dt;
    node.position.addScaledVector(velocity, dt);
    node.position.z += move * 0.4;
    node.rotation.x -= spin * dt;
    node.rotation.z += spin * 0.6 * dt;
    if (node.position.y < -5) scene.remove(node);
  }
  wrecks = wrecks.filter(({ node }) => node.position.y >= -5);
}

function addCoin(lane, y, z) {
  add('coin', pickups.coin, lane * LANE, y, z);
}

function coinTrail(kind, lane, z, speed) {
  if (kind === 'low')
    for (let i = 1; i <= 6; i++) {
      const t = i / 7 * JUMP_AIR_SECONDS;
      addCoin(lane, 1 + 13 * t - 18 * t * t, z + (t - JUMP_AIR_SECONDS / 2) * speed);
    }
  else for (let i = -2; i <= 2; i++) addCoin(lane, kind === 'high' ? 0.5 : 1, z + i * 1.6);
}

function nextDistrict({ districts }) {
  if (!plan.length) {
    const order = [...districts].sort(() => Math.random() - 0.5);
    if (order[0] === current) order.push(order.shift());
    plan = order.flatMap((entry) => Array(Math.round(rand(...DISTRICT_CHUNKS))).fill(entry));
  }
  current = plan.shift();
  return current;
}

function pickFresh(options, slot) {
  const choice = pick(options.filter((option) => option !== lastPicks[slot]));
  lastPicks[slot] = choice;
  return choice.clone();
}

function addChunk(stage, z) {
  const models = prefabs(stage), { district, sides } = nextDistrict(models);
  const node = new THREE.Group();
  node.add(pickFresh(models.roads, 0), pickFresh(sides[0], 1), pickFresh(sides[1], 2));
  node.position.z = z;
  scene.add(node);
  street.push({ node, district });
}

export const districtHere = () => (street.find(({ node }) => node.position.z > -CHUNK / 2 && node.position.z <= CHUNK / 2) ?? street[0]).district;

function chooseCoinLane(row) {
  const usable = [0, 1, 2].filter((i) => '.LH'.includes(row[i]) && Math.abs(i - 1 - coinLane) < 2);
  const open = usable.filter((i) => row[i] === '.');
  const choice = pick(open.length && chance(0.6) ? open : usable);
  return choice === undefined ? null : choice;
}

function spawnRow(stage, speed, rush, z) {
  const { obstacles } = prefabs(stage);
  const { row, section, starting, power } = nextRow();
  if (starting) things.push({ kind: 'section', section, node: { position: new THREE.Vector3(0, 0, z + 12) } });
  if (row === CLEAR) return CLEAR_METRES;

  const pace = speed * section.tempo;
  [...row].forEach((symbol, i) => {
    if (symbol === '.') return;
    const x = (i - 1) * LANE;
    const extra = {};
    if (symbol === 'O') extra.oncoming = true;
    if (symbol === 'M') extra.swerve = { from: x, to: i === 1 ? (row[0] === '.' ? -LANE : LANE) : 0 };
    add(symbol === 'M' || symbol === 'O' ? 'full' : KINDS[symbol], pick(obstacles[KINDS[symbol]]), x, 0, z, extra);
  });
  const choice = chooseCoinLane(row);
  if (choice !== null) {
    coinLane = choice - 1;
    if (power) {
      if (!powerBag.length) powerBag = [...powerNames].sort(() => Math.random() - 0.5);
      const kind = chance(FEVER_ODDS) ? 'fever' : powerBag.pop();
      add(kind, pickups[kind], coinLane * LANE, 1.2, z);
    } else if (!row.includes('M') && chance(section.coins)) coinTrail(KINDS[row[choice]], coinLane, z, pace);
  }
  return pace * section.gap * THREE.MathUtils.lerp(1.1, 0.88, rush);
}

export function resetTrack(stage, speed) {
  [...things, ...wrecks].forEach((t) => scene.remove(t.node));
  street.forEach(({ node }) => scene.remove(node));
  plan = [];
  current = undefined;
  things = [];
  wrecks = [];
  street = [];
  coinLane = 0;
  resetPacing();
  for (let i = 0; i < CHUNKS_AHEAD; i++) addChunk(stage, -i * CHUNK);
  let z = -45;
  while (z > ROW_START) z -= spawnRow(stage, speed, 0, z);
  rowGap = ROW_START - z;
}

function steer(thing, speed) {
  const { from, to } = thing.swerve;
  const secondsAway = -thing.node.position.z / speed;
  const k = THREE.MathUtils.smoothstep(2.1 - secondsAway, 0, 0.9);
  thing.node.position.x = THREE.MathUtils.lerp(from, to, k);
  thing.node.rotation.y = Math.sin(k * Math.PI) * Math.sign(to - from) * 0.35;
}

export function scrollTrack(stage, move, speed, rush, dt) {
  tossWrecks(dt, move);
  const passed = [];
  for (const { node } of street) node.position.z += move;
  if (street[0].node.position.z > CHUNK) {
    scene.remove(street.shift().node);
    addChunk(stage, street.at(-1).node.position.z - CHUNK);
  }
  for (const thing of things) {
    const before = thing.node.position.z;
    thing.node.position.z += thing.oncoming ? move * (1 + ONCOMING_SPEED) : move;
    if (thing.swerve) steer(thing, move / Math.max(dt, 1e-4));
    if (before < 0 && thing.node.position.z >= 0) passed.push(thing);
    if (thing.node.position.z > 10) remove(thing);
  }
  rowGap -= move;
  if (rowGap <= 0) {
    rowGap += spawnRow(stage, speed, rush, ROW_START);
  }
  return {
    dodged: passed.filter(({ kind }) => OBSTACLES.includes(kind)),
    section: passed.find(({ kind }) => kind === 'section')?.section,
  };
}

const target = new THREE.Vector3();
export function animatePickups(dt, position, magnetOn) {
  for (const { kind, node } of things) {
    if (!pickups[kind]) continue;
    node.rotation.y += dt * 4;
    if (kind === 'coin' && magnetOn && node.position.z > -18)
      node.position.lerp(target.set(position.x, position.y + 1, 0), Math.min(1, dt * 10));
  }
}

export const steamingCarts = () =>
  things.filter(({ node }) => node.userData?.steams && node.position.z > -45 && node.position.z < 3).map(({ node }) => node.position);

export function thingsTouching(position) {
  return things.filter(({ kind, node }) => {
    if (kind === 'section') return false;
    const reach = kind === 'full' ? 1.9 : 0.7;
    return Math.abs(node.position.z) < reach && Math.abs(node.position.x - position.x) < 1.2;
  });
}
