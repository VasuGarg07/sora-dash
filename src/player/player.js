import * as THREE from 'three';
import { scene } from '../core/view.js';
import { sounds } from '../audio/sounds.js';
import { anime } from '../world/anime.js';
import { dust, sparks } from '../world/effects.js';
import { kickPetals } from '../world/environment.js';
import { loadAvatar } from './avatar.js';
import { animate } from './animate.js';
import { LANE } from '../config.js';

const GRAVITY = 36, JUMP = 13, SUPER_JUMP = 17.5, CAR_ROOF = 2.6, SLIDE_SECONDS = 0.65, STEPS_PER_SECOND = 13 / Math.PI;
const hero = new THREE.Group();
scene.add(hero);
let avatar;
let wanted;

export async function wearAvatar(id) {
  wanted = id;
  const next = await loadAvatar(id);
  if (wanted !== id) return false;
  if (avatar) hero.remove(avatar.vrm.scene);
  avatar = next;
  hero.add(avatar.vrm.scene);
  avatar.vrm.springBoneManager?.reset();
  return true;
}

const pose = (mode, dt) => avatar && animate(avatar, mode, time, dt);

const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.3, 72, 48), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { color: { value: new THREE.Color('#7de3ff') } },
  vertexShader: `
    varying float rim;
    void main() {
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      rim = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-view.xyz)));
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: `
    uniform vec3 color;
    varying float rim;
    void main() { gl_FragColor = vec4(color, 0.04 + 0.95 * pow(rim, 2.6)); }`,
}));
bubble.position.y = 1.15;
hero.add(bubble);

export const position = hero.position;
const DODGE_SECONDS = 0.42;
let superJump = false;
let lane, leftLane, sinceDash, velocity, slide, squash = 0, time = 0;

function changeLane(direction) {
  if (Math.abs(lane + direction) > 1) return;
  leftLane = lane;
  sinceDash = 0;
  lane += direction;
  sounds.move(direction);
  anime.dash(position, direction);
  dust(position, 4, 0.8);
}

export const lean = () => position.x - lane * LANE;
export const justDodged = (x) => sinceDash < DODGE_SECONDS && Math.abs(x - leftLane * LANE) < 0.1;

export function resetPlayer() {
  lane = leftLane = velocity = slide = 0;
  sinceDash = 9;
  position.set(0, 0, 0);
  hero.scale.setScalar(1);
  showBubble(false);
}

export const moves = {
  left: () => changeLane(-1),
  right: () => changeLane(1),
  jump() {
    if (position.y > 0) return;
    velocity = superJump ? SUPER_JUMP : JUMP;
    slide = 0;
    squash = -0.22;
    sounds.jump();
    anime.jump(position);
  },
  slide() {
    slide = SLIDE_SECONDS;
    if (position.y > 0) velocity = -18;
    else anime.slide(position);
    sounds.slide();
  },
};

export function updatePlayer(dt) {
  const stride = Math.floor(time * STEPS_PER_SECOND);
  time += dt;
  sinceDash += dt;
  squash = THREE.MathUtils.damp(squash, 0, 11, dt);
  hero.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
  const running = position.y === 0 && !slide;
  if (running && Math.floor(time * STEPS_PER_SECOND) > stride) {
    sounds.step();
    dust(position, 1, 0.6);
    kickPetals(position, 1);
  }
  if (slide && position.y === 0) {
    sparks(position, 2);
    dust(position, 1, 0.8);
  }
  const offset = lane * LANE - position.x;
  position.x += offset * Math.min(1, dt * 16);
  hero.rotation.z = THREE.MathUtils.damp(hero.rotation.z, -offset * 0.12, 18, dt);
  hero.rotation.y = THREE.MathUtils.damp(hero.rotation.y, -offset * 0.18, 12, dt);
  const wasAirborne = position.y > 0;
  velocity -= GRAVITY * dt;
  position.y = Math.max(0, position.y + velocity * dt);
  if (position.y === 0) {
    velocity = 0;
    if (wasAirborne) {
      anime.land(position);
      dust(position, 10, 1.1);
      kickPetals(position, 9);
      sounds.land();
      squash = 0.24;
    }
  }
  slide = Math.max(0, slide - dt);
  pose(position.y > 0 ? 'jump' : slide > 0 ? 'slide' : 'run', dt);
}

export const setSuperJump = (on) => (superJump = on);

export function isHitBy(kind) {
  if (kind !== 'low' && position.y > CAR_ROOF) return false;
  if (kind === 'low') return position.y < 0.85;
  if (kind === 'high') return !slide || position.y > 0.3;
  return true;
}

export function showBubble(visible, color = '#7de3ff') {
  bubble.visible = visible;
  bubble.material.uniforms.color.value.set(color);
}

export function poseForMenu(dt) {
  time += dt;
  pose('idle', dt);
  hero.rotation.y = Math.PI + Math.sin(time * 0.7) * 0.25;
}

export function poseCrashed(dt) {
  pose('crash', dt);
}
