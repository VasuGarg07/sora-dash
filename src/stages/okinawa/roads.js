import { paint } from '../../art/canvas.js';
import { pane, soft, cyl, ball, decal, lampGlow } from '../../art/shapes.js';
import { glow } from '../../art/surfaces.js';
import { pick, rand } from '../../art/random.js';
import { faceFor } from '../../art/lettering.js';
import { kerbStrings } from './canopy.js';
import { utilityPole } from '../tokyo/buildings.js';
import { bright, coral, timber } from './materials.js';
import { CHUNK, ROAD_HALF, WALK_EDGE } from '../../config.js';

const PX = 80;

function sandDrift(c, w, h) {
  for (const side of [0, 1]) {
    c.fillStyle = '#e6cc98';
    const edge = (y) => 20 + 16 * Math.sin(y / h * Math.PI * 4) + 13 * Math.sin(y / h * Math.PI * 10 + side * 2);
    c.beginPath();
    c.moveTo(side * w, 0);
    for (let y = 0; y <= h; y += 8) c.lineTo(side ? w - edge(y) : edge(y), y);
    c.lineTo(side * w, h);
    c.filter = 'blur(7px)';
    c.fill();
    c.filter = 'none';
    for (let i = 0; i < 16000; i++) {
      const y = rand(0, h), far = Math.random() ** 2.4 * 170 + edge(y) * 0.7;
      c.fillStyle = pick(['#e6cc98', '#efdcb0', '#cfb27e']);
      c.globalAlpha = rand(0.4, 1);
      c.fillRect(side ? w - far : far, y, rand(0.6, 2.2), rand(0.6, 2.2));
    }
    c.globalAlpha = 1;
  }
}

const paintMarkings = (crossing) => paint(ROAD_HALF * 2 * PX, CHUNK * PX, (c, w, h) => {
  c.fillStyle = '#ded6c6';
  for (const x of [0.5, ROAD_HALF * 2 - 0.62]) c.fillRect(x * PX, 0, 0.12 * PX, h);
  for (let z = 0; z < CHUNK; z += 6)
    if (!crossing || z < 6 || z > 14) for (const x of [-1.2, 1.2]) {
      c.fillStyle = '#ffc93c';
      c.fillRect(w / 2 + x * PX - 5, z * PX + 120, 10, 230);
    }
  c.fillStyle = '#ded6c6';
  if (crossing) {
    for (let x = 0.75; x < 7.1; x += 0.9) c.fillRect(x * PX, 9.4 * PX, 0.48 * PX, 3.6 * PX);
    c.fillRect(56, 14 * PX, w - 112, 0.3 * PX);
  } else {
    c.save();
    c.translate(w / 2 - 2.4 * PX, 12 * PX);
    c.font = `${1.2 * PX}px ${faceFor('徐行')}`;
    c.textAlign = 'center';
    c.scale(1, 2);
    [...'徐行'].forEach((char, i) => c.fillText(char, 0, i * 1.35 * PX));
    c.restore();
  }
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 42000; i++) {
    c.fillStyle = `rgba(0,0,0,${rand(0.1, 0.5)})`;
    c.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 6));
  }
  c.globalCompositeOperation = 'source-over';
  sandDrift(c, w, h);
});

let markings;

function glassLamp(p, side, z, post) {
  const x = side * 4.42, wood = timber('#d8a468');
  if (post) {
    cyl(p, 0.07, 0.1, 4.1, wood, x, 2.1, z, 10);
    cyl(p, 0.2, 0.24, 0.3, coral(), x, 0.28, z, 10);
  }
  soft(p, 1, 0.09, 0.09, wood, x - side * 0.4, 3.95, z, 0.02);
  const lx = x - side * 0.75, color = pick(['#ff9c20', '#10bcc4', '#ff6430']);
  cyl(p, 0.012, 0.012, 0.35, '#3c2c20', lx, 3.78, z, 6);
  ball(p, 0.24, glow(color, 1.1), lx, 3.45, z);
  for (const turn of [0, 1.05, 2.1]) {
    const net = cyl(p, 0.207, 0.207, 0.022, '#5c4028', lx, 3.45, z, 18);
    net.rotation.set(Math.PI / 2, 0, turn);
  }
  lampGlow(p, 1.7, 1.7, lx, 3.45, z + 0.22, 0.5);
  lampGlow(p, 5.4, 6.4, x - side * 1.1, 0.024, z, 0.32, true);
}

export const road = (crossing, overhead) => (g) => {
  markings ??= [paintMarkings(false), paintMarkings(true)];
  pane(g, ROAD_HALF * 2 + 0.7, CHUNK, bright('okinawaPaving', '#f8dcc4', 1.3), 0, 0, 0).rotation.x = -Math.PI / 2;
  decal(g, markings[crossing ? 1 : 0], ROAD_HALF * 2, CHUNK, 0, 0.004, 0).rotation.x = -Math.PI / 2;
  const width = WALK_EDGE - ROAD_HALF;
  for (const side of [-1, 1]) {
    pane(g, width, CHUNK, bright('okinawaPaving', '#fce4c8', 1.3), side * (ROAD_HALF + width / 2), 0.15, 0).rotation.x = -Math.PI / 2;
    for (let z = -11.4; z < 12; z += 1.2) soft(g, 0.28, 0.2, 1.17, coral(), side * (ROAD_HALF + 0.12), 0.08, z, 0.05);
  }
  utilityPole(g, -1);
  glassLamp(g, -1, 8);
  glassLamp(g, 1, -4, true);
  kerbStrings(g);
  overhead(g);
};
