import * as THREE from 'three';
import { rand, pick } from '../../art/random.js';

export function cutOut(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  draw(c, size);
  const { data } = c.getImageData(0, 0, size, size), mean = [0, 0, 0];
  let solid = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) {
    for (let k = 0; k < 3; k++) mean[k] += data[i + k];
    solid++;
  }
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] < 40) for (let k = 0; k < 3; k++) data[i + k] = mean[k] / solid;
  const texture = new THREE.DataTexture(data, size, size);
  Object.assign(texture, { colorSpace: THREE.SRGBColorSpace, flipY: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 16, needsUpdate: true });
  return texture;
}

const quarters = (draw) => (c, w) => {
  for (let i = 0; i < 4; i++) {
    c.save();
    c.beginPath();
    c.rect(i % 2 * w / 2, (i >> 1) * w / 2, w / 2, w / 2);
    c.clip();
    c.translate(i % 2 * w / 2, (i >> 1) * w / 2);
    draw(c, w / 2, i);
    c.restore();
  }
};

function blade(c, w, x, tall, lean, thick, tones) {
  const color = c.createLinearGradient(0, w, 0, w - tall);
  tones.forEach((tone, i) => color.addColorStop(i / (tones.length - 1), tone));
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - thick, w);
  c.quadraticCurveTo(x + lean * 0.12 - thick * 0.7, w - tall * 0.65, x + lean, w - tall);
  c.quadraticCurveTo(x + lean * 0.12 + thick * 0.9, w - tall * 0.6, x + thick, w);
  c.fill();
}

const greens = [['#5c7a34', '#a9cf66', '#e2f0a0'], ['#4c7030', '#8fbc54', '#c4e080'], ['#6a8440', '#b8cc74', '#f0e8a8'], ['#46682c', '#7cae4c', '#b0d470']];

export const paintTurf = quarters((c, w, kind) => {
  for (let i = 0; i < 74; i++) {
    const x = rand(0.05, 0.95) * w, middle = 1 - Math.abs(x / w - 0.5) * 1.3;
    blade(c, w, x, w * rand(0.25, 0.93) * middle * (kind === 1 ? 0.72 : 1), rand(-0.16, 0.16) * w, rand(1.6, 3.6), pick(greens));
  }
  if (kind < 2) return;
  for (let i = 0; i < 7; i++) {
    const x = rand(0.25, 0.75) * w, lean = rand(-0.1, 0.1) * w, tall = rand(0.75, 0.95) * w;
    blade(c, w, x, tall, lean, 1.3, ['#7a8c48', '#c8c478']);
    c.fillStyle = kind === 2 ? '#d8c48c' : '#b4c87c';
    for (let k = 0; k < 11; k++) {
      c.beginPath();
      c.ellipse(x + lean * (1 - k * 0.022) + (k % 2 ? 3 : -3), w - tall + k * 6, 2.4, 5, k % 2 ? 0.5 : -0.5, 0, 7);
      c.fill();
    }
  }
});

export const paintPaddyRice = quarters((c, w) => {
  for (let i = 0; i < 34; i++) blade(c, w, w * rand(0.4, 0.6), w * rand(0.55, 0.95), rand(-0.36, 0.36) * w, rand(2.4, 4.4), pick(greens));
});

function leaf(c, x, y, long, wide, turn, tone) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.fillStyle = tone;
  c.beginPath();
  c.moveTo(0, -long);
  c.bezierCurveTo(wide, -long * 0.35, wide * 0.9, long * 0.5, 0, long);
  c.bezierCurveTo(-wide * 0.9, long * 0.5, -wide, -long * 0.35, 0, -long);
  c.fill();
  c.fillStyle = 'rgba(30,60,20,.16)';
  c.beginPath();
  c.moveTo(0, -long);
  c.bezierCurveTo(wide, -long * 0.35, wide * 0.9, long * 0.5, 0, long);
  c.fill();
  c.restore();
}

const leafKinds = [[17, 9, 7], [11, 6, 10], [24, 6, 7], [14, 9.5, 6]];
const leafTones = ['#ffffff', '#eef4dc', '#d2dfb8', '#b4c69a', '#f6f2c4', '#c6d8a6'];

