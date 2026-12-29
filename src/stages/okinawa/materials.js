import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { addSurface, on, plain, leafMaterial } from '../../art/surfaces.js';
import { windy } from './wind.js';
import { rand, pick } from '../../art/random.js';

function repeating(width, height, draw) {
  const texture = paint(width, height, draw);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function paintTiles(c, w, h) {
  const tall = h / 6;
  for (let i = 0; i < 6; i++) {
    const y = i * tall, face = c.createLinearGradient(0, y, 0, y + tall);
    const [low, high] = pick([['#a8391c', '#e0643a'], ['#b8431f', '#ec7446'], ['#98351c', '#d25a34'], ['#b04a2a', '#e88050']]);
    face.addColorStop(0, high);
    face.addColorStop(1, low);
    c.fillStyle = face;
    c.fillRect(0, y, w, tall);
    c.fillStyle = '#f6ead8';
    c.fillRect(0, y, w, tall * 0.13);
    c.fillStyle = 'rgba(70,20,10,.55)';
    c.fillRect(0, y + tall * 0.13, w, tall * 0.05);
  }
}

function paintSand(c, w, h) {
  c.fillStyle = '#f4dcae';
  c.fillRect(0, 0, w, h);
  c.lineWidth = 5;
  for (let y = 0; y < h; y += 16) {
    c.strokeStyle = `rgba(206,170,116,${rand(0.08, 0.24)})`;
    c.beginPath();
    for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x / w * Math.PI * 6 + Math.sin(y / h * Math.PI * 4) * 2) * 7);
    c.stroke();
  }
  for (let i = 0; i < 16000; i++) {
    c.fillStyle = pick(['rgba(255,255,255,.55)', 'rgba(190,150,100,.3)', 'rgba(255,214,190,.5)']);
    c.fillRect(rand(0, w), rand(0, h), 2, 2);
  }
}

function paintPlain(c, w) {
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, w);
}

function paintBracts(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 40; i++) {
    const angle = rand(0, 7), far = Math.random() ** 0.6 * w * 0.4, size = rand(20, 30);
    c.save();
    c.translate(w / 2 + Math.cos(angle) * far, w / 2 + Math.sin(angle) * far);
    c.rotate(rand(0, 6));
    c.fillStyle = pick(['#ffffff', '#ffe8f4', '#f4c4dc', '#e8a8cc']);
    for (let p = 0; p < 3; p++) {
      c.rotate(Math.PI * 2 / 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(size * 0.75, -size * 0.5, 0, -size);
      c.quadraticCurveTo(-size * 0.75, -size * 0.5, 0, 0);
      c.fill();
    }
    c.fillStyle = '#fff6c8';
    c.fillRect(-2, -2, 4, 4);
    c.restore();
  }
}

function paintHibiscus(c, w) {
  c.clearRect(0, 0, w, w);
  c.translate(w / 2, w / 2);
  for (let p = 0; p < 5; p++) {
    c.rotate(Math.PI * 2 / 5);
    const petal = c.createLinearGradient(0, 0, 0, -w * 0.47);
    petal.addColorStop(0, '#7c0c30');
    petal.addColorStop(0.35, '#ffd4dc');
    petal.addColorStop(1, '#ffffff');
    c.fillStyle = petal;
    c.beginPath();
    c.ellipse(0, -w * 0.26, w * 0.17, w * 0.23, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = '#ffe050';
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(w * 0.16, -w * 0.2);
  c.stroke();
}

function paintBroadLeaf(c, w) {
  c.clearRect(0, 0, w, w);
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) {
    const y = w * (0.98 - i * 0.06), reach = w * 0.47 * Math.sin(Math.PI * (0.08 + i / 17)) ** 0.5;
    c.fillStyle = i % 2 ? '#ffffff' : '#e4eed0';
    c.beginPath();
    c.moveTo(w / 2, y);
    c.lineTo(w / 2 + s * reach, y - w * 0.05);
    c.lineTo(w / 2 + s * reach * 0.98, y - w * 0.115);
    c.lineTo(w / 2, y - w * 0.068);
    c.fill();
  }
  c.fillStyle = '#f6f4b8';
  c.fillRect(w / 2 - 5, 6, 10, w);
}

function paintLimewash(c, w, h) {
  c.fillStyle = '#f2efe8';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rand(0, w), y = rand(0, h), r = rand(20, 120), stain = c.createRadialGradient(x, y, 0, x, y, r);
    stain.addColorStop(0, pick(['rgba(140,120,96,.13)', 'rgba(255,255,255,.28)', 'rgba(104,112,96,.12)']));
    stain.addColorStop(1, 'rgba(200,190,170,0)');
    c.fillStyle = stain;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 70; i++) {
    const x = rand(0, w), y = rand(0, h), long = rand(60, 330), drip = c.createLinearGradient(0, y, 0, y + long);
    drip.addColorStop(0, 'rgba(92,78,62,.26)');
    drip.addColorStop(1, 'rgba(92,78,62,0)');
    c.fillStyle = drip;
    c.fillRect(x, y, rand(2, 12), long);
  }
  for (let i = 0; i < 16; i++) {
    let x = rand(0, w), y = rand(0, h);
    c.fillStyle = 'rgba(178,160,132,.75)';
    c.beginPath();
    for (let k = 0; k < 11; k++) c.lineTo(x + Math.cos(k * 0.57) * rand(9, 38), y + Math.sin(k * 0.57) * rand(7, 26));
    c.fill();
    c.strokeStyle = 'rgba(84,70,56,.5)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 9; k++) c.lineTo(x += rand(-22, 22), y += rand(6, 30));
    c.stroke();
  }
}

