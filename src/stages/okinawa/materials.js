import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { addSurface, on, plain, leafMaterial } from '../../art/surfaces.js';
import { paintFrond } from '../../art/interiors.js';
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
  c.fillStyle = '#f4f2ee';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = pick(['rgba(255,255,255,.12)', 'rgba(196,186,172,.07)', 'rgba(214,208,200,.1)']);
    c.fillRect(rand(-60, w), rand(0, h), rand(20, 130), rand(3, 12));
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
addSurface('okinawaTile', plain({ map: repeating(64, 768, paintTiles), roughness: 0.7 }));
addSurface('okinawaSand', { ...plain({ map: sand, bumpMap: sand, bumpScale: 1.5, roughness: 0.95 }), metres: 6 });
addSurface('okinawaWood', { ...plain({ map: repeating(256, 512, paintWood), roughness: 0.8 }), metres: 1.2 });
addSurface('okinawaLimewash', { ...plain({ map: repeating(512, 512, paintLimewash), roughness: 0.85 }), metres: 3 });
addSurface('okinawaBracts', windy({ material: leafMaterial(paintBracts) }, 0.09));
addSurface('okinawaFrond', windy({ material: leafMaterial(paintFrond) }, 0.13));
addSurface('okinawaCloth', windy(plain({ roughness: 1, side: THREE.DoubleSide }), 0.08));
addSurface('okinawaHibiscus', { material: leafMaterial(paintHibiscus) });
addSurface('okinawaBroadLeaf', { material: leafMaterial(paintBroadLeaf) });

export const bright = (surface, color, strength) => ({ surface, color, strength });
export const sandy = bright('okinawaSand', '#ffffff', 0.92);
export const timber = (color = '#a86c40') => on('okinawaWood', color);
export const coral = () => bright('concrete', pick(['#efe4cc', '#dccfb4', '#e8dcc6', '#c9bda4', '#f4ead6']), 1.5);
export const lime = on('okinawaLimewash', '#f0e8d8');