export const paintFoliage = quarters((c, w, kind) => {
  const [long, wide, each] = leafKinds[kind];
  for (let t = 0; t < 20; t++) {
    const angle = t * 2.4, far = Math.sqrt((t + 0.5) / 20) * w * 0.32, x = w / 2 + Math.cos(angle) * far, y = w / 2 + Math.sin(angle) * far;
    const heading = angle + rand(-0.8, 0.8), reach = w * 0.13;
    c.strokeStyle = '#8a7a58';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - Math.cos(heading) * reach, y - Math.sin(heading) * reach);
    c.lineTo(x + Math.cos(heading) * reach, y + Math.sin(heading) * reach);
    c.stroke();
    for (let i = 0; i < each; i++) {
      const at = (i / (each - 1) - 0.5) * 2 * reach, s = i % 2 ? 1 : -1, out = heading + s * rand(0.6, 1.1);
      leaf(c, x + Math.cos(heading) * at + Math.cos(out) * long * 0.8, y + Math.sin(heading) * at + Math.sin(out) * long * 0.8, long * rand(0.75, 1.1), wide * rand(0.8, 1.1), out + Math.PI / 2, pick(leafTones));
    }
  }
});

export function paintBough(c, w) {
  const needle = (x, y, angle, long) => {
    c.strokeStyle = pick(['#ffffff', '#e4ecd4', '#c4d2b0', '#a8ba94', '#f0efc4']);
    c.lineWidth = rand(1.8, 3);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(angle) * long, y + Math.sin(angle) * long);
    c.stroke();
  };
  c.lineCap = 'round';
  for (let t = 0.02; t < 0.97; t += 0.036) for (const s of [-1, 1]) {
    const y = w * (0.99 - t * 0.95), long = w * 0.46 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) ** 0.8 * rand(0.72, 1.05), turn = -Math.PI / 2 + s * rand(0.75, 1.05);
    c.strokeStyle = '#8c7450';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(w / 2, y);
    c.lineTo(w / 2 + Math.cos(turn) * long, y + Math.sin(turn) * long);
    c.stroke();
    for (let d = 0; d <= long; d += 5) for (const n of [-1, 1]) needle(w / 2 + Math.cos(turn) * d, y + Math.sin(turn) * d, turn + n * rand(0.45, 0.8), rand(13, 24) * (1 - d / long * 0.45));
  }
}

const species = [
  { tones: ['#ffffff', '#f4f4ee'], heart: '#f2b01c', petals: 13, size: 15, thin: 0.2 },
  { tones: ['#ec6ca8', '#f6a0c8', '#d8488c', '#fbd0e2'], heart: '#e8a820', petals: 8, size: 17, thin: 0.42 },
  { tones: ['#5470dc', '#7c90f0', '#8a68d8'], heart: '#40308c', petals: 10, size: 12, thin: 0.3 },
  { tones: ['#ffd21c', '#ffe050', '#f8b010'], heart: '#d88a10', petals: 5, size: 10, thin: 0.6 },
];

export const paintBlooms = quarters((c, w, kind) => {
  const { tones, heart, petals, size, thin } = species[kind];
  for (let i = 0; i < 26; i++) blade(c, w, rand(0.22, 0.78) * w, rand(0.15, 0.5) * w, rand(-0.12, 0.12) * w, rand(1.5, 3), pick(greens));
  for (let i = 0; i < 11; i++) {
    const x = rand(0.12, 0.88) * w, y = rand(0.09, 0.56) * w, r = size * rand(1.3, 2.1), foot = w / 2 + (x - w / 2) * 0.55, tone = pick(tones);
    c.strokeStyle = pick(['#6c9444', '#8cac58']);
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(foot, w);
    c.quadraticCurveTo(foot, (w + y) / 2, x, y);
    c.stroke();
    leaf(c, (foot + x) / 2 + 6, (w + y) / 2, 14, 3.5, rand(0.4, 1), '#86ac54');
    c.save();
    c.translate(x, y);
    c.rotate(rand(-0.5, 0.5));
    c.scale(1, rand(0.45, 0.95));
    for (let p = 0; p < petals; p++) {
      const a = p / petals * Math.PI * 2;
      c.fillStyle = p % 3 ? tone : pick(tones);
      c.beginPath();
      c.ellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.5, r * thin, a, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = heart;
    c.beginPath();
    c.arc(0, 0, r * 0.27, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
});
