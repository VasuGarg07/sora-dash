import '../vendor/sakuga-vfx/core.js';
import { toScreen } from '../core/view.js';
import { mangaBubble } from './mangaBubble.js';

const fx = window.SakugaFX;
const unit = () => Math.min(innerHeight / 800, innerWidth / 560);
const feet = ({ x, y, z }) => toScreen(x, y, z);
const chest = ({ x, y, z }) => toScreen(x, y + 1.2, z);

export const pauseAnime = (paused) => (fx.paused = paused);

export const anime = {
  dash(hero, direction) {
    const p = chest(hero), s = unit();
    fx.lines(p.x - direction * 50 * s, p.y, { n: 9, dir: direction > 0 ? Math.PI : 0, len: 90 * s, spread: 80 * s, life: 0.28, col: '#ffffff' });
  },
  jump(hero) {
    const p = feet(hero), s = unit();
    fx.lines(p.x, p.y - 30 * s, { n: 7, dir: Math.PI / 2, len: 70 * s, spread: 55 * s, col: '#ffffff' });
  },
  land(hero) {
    const p = feet(hero), s = unit();
    fx.ring(p.x, p.y, { rx: 64 * s, ry: 15 * s, life: 0.28, w: 3 * s });
  },
  slide(hero) {
    const p = feet(hero), s = unit();
    mangaBubble('speed', p.x + 160 * s, p.y - 60 * s, { word: 'zuza', size: 36 * s, life: 0.6, tone: '#cfc6ee', flip: -1 });
  },
  coin(position) {
    const p = toScreen(position.x, position.y, position.z);
    fx.kira(p.x, p.y, { r: 24 * unit(), life: 0.35, col: '#fff3a0', edge: '#e88a1a' });
  },
  power(hero) {
    const p = chest(hero), s = unit();
    fx.starNova(p.x, p.y, { r: 150 * s, life: 0.45 });
    mangaBubble('cloud', p.x + 190 * s, p.y - 140 * s, { word: 'kiraan', size: 46 * s, tone: '#ffe08a' });
  },
  shieldBreak(hero) {
    const p = chest(hero), s = unit();
    fx.impactRays(p.x, p.y, { innerR: 80 * s, outerR: 230 * s });
    fx.yutaponCubes(p.x, p.y, { n: 14, size: 17 * s, speed: 330 * s });
    mangaBubble('crack', p.x - 190 * s, p.y - 130 * s, { word: 'bashi', size: 58 * s, tone: '#9adcf4' });
  },
  speedUp(hero) {
    const p = chest(hero), s = unit();
    fx.focusLines(innerWidth / 2, innerHeight / 2, { rx: innerWidth * 0.36, ry: innerHeight * 0.38, outer: innerWidth * 0.75, n: 60, life: 0.7 });
    mangaBubble('speed', p.x - 220 * s, p.y - 80 * s, { word: 'byun', size: 48 * s, life: 0.8, tone: '#ffc79a' });
  },
  nearMiss(hero, side) {
    const p = chest(hero), s = unit();
    fx.windRibbon(p.x + side * 60 * s, p.y, { len: 190 * s, ang: -Math.PI / 2, curl: side, thick: 13 * s });
    mangaBubble('speed', p.x + side * 180 * s, p.y - 100 * s, { word: 'hyun', size: 36 * s, life: 0.65, tone: '#cfc6ee', flip: side });
  },
  fever(hero) {
    const p = chest(hero), s = unit();
    fx.inkBurst(p.x, p.y, { r: 260 * s, life: 0.5 });
    fx.focusLines(p.x, p.y, { rx: 230 * s, ry: 200 * s, outer: innerWidth, n: 70, life: 0.8 });
    mangaBubble('burst', p.x, p.y - 200 * s, { word: 'dododo', size: 84 * s, life: 1, tone: '#ffcf5a' });
  },
  aura(hero) {
    const p = feet(hero), s = unit();
    fx.auraSwirl(p.x, p.y, 70 * s, { life: 0.6 });
  },
  smash(hero) {
    const p = chest(hero), s = unit();
    fx.impactFlash(p.x, p.y - 40 * s, { r: 150 * s, life: 0.25 });
    fx.yutaponCubes(p.x, p.y, { n: 8, size: 15 * s, speed: 380 * s });
    mangaBubble('burst', p.x + (Math.random() < 0.5 ? -1 : 1) * 200 * s, p.y - 120 * s, { word: 'don', size: 54 * s, life: 0.55, tone: '#ffcf5a' });
  },
  crash(hero) {
    const p = chest(hero), s = unit();
    fx.impactFlash(p.x, p.y, { r: 230 * s, life: 0.4 });
    fx.focusLines(p.x, p.y, { rx: 260 * s, ry: 210 * s, outer: innerWidth, n: 64, life: 0.7 });
    fx.later(70, () => {
      fx.yutaponCubes(p.x, p.y, { n: 18, size: 20 * s, speed: 420 * s });
      mangaBubble('burst', p.x, p.y - 190 * s, { word: 'dogon', size: 108 * s, life: 1.15 });
    });
  },
};
