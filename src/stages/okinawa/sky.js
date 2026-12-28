import { paintRange, ridged } from '../../art/terrain.js';

const HORIZON = 552;

export function paintHorizon(c, width) {
  paintRange(c, width, HORIZON, {
    reach: 60, detail: 0.02, lit: '#7fae8c', shade: '#3f7484', haze: '#a8d4e4',
    profile: (at) => Math.max(0, ridged(at * 0.0035, 9) * 90 - 38),
  });
}
