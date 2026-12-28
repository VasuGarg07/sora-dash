import '../vendor/sakuga-vfx/core.js';
import { comicFont } from '../ui/fonts.js';

const fx = window.SakugaFX;
const INK = '#1d1330', PAPER = '#ffffff';
const jitter = (amount) => 1 + (Math.random() - 0.5) * amount;

const outlines = {
  burst: () => Array.from({ length: 34 }, (_, i) => [i / 34, i % 2 ? 0.74 * jitter(0.08) : 1.08 * jitter(0.34)]),
  crack: () => Array.from({ length: 22 }, (_, i) => [(i + (Math.random() - 0.5) * 0.7) / 22, i % 2 ? 0.7 * jitter(0.16) : 1.12 * jitter(0.6)]),
  speed: () => Array.from({ length: 40 }, (_, i) => {
    const turn = i / 40, behind = Math.max(0, -Math.cos(turn * Math.PI * 2));
    return [turn, 0.88 + (i % 2 ? 0 : behind ** 2 * 0.75 * jitter(0.7))];
  }),
  cloud: () => Array.from({ length: 72 }, (_, i) => [i / 72, 0.84 + 0.13 * Math.abs(Math.sin(i / 72 * Math.PI * 9))]),
};

function trace(points, w, h) {
  const path = new Path2D();
  points.forEach(([turn, reach], i) => {
    const a = turn * Math.PI * 2;
    path[i ? 'lineTo' : 'moveTo'](Math.cos(a) * reach * w, Math.sin(a) * reach * h);
  });
  path.closePath();
  return path;
}

export function mangaBubble(kind, x, y, { size, text = '', word, wide = 1, life = 0.9, tone = '#ff9fc4', flip = 1, tilt = -0.1 }) {
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = `${size}px ${comicFont}`;
  const inner = text ? measure.measureText(text).width / 2 : size * 1.5;
  const w = (inner + size * 0.95) * wide, h = size * (word ? 1.35 : 1.2);
  const reach = Math.min(w * 1.25, innerWidth / 2);
  x = fx.clamp(x, reach, innerWidth - reach);
  const path = trace(outlines[kind](), w, h), spring = new fx.Spring(0.15, 560, 17);
  let last = 0;
  spring.to = 1;
  fx.add(life, (progress, time) => {
    const { g } = fx, scale = spring.step(time - last) * (1 - Math.max(0, (progress - 0.86) / 0.14));
    last = time;
    if (scale <= 0.01) return;
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(scale * flip, scale);
    g.lineJoin = 'miter';
    g.miterLimit = 6;
    g.save();
    g.translate(size * 0.13 * flip, size * 0.16);
    g.fillStyle = INK;
    g.fill(path);
    g.restore();
    g.fillStyle = PAPER;
    g.fill(path);
    g.save();
    g.clip(path);
    g.fillStyle = tone;
    const gap = Math.max(5, size * 0.17);
    for (let row = 0; row * gap < h * 1.5; row++)
      for (let column = -Math.ceil(w * 1.8 / gap); column * gap < w * 1.8; column++) {
        g.beginPath();
        g.arc((column + (row % 2) / 2) * gap, h * 1.2 - row * gap, Math.max(0, gap * 0.52 * (1 - row * gap / (h * 1.5))), 0, 7);
        g.fill();
      }
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = Math.max(2.5, size * 0.085);
    g.stroke(path);
    if (!text) return;
    g.scale(flip, 1);
    g.transform(1, 0, -0.16, 1, 0, 0);
    g.font = `${size}px ${comicFont}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = size * 0.2;
    g.strokeStyle = PAPER;
    g.strokeText(text, 0, size * 0.04);
    g.fillStyle = INK;
    g.fillText(text, 0, size * 0.04);
  });
  if (word) fx.sfx(word, x, y, { size: size * 2.9, life, rot: tilt });
}