function paintPaving(c, w, h) {
  const cells = 14, size = w / cells, image = c.createImageData(w, h);
  const stones = Array.from({ length: cells * cells }, () => ({ x: rand(0.12, 0.88), y: rand(0.12, 0.88), tone: pick([[206, 184, 148], [186, 160, 126], [218, 200, 168], [170, 146, 122], [198, 164, 134], [180, 168, 146]]), lit: rand(0.86, 1.08) }));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const cx = Math.floor(x / size), cy = Math.floor(y / size);
    let first = 9, second = 9, stone;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const s = stones[(cy + j + cells) % cells * cells + (cx + i + cells) % cells];
      const far = Math.hypot(cx + i + s.x - x / size, cy + j + s.y - y / size);
      if (far < first) [second, first, stone] = [first, far, s];
      else if (far < second) second = far;
    }
    const seam = Math.min(1, Math.max(0, (second - first - 0.03) / 0.09)), grain = rand(0.9, 1.06), dome = 0.9 + 0.12 * Math.min(1, (second - first) * 2);
    stone.tone.forEach((v, k) => (image.data[(y * w + x) * 4 + k] = v * stone.lit * grain * dome * seam + [128, 106, 80][k] * (1 - seam)));
    image.data[(y * w + x) * 4 + 3] = 255;
  }
  c.putImageData(image, 0, 0);
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = pick(['rgba(110,88,64,.4)', 'rgba(244,232,206,.4)']);
    c.beginPath();
    c.arc(rand(0, w), rand(0, h), rand(0.8, 3.4), 0, 7);
    c.fill();
  }
}

function paintWood(c, w, h) {
  c.fillStyle = '#ece4d8';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = pick(['rgba(120,80,50,.16)', 'rgba(255,246,230,.3)', 'rgba(90,56,34,.12)']);
    c.fillRect(rand(0, w), rand(-60, h), rand(1, 4), rand(60, h));
  }
}

const sand = repeating(1024, 1024, paintSand);
const limewash = repeating(1024, 1024, paintLimewash);
const paving = repeating(1024, 1024, paintPaving);
addSurface('okinawaPaving', { ...plain({ map: paving, bumpMap: paving, bumpScale: 4, roughness: 0.92 }), metres: 6 });
addSurface('okinawaWetSand', plain({ roughness: 0.12, metalness: 0.25, envMapIntensity: 1.5 }));
addSurface('okinawaTile', plain({ map: repeating(64, 768, paintTiles), roughness: 0.7 }));
addSurface('okinawaSand', { ...plain({ map: sand, bumpMap: sand, bumpScale: 1.5, roughness: 0.95 }), metres: 6 });
addSurface('okinawaCord', { ...plain({ roughness: 1 }), unlit: true });
addSurface('okinawaWood', { ...plain({ map: repeating(256, 512, paintWood), roughness: 0.8 }), metres: 1.2 });
addSurface('okinawaLimewash', { ...plain({ map: limewash, bumpMap: limewash, bumpScale: 2, roughness: 0.85 }), metres: 5 });
addSurface('okinawaBracts', windy({ material: leafMaterial(paintBracts) }, 0.09));
addSurface('okinawaFrond', windy({ material: leafMaterial(paintPlain) }, 0.13));
addSurface('okinawaCloth', windy(plain({ roughness: 1, side: THREE.DoubleSide }), 0.08));
addSurface('okinawaHibiscus', { material: leafMaterial(paintHibiscus) });
addSurface('okinawaBroadLeaf', { material: leafMaterial(paintBroadLeaf) });

export const bright = (surface, color, strength) => ({ surface, color, strength });
export const sandy = bright('okinawaSand', '#ffffff', 0.92);
export const timber = (color = '#a86c40') => on('okinawaWood', color);
export const coral = () => bright('concrete', pick(['#efe4cc', '#dccfb4', '#e8dcc6', '#c9bda4', '#f4ead6']), 1.5);
export const lime = on('okinawaLimewash', '#f0e8d8');
