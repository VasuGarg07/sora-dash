import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { addSurface, leafMaterial, lightbox, on, plain } from '../../art/surfaces.js';
import { pick, rand, chance } from '../../art/random.js';

function tiled(width, height, draw) {
  const texture = paint(width, height, draw);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function wrapped(c, w, h, draw) {
  for (const x of [-w, 0, w]) for (const y of [-h, 0, h]) {
    c.save();
    c.translate(x, y);
    draw();
    c.restore();
  }
}

const snowMap = tiled(512, 512, (c, w, h) => {
  c.fillStyle = '#e9f0fa';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = rand(0, w), y = rand(0, h), r = rand(20, 80), tone = pick(['190,208,236', '255,255,255', '205,220,242']);
    wrapped(c, w, h, () => {
      const blob = c.createRadialGradient(x, y, 0, x, y, r);
      blob.addColorStop(0, `rgba(${tone},.4)`);
      blob.addColorStop(1, `rgba(${tone},0)`);
      c.fillStyle = blob;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = pick(['rgba(255,255,255,.6)', 'rgba(150,176,214,.3)']);
    c.fillRect(rand(0, w), rand(0, h), 2, 2);
  }
});

const snowGrain = tiled(512, 512, (c, w, h) => {
  c.fillStyle = '#808080';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const size = rand(1, 4);
    c.fillStyle = pick(['rgba(255,255,255,.16)', 'rgba(0,0,0,.14)']);
    c.beginPath();
    c.arc(rand(0, w), rand(0, h), size, 0, Math.PI * 2);
    c.fill();
  }
});

const stoneMap = tiled(1024, 1024, (c, w, h) => {
  c.fillStyle = '#6d6a68';
  c.fillRect(0, 0, w, h);
  const course = h / 10;
  for (let row = 0; row < 10; row++)
    for (let i = 0; i < 6; i++) {
      const size = w / 6, x = i * size + (row % 2) * size / 2 + 4, y = row * course + 4, level = rand(150, 216);
      wrapped(c, w, h, () => {
        c.fillStyle = `rgb(${level},${level * 0.965},${level * 0.9})`;
        c.beginPath();
        c.roundRect(x, y, size - 8, course - 8, 10);
        c.fill();
      });
    }
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = pick(['rgba(255,250,240,.16)', 'rgba(40,40,56,.16)']);
    c.fillRect(rand(0, w), rand(0, h), rand(2, 9), rand(2, 6));
  }
});

