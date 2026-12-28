import { scene } from '../core/view.js';
import { group } from '../art/shapes.js';
import { light } from './clock.js';

const lives = new Map();
let current;

export function bringToLife(stage) {
  if (!lives.has(stage)) {
    const place = group(scene);
    lives.set(stage, { place, update: stage.life?.(place) });
  }
  current = lives.get(stage);
  for (const life of lives.values()) life.place.visible = life === current;
}

export function updateLife(dt, move, runner, weather) {
  current?.update?.({ dt, move, runner, weather, light });
}
