import { emit, updateParticles } from './particles.js';
import { renderer } from '../core/view.js';
import { rand } from '../art/random.js';

export function burst({ x, y, z }, tint, count = 10) {
  for (let i = 0; i < count; i++)
    emit({ at: [x, y, z], velocity: [rand(-4, 4), rand(1, 6), rand(-4, 1)], life: rand(0.3, 0.6), size: rand(0.07, 0.15), tint, strength: 2.2, glow: 1, gravity: 9 });
}

let dustTint = '#a89a94';
export const setDust = (tint = '#a89a94') => (dustTint = tint);

export function dust({ x, y, z }, count, force = 1) {
  for (let i = 0; i < count; i++)
    emit({
      at: [x + rand(-0.2, 0.2), y + 0.08, z + rand(-0.1, 0.3)], velocity: [rand(-1.2, 1.2) * force, rand(0.3, 1.2) * force, rand(0, 1)],
      life: rand(0.35, 0.8), size: rand(0.18, 0.4) * force, grow: 1.1, tint: dustTint, alpha: 0.42, drag: 2.5,
    });
}

export function sparks({ x, y, z }, count) {
  for (let i = 0; i < count; i++)
    emit({ at: [x + rand(-0.1, 0.25), y + 0.06, z - 0.3], velocity: [rand(-2, 2), rand(0.6, 3.2), rand(-1, 4)], life: rand(0.18, 0.45), size: rand(0.05, 0.1), tint: '#ffb040', strength: 3, glow: 1, gravity: 9 });
}

export function steam({ x, z }) {
  emit({
    at: [x + rand(-0.4, 0.3), 1.9, z + rand(-0.2, 0.4)], velocity: [rand(0.1, 0.4), rand(0.7, 1.1), 0],
    life: rand(1.1, 1.9), size: rand(0.25, 0.4), grow: 0.55, tint: '#fff1e4', alpha: 0.5, drag: 0.4,
  });
}

function mote() {
  emit({
    at: [rand(-7, 7), rand(0.4, 5.5), rand(-32, -3)], velocity: [rand(-0.2, 0.5), rand(-0.1, 0.2), 0],
    life: rand(2, 4), size: rand(0.03, 0.065), tint: '#ffd9a0', strength: 1.6, alpha: 0.75, glow: 1,
  });
}

let motesDue = 0;
export function updateEffects(dt, move, steaming) {
  motesDue += dt * 26;
  for (; motesDue > 1; motesDue--) mote();
  for (const source of steaming) if (Math.random() < dt * 26) steam(source);
  updateParticles(dt, move, renderer);
}