const plankMap = tiled(512, 512, (c, w, h) => {
  const board = h / 8;
  for (let row = 0; row < 8; row++) {
    const level = rand(176, 236);
    c.fillStyle = `rgb(${level},${level * 0.95},${level * 0.88})`;
    c.fillRect(0, row * board, w, board);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(60,30,14,${rand(0.05, 0.2)})`;
      c.fillRect(0, row * board + rand(4, board - 4), w, rand(1, 3));
    }
    c.fillStyle = 'rgba(24,12,8,.85)';
    c.fillRect(0, row * board, w, 5);
  }
});

const birchMap = tiled(256, 512, (c, w, h) => {
  c.fillStyle = '#efece6';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    c.fillStyle = pick(['rgba(40,36,40,.9)', 'rgba(90,80,84,.5)', 'rgba(190,176,168,.6)']);
    c.beginPath();
    c.ellipse(rand(0, w), rand(10, h - 10), rand(8, 44), rand(1.5, 6), rand(-0.1, 0.1), 0, Math.PI * 2);
    c.fill();
  }
});

function paintBough(c, w) {
  c.clearRect(0, 0, w, w);
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    c.save();
    c.translate(w / 2, w / 2);
    c.rotate(i * 0.7 + rand(-0.2, 0.2));
    const reach = w * rand(0.36, 0.48);
    for (let along = 0; along < reach; along += 5)
      for (const s of [-1, 1]) {
        c.strokeStyle = pick(['#ffffff', '#c8d6c8', '#a4b8ac']);
        c.lineWidth = 4.5;
        c.beginPath();
        c.moveTo(along, 0);
        c.lineTo(along + 16, s * 26 * (1 - along / reach * 0.7));
        c.stroke();
      }
    c.restore();
  }
}

function paintTwigs(c, w) {
  c.clearRect(0, 0, w, w);
  c.lineCap = 'round';
  const grow = (x, y, angle, length, width) => {
    if (length < 9) return;
    const nx = x + Math.cos(angle) * length, ny = y + Math.sin(angle) * length;
    c.strokeStyle = pick(['#ffffff', '#e2ebf8', '#cfdcf0']);
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(nx, ny);
    c.stroke();
    for (const s of [-1, 0, 1]) if (s || chance(0.7)) grow(nx, ny, angle + s * rand(0.4, 0.8), length * rand(0.62, 0.8), width * 0.8);
  };
  for (let i = 0; i < 5; i++) grow(w / 2, w / 2, i * 1.26 + rand(-0.2, 0.2), w * 0.15, 8);
}

function paintClump(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = pick(['#ffffff', '#f2f6fd', '#e2ebf9']);
    c.beginPath();
    c.arc(w / 2 + rand(-1, 1) * w * 0.27, w / 2 + rand(-1, 1) * w * 0.2, rand(14, 36), 0, Math.PI * 2);
    c.fill();
  }
}

const glassShelves = paint(1024, 512, (c, w, h) => {
  for (let cell = 0; cell < 2; cell++) {
    const left = cell * w / 2;
    const wall = c.createLinearGradient(0, 0, 0, h);
    wall.addColorStop(0, '#e8a050');
    wall.addColorStop(1, '#4a2414');
    c.fillStyle = wall;
    c.fillRect(left, 0, w / 2, h);
    for (let row = 0; row < 4; row++) {
      const shelf = h * (0.26 + row * 0.235);
      c.fillStyle = '#3a1c10';
      c.fillRect(left, shelf, w / 2, 9);
      for (let x = left + 34; x < left + w / 2 - 20; x += rand(44, 62)) {
        const color = pick(['#30c8f0', '#ff5a4a', '#ffc23a', '#5ae0a0', '#b06aff', '#ff7ab8', '#4a7aff']), r = rand(15, 23);
        const shine = c.createRadialGradient(x - r * 0.3, shelf - r * 1.3, 1, x, shelf - r, r * 1.2);
        shine.addColorStop(0, '#ffffff');
        shine.addColorStop(0.35, color);
        shine.addColorStop(1, 'rgba(30,14,20,.9)');
        c.fillStyle = shine;
        c.beginPath();
        c.arc(x, shelf - r, r, 0, Math.PI * 2);
        c.fill();
        c.fillRect(x - r * 0.3, shelf - r * 2.6, r * 0.6, r);
      }
    }
  }
});

const water = (light) => paint(512, 1024, (c, w, h) => {
  const deep = c.createLinearGradient(0, 0, w, 0);
  deep.addColorStop(0, light ? '#02060e' : '#164a6c');
  deep.addColorStop(1, light ? '#0a0806' : '#0a2c48');
  c.fillStyle = deep;
  c.fillRect(0, 0, w, h);
  if (light) for (let i = 0; i < 7; i++) {
    const y = 90 + i * 140 + rand(-20, 20), color = pick(['255,176,84', '255,150,60', '255,206,130']);
    for (let x = 0; x < w; x += 6) {
      c.fillStyle = `rgba(${color},${(0.1 + 0.9 * x / w) * rand(0.1, 0.6)})`;
      c.fillRect(x, y + rand(-9, 9), 5, rand(6, 22));
    }
  }
  else for (let i = 0; i < 900; i++) {
    c.fillStyle = pick(['rgba(150,200,228,.16)', 'rgba(6,18,34,.22)']);
    c.fillRect(rand(0, w), rand(0, h), rand(2, 5), rand(16, 60));
  }
});

addSurface('hokkaidoSnow', { ...plain({ map: snowMap, bumpMap: snowGrain, bumpScale: 1.2, roughness: 0.82 }), metres: 3 });
addSurface('hokkaidoStone', { ...plain({ map: stoneMap, bumpMap: stoneMap, bumpScale: 4, roughness: 0.9 }), metres: 4.4 });
addSurface('hokkaidoPlanks', { ...plain({ map: plankMap, bumpMap: plankMap, bumpScale: 3, roughness: 0.8 }), metres: 1.9 });
addSurface('hokkaidoBirch', { ...plain({ map: birchMap, roughness: 0.9 }), metres: 1.4 });
addSurface('hokkaidoIce', plain({ roughness: 0.08, envMapIntensity: 1.6, emissive: '#2a6a9c', emissiveIntensity: 0.05 }));
addSurface('hokkaidoFir', { material: leafMaterial(paintBough), gain: 1 });
addSurface('hokkaidoTwigs', { material: leafMaterial(paintTwigs), gain: 1 });
addSurface('hokkaidoClump', { material: leafMaterial(paintClump), gain: 1 });
addSurface('hokkaidoGlass', { material: lightbox(glassShelves, 1.05), atlas: [2, 1] }, true);
addSurface('hokkaidoWater', plain({ map: water(false), emissiveMap: water(true), emissive: '#ffffff', emissiveIntensity: 1, roughness: 0.6, envMapIntensity: 0.12 }), true);

const halo = paint(64, 64, (c) => {
  const fade = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, level] of [[0, 1], [0.12, 0.62], [0.35, 0.22], [0.65, 0.06], [1, 0]]) fade.addColorStop(at, `rgba(255,255,255,${level})`);
  c.fillStyle = fade;
  c.fillRect(0, 0, 64, 64);
});
addSurface('hokkaidoHalo', { gain: 1, unlit: true, material: new THREE.MeshBasicMaterial({
  map: halo, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide,
}) });

export const snow = on('hokkaidoSnow', '#b8cdec');
export const packedSnow = on('hokkaidoSnow', '#a9bcd8');
export const ice = on('hokkaidoIce', '#8cb8d4');
export const stone = (color = '#c8beb0') => on('hokkaidoStone', color);
export const planks = (color = '#8a5a38') => on('hokkaidoPlanks', color);
export const timber = (color = '#7a4c30') => ({ surface: 'bark', color, strength: 1.4 });
export const iron = on('metal', '#2c343c');
export const darkIron = on('plastic', '#1f2a30');
