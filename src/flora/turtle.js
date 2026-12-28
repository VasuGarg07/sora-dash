import * as THREE from 'three';
import { rand } from '../art/random.js';

const AXES = { '&': [1, 0, 0, 1], '^': [1, 0, 0, -1], '/': [0, 1, 0, 1], '+': [0, 0, 1, 1], '-': [0, 0, 1, -1] };
const DOWN = new THREE.Vector3(0, -1, 0);
const axis = new THREE.Vector3(), turn = new THREE.Quaternion(), heading = new THREE.Vector3();

export function trace(text, { step, angle, spin, radius, thin, shrink, droop }) {
  let state = { at: new THREE.Vector3(), facing: new THREE.Quaternion(), step, radius };
  const stack = [], segments = [], tips = [];
  const copy = (s) => ({ ...s, at: s.at.clone(), facing: s.facing.clone() });
  for (const symbol of text) {
    if (symbol === 'F') {
      heading.set(0, 1, 0).applyQuaternion(state.facing).addScaledVector(DOWN, droop * segments.length ** 0.5 * 0.1).normalize();
      const from = state.at.clone(), thick = state.radius;
      state.at.addScaledVector(heading, state.step * rand(0.85, 1.15));
      state.radius *= thin;
      state.facing.multiply(turn.setFromAxisAngle(axis.set(rand(-1, 1), 0, rand(-1, 1)).normalize(), rand(0, 0.16)));
      segments.push({ from, to: state.at.clone(), start: thick, end: state.radius });
    } else if (symbol === 'L') tips.push(state.at.clone());
    else if (symbol === '!') {
      state.step *= shrink;
      state.radius *= 0.72;
    } else if (symbol === '[') stack.push(copy(state));
    else if (symbol === ']') state = stack.pop();
    else if (AXES[symbol]) {
      const [x, y, z, sign] = AXES[symbol];
      state.facing.multiply(turn.setFromAxisAngle(axis.set(x, y, z), sign * (symbol === '/' ? spin : angle) * rand(0.75, 1.25)));
    }
  }
  return { segments, tips };
}
