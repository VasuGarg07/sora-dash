import { ridged, paintRange } from '../../art/terrain.js';
import { rand } from '../../art/random.js';

const HORIZON = 552;

function skyline(c, width, color, haze, low, high, lights) {
  for (let x = 0; x < width;) {
    const w = rand(9, 30), h = rand(low, high) * (0.6 + 0.4 * Math.random());
    const face = c.createLinearGradient(0, HORIZON - h, 0, HORIZON + 6);
    face.addColorStop(0, color);
    face.addColorStop(1, haze);
    c.fillStyle = face;
    c.fillRect(x, HORIZON - h, w, h + 160);
    if (Math.random() < 0.3) c.fillRect(x + w * 0.25, HORIZON - h - 6, w * 0.5, 7);
    if (Math.random() < 0.16) c.fillRect(x + w / 2 - 0.6, HORIZON - h - 16, 1.2, 16);
    c.fillStyle = lights;
    for (let wy = HORIZON - h + 4; wy < HORIZON - 4; wy += 4.5)
      for (let wx = x + 2.5; wx < x + w - 3; wx += 4) if (Math.random() < 0.3) {
        c.globalAlpha = rand(0.3, 0.9);
        c.fillRect(wx, wy, 1.6, 2);
      }
    c.globalAlpha = 1;
    x += w + rand(-3, 2);
  }
}

function tower(c, x) {
  const top = HORIZON - 250;
  c.strokeStyle = '#ff6a4d';
  c.lineWidth = 5;
  const half = (y) => 3 + 52 * ((y - top) / 250) ** 2.2;
  for (const side of [-1, 1]) {
    c.beginPath();
    for (let y = top; y <= HORIZON; y += 5) c.lineTo(x + side * half(y), y);
    c.stroke();
  }
  c.lineWidth = 2.5;
  for (let y = top + 40; y < HORIZON; y += 16) {
    c.beginPath();
    c.moveTo(x - half(y), y);
    c.lineTo(x + half(y + 16), y + 16);
    c.moveTo(x + half(y), y);
    c.lineTo(x - half(y + 16), y + 16);
    c.stroke();
  }
  c.fillStyle = '#ffe9d0';
  c.fillRect(x - 16, top + 90, 32, 12);
  c.fillRect(x - 32, top + 168, 64, 15);
  c.fillStyle = '#ff6a4d';
  c.fillRect(x - 2, top - 44, 4, 48);
}

function mountains(c, width, peakX) {
  paintRange(c, width, HORIZON, {
    reach: 200, detail: 0.011, lit: '#c8c2d4', shade: '#7478a0', snow: '#ffffff', snowFrom: 0.62, haze: '#e8e2ea',
    profile: (x) => {
      const away = Math.abs(x - peakX);
      return 188 * Math.exp(-Math.max(0, away - 14) / 118) - 4 + ridged(x * 0.03, 7) * 7;
    },
  });
  paintRange(c, width, HORIZON, {
    reach: 90, detail: 0.02, lit: '#a4a4bc', shade: '#64688c', haze: '#d4d0dc',
    profile: (x) => 12 + ridged(x * 0.0045, 3) * 78,
  });
}

export function paintHorizon(c, width) {
  const x = width / 2 - 22;
  mountains(c, width, x);
  skyline(c, width, '#b8b6c8', '#e6e0e6', 24, 84, '#ffe0b4');
  tower(c, width / 2 + 88);
  skyline(c, width, '#8e8ea8', '#cfcad6', 12, 52, '#ffe6b0');
}
