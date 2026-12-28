import { muted } from 'plinkfx/core';
import { muteMusic } from './music.js';

const KEY = 'soraMuted';

function apply(on) {
  muted(on);
  muteMusic(on);
  return on;
}

export const restoreMute = () => apply(localStorage.getItem(KEY) === '1');

export function toggleMute() {
  const on = apply(!muted());
  localStorage.setItem(KEY, on ? '1' : '0');
  return on;
}
