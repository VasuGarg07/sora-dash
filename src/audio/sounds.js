import { play, preload, unlockAudio, volume } from 'plinkfx/core';
import {
  coinSoft, dash, jump, land, slide, stepStone, powerup, shieldOn, glassBreak, whoosh, crateBreak,
  carCrash, speedUp, highscore, gameOver, boost, levelUp, summon, shieldOff, confirm, invincible, powerDown,
} from 'plinkfx/sounds';

const powerSounds = { magnet: powerup, shield: shieldOn, jump: boost, double: levelUp, slow: summon };

unlockAudio();
volume(0.7);
preload([confirm, dash, jump, land, slide, stepStone, coinSoft, carCrash, powerup, shieldOn, glassBreak, speedUp, whoosh, crateBreak, invincible, powerDown]);

export const sounds = {
  start: () => play(confirm, { volume: 0.7 }),
  move: (direction) => play(dash, { volume: 0.35, pan: direction * 0.4 }),
  jump: () => play(jump, { volume: 0.5 }),
  land: () => play(land, { volume: 0.5 }),
  slide: () => play(slide, { volume: 0.6 }),
  step: () => play(stepStone, { volume: 0.22, cooldown: 0.1 }),
  coin: () => play(coinSoft, { volume: 0.14, rate: 0.85, cooldown: 0.09 }),
  power: (name) => play(powerSounds[name], { volume: 0.6 }),
  powerOver: () => play(shieldOff, { volume: 0.35 }),
  shieldBreak: () => play(glassBreak, { volume: 0.8 }),
  nearMiss: () => play(whoosh, { volume: 0.6 }),
  smash: () => play(crateBreak, { volume: 0.7 }),
  feverStart: () => play(invincible, { volume: 0.5 }),
  feverEnd: () => play(powerDown, { volume: 0.4 }),
  speedUp: () => play(speedUp, { volume: 0.5 }),
  crash: () => play(carCrash, { volume: 0.9 }),
  gameOver: () => play(gameOver, { volume: 0.6, delay: 0.9 }),
  newBest: () => play(highscore, { volume: 0.7, delay: 0.9 }),
};
