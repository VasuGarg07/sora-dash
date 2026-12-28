import { paint } from '../../art/canvas.js';
import { pane, box, soft, cyl, group, decal } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import { faceFor } from '../../art/lettering.js';
import { CHUNK, ROAD_HALF, WALK_EDGE } from '../../config.js';

const PX = 80;

function wear(c, w, h, amount) {
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < amount; i++) {
    c.fillStyle = `rgba(0,0,0,${rand(0.1, 0.55)})`;
    const r = rand(0.8, 2.6);
    c.fillRect(rand(0, w), rand(0, h), r, r * rand(0.5, 3));
  }
  c.globalCompositeOperation = 'source-over';
}

const paintMarkings = (crossing) => paint(ROAD_HALF * 2 * PX, CHUNK * PX, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#e9e4da';
  for (const x of [0.22, ROAD_HALF * 2 - 0.34]) c.fillRect(x * PX, 0, 0.12 * PX, h);
  for (let z = 0; z < CHUNK; z += 6)
    if (!crossing || z < 6 || z > 14) for (const x of [-1.2, 1.2]) c.fillRect(w / 2 + x * PX - 5, z * PX + 120, 10, 230);
  if (crossing) {
    for (let x = 0.5; x < 7.3; x += 0.9) c.fillRect(x * PX, 9.4 * PX, 0.48 * PX, 3.6 * PX);
    c.fillRect(30, 14 * PX, w - 60, 0.3 * PX);
  } else {
    c.save();
    c.translate(w / 2 - 2.4 * PX, 11 * PX);
    c.font = `${1.25 * PX}px ${faceFor('止まれ')}`;
    c.textAlign = 'center';
    c.scale(1, 2);
    [...'止まれ'].forEach((char, i) => c.fillText(char, 0, i * 1.35 * PX));
    c.restore();
  }
  wear(c, w, h, 42000);
  for (const lane of [-1, 0, 1]) for (const wheel of [-0.65, 0.65]) {
    const x = w / 2 + (lane * 2.4 + wheel) * PX;
    const track = c.createLinearGradient(x - 26, 0, x + 26, 0);
    track.addColorStop(0, 'rgba(12,12,18,0)');
    track.addColorStop(0.5, 'rgba(12,12,18,.2)');
    track.addColorStop(1, 'rgba(12,12,18,0)');
    c.fillStyle = track;
    c.fillRect(x - 26, 0, 52, h);
  }
  for (let i = 0; i < 9; i++) {
    const x = rand(80, w - 80), y = rand(80, h - 80), r = rand(20, 75);
    const stain = c.createRadialGradient(x, y, 0, x, y, r);
    stain.addColorStop(0, 'rgba(10,10,16,.4)');
    stain.addColorStop(1, 'rgba(10,10,16,0)');
    c.fillStyle = stain;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
});

let markings;

function guardRail(g, side) {
  const rail = group(g, side * (ROAD_HALF + 0.42), 0.16, 0);
  for (let z = -11; z <= -1; z += 2.5) cyl(rail, 0.045, 0.045, 0.75, on('metal', '#c9ccd2'), 0, 0.37, z, 12);
  for (const y of [0.42, 0.7]) soft(rail, 0.06, 0.07, 10.3, on('metal', '#d8dade'), 0, y, -6, 0.03);
}

export function ground(g, crossing, land = [-1, 1]) {
  markings ??= [paintMarkings(false), paintMarkings(true)];
  pane(g, ROAD_HALF * 2, CHUNK, on('asphalt'), 0, 0, 0).rotation.x = -Math.PI / 2;
  decal(g, markings[crossing ? 1 : 0], ROAD_HALF * 2, CHUNK, 0, 0.004, 0).rotation.x = -Math.PI / 2;
  cyl(g, 0.36, 0.36, 0.02, on('metal', '#4a4a50'), 1.35, 0.004, -3, 30);
  cyl(g, 0.3, 0.3, 0.02, on('metal', '#6a6a70'), 1.35, 0.008, -3, 30);
  const width = WALK_EDGE - ROAD_HALF;
  for (const side of [-1, 1]) {
    pane(g, width, CHUNK, on('pavers', '#f4f0f4'), side * (ROAD_HALF + width / 2), 0.16, 0).rotation.x = -Math.PI / 2;
    for (let z = -11.25; z < 12; z += 1.5) soft(g, 0.24, 0.19, 1.47, on('concrete', '#d8d4cc'), side * (ROAD_HALF + 0.1), 0.085, z, 0.03);
    box(g, 0.36, 0.02, CHUNK, on('plastic', '#d9a520'), side * 5.75, 0.168, 0);
    for (let z = -11.9; z < 12; z += 0.3) box(g, 0.3, 0.018, 0.1, on('plastic', '#e8b52c'), side * 5.75, 0.184, z);
    if (land.includes(side)) box(g, 20, 0.1, CHUNK, on('concrete', '#9a9490'), side * 17, 0.1, 0);
    for (const z of [-7, 5]) box(g, 0.3, 0.02, 0.7, on('metal', '#55555c'), side * (ROAD_HALF - 0.2), 0.008, z);
    if (!crossing) guardRail(g, side);
  }
}
