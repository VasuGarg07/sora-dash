import { rand, pick } from '../../art/random.js';

const wrapped = (w, h, draw) => {
  for (const x of [-w, 0, w]) for (const y of [-h, 0, h]) draw(x, y);
};

export function speckle(c, w, h, base, tones, count, small, large) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    c.fillStyle = pick(tones);
    c.beginPath();
    c.ellipse(rand(0, w), rand(0, h), rand(small, large), rand(small, large), rand(0, 3), 0, 7);
    c.fill();
  }
}

function eachSlab(w, h, rows, columns, draw) {
  const rowHeight = h / rows, slab = w / columns;
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++)
      wrapped(w, h, (dx) => draw(column * slab + (row % 2) * slab / 2 + dx, row * rowHeight, slab, rowHeight, row * columns + column));
}

export function stoneTextures(rows, columns, tones, gap = 5, moss = 0) {
  const slabs = Array.from({ length: rows * columns }, () => pick(tones));
  const color = (c, w, h) => {
    c.fillStyle = '#4a4648';
    c.fillRect(0, 0, w, h);
    eachSlab(w, h, rows, columns, (x, y, sw, sh, i) => {
      c.fillStyle = slabs[i];
      c.beginPath();
      c.roundRect(x + gap / 2, y + gap / 2, sw - gap, sh - gap, 9);
      c.fill();
      for (const [inset, tone] of [[2, 'rgba(255,240,214,.3)'], [6, 'rgba(255,240,214,.12)'], [13, 'rgba(30,20,26,.1)']]) {
        c.strokeStyle = tone;
        c.lineWidth = 5;
        c.beginPath();
        c.roundRect(x + gap / 2 + inset, y + gap / 2 + inset, sw - gap - inset * 2, sh - gap - inset * 2, 9);
        c.stroke();
      }
    });
    for (let i = 0; i < 60; i++) {
      const x = rand(0, w), y = rand(0, h), r = rand(30, 110);
      wrapped(w, h, (dx, dy) => {
        const stain = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        stain.addColorStop(0, i % 2 ? 'rgba(255,226,186,.16)' : 'rgba(36,24,34,.2)');
        stain.addColorStop(1, 'rgba(120,90,80,0)');
        c.fillStyle = stain;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }
    for (let i = 0; i < moss; i++) {
      const row = Math.floor(rand(0, rows)), along = Math.random() < 0.65;
      const x = along ? rand(0, w) : (Math.floor(rand(0, columns)) + (row % 2) / 2) * w / columns;
      const y = along ? row * h / rows : (row + Math.random()) * h / rows;
      if (Math.sin(x * 0.021 + row * 2.3) + Math.sin(y * 0.017 + row) < 0.1) continue;
      c.fillStyle = pick(['#5c7428', '#44601f', '#7c9038', '#38501e']);
      wrapped(w, h, (dx, dy) => {
        c.beginPath();
        c.arc(x + dx + rand(-5, 5), y + dy + rand(-5, 5), rand(1.5, 5), 0, 7);
        c.fill();
      });
    }
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = pick(['rgba(255,250,240,.13)', 'rgba(30,26,40,.13)', 'rgba(120,96,80,.12)']);
      c.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 4));
    }
  };
  const bump = (c, w, h) => {
    c.fillStyle = '#000000';
    c.fillRect(0, 0, w, h);
    eachSlab(w, h, rows, columns, (x, y, sw, sh) => {
      for (let edge = 0; edge < 5; edge++) {
        c.fillStyle = `rgb(${[90, 135, 165, 185, 195][edge]},0,0)`;
        c.beginPath();
        c.roundRect(x + gap / 2 + edge, y + gap / 2 + edge, sw - gap - edge * 2, sh - gap - edge * 2, 9);
        c.fill();
      }
    });
    for (let i = 0; i < 30000; i++) {
      c.fillStyle = pick(['rgba(255,0,0,.12)', 'rgba(0,0,0,.16)']);
      c.fillRect(rand(0, w), rand(0, h), rand(1, 5), rand(1, 5));
    }
  };
  return { color, bump };
}

export function paintGrain(c, w, h) {
  c.fillStyle = '#cfc6bd';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = pick(['rgba(60,36,24,.13)', 'rgba(255,244,226,.12)', 'rgba(30,16,12,.16)']);
    c.fillRect(rand(0, w), rand(-h / 2, h), rand(1, 3), rand(h / 4, h));
  }
  for (let x = 0; x < w; x += w / 8) {
    c.fillStyle = 'rgba(24,12,8,.6)';
    c.fillRect(x, 0, 2.5, h);
  }
}

export function paintTwigs(c, w, h) {
  c.fillStyle = '#4a3426';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    c.strokeStyle = pick(['#a88058', '#8a6242', '#6e4a32', '#c49a6a', '#5a3c2a']);
    c.lineWidth = rand(0.8, 2.6);
    const x = rand(0, w), y = rand(-60, h);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + rand(-12, 12), y + rand(50, 160));
    c.stroke();
  }
}

export function paintCulm(c, w, h) {
  const across = c.createLinearGradient(0, 0, w, 0);
  ['#c2d08a', '#f2f4c0', '#a9bc70', '#d8e09c', '#c2d08a'].forEach((tone, i) => across.addColorStop(i / 4, tone));
  c.fillStyle = across;
  c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += h / 14) {
    c.fillStyle = 'rgba(255,255,236,.85)';
    c.fillRect(0, y - 6, w, 5);
    c.fillStyle = 'rgba(38,52,20,.85)';
    c.fillRect(0, y - 1, w, 3);
  }
}

export function mapleLeaf(c, x, y, size, turn, tone) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.fillStyle = tone;
  c.beginPath();
  const lobes = [0.62, 0.86, 1, 0.86, 0.62];
  c.moveTo(0, size * 0.34);
  lobes.forEach((reach, i) => {
    const a = -Math.PI / 2 + (i - 2) * 0.82, side = 0.3;
    c.lineTo(Math.cos(a - 0.41) * size * 0.3, Math.sin(a - 0.41) * size * 0.3);
    c.lineTo(Math.cos(a - side * 0.6) * size * reach * 0.68, Math.sin(a - side * 0.6) * size * reach * 0.68);
    c.lineTo(Math.cos(a) * size * reach, Math.sin(a) * size * reach);
    c.lineTo(Math.cos(a + side * 0.6) * size * reach * 0.68, Math.sin(a + side * 0.6) * size * reach * 0.68);
  });
  c.lineTo(Math.cos(0.48) * size * 0.3, Math.sin(0.48) * size * 0.3);
  c.closePath();
  c.fill();
  c.fillRect(-size * 0.025, size * 0.2, size * 0.05, size * 0.5);
  c.restore();
}

function ginkgoLeaf(c, x, y, size, turn, tone) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.fillStyle = tone;
  c.beginPath();
  c.moveTo(0, size * 0.5);
  c.quadraticCurveTo(-size * 0.5, 0, -size * 0.8, -size * 0.2);
  c.quadraticCurveTo(-size * 0.5, -size * 0.75, -size * 0.06, -size * 0.62);
  c.lineTo(0, -size * 0.35);
  c.lineTo(size * 0.06, -size * 0.62);
  c.quadraticCurveTo(size * 0.5, -size * 0.75, size * 0.8, -size * 0.2);
  c.quadraticCurveTo(size * 0.5, 0, 0, size * 0.5);
  c.fill();
  c.restore();
}

const spray = (leaf, count, small, large, reach) => (c, w) => {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2), far = Math.random() ** 0.6 * w * reach;
    leaf(c, w / 2 + Math.cos(angle) * far, w / 2 + Math.sin(angle) * far, rand(small, large), rand(0, 6.3), pick(['#ffffff', '#fff0dc', '#ffdcc0', '#e8c0a8']));
  }
};

export const paintMaple = spray(mapleLeaf, 34, 26, 40, 0.36);
export const paintGinkgo = spray(ginkgoLeaf, 40, 20, 30, 0.38);
export const paintLitter = spray(mapleLeaf, 13, 15, 25, 0.42);

export function paintBambooSpray(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 34; i++) {
    c.save();
    c.translate(w / 2 + rand(-w * 0.3, w * 0.3), w * rand(0.14, 0.62));
    c.rotate(rand(-1.1, 1.1));
    c.fillStyle = pick(['#ffffff', '#eef8d8', '#d8ecb8', '#b8d490']);
    c.beginPath();
    c.ellipse(0, 40, rand(5, 8), rand(38, 56), 0, 0, 7);
    c.fill();
    c.restore();
  }
}

export function paintShoji(c, w, h) {
  const cell = w / 4;
  for (let i = 0; i < 4; i++) {
    const x = i * cell;
    const paper = c.createLinearGradient(0, 0, 0, h);
    paper.addColorStop(0, '#ffc060');
    paper.addColorStop(0.55, ['#ffd68c', '#ffcc78', '#ffdd9c', '#ffc468'][i]);
    paper.addColorStop(1, '#e08a38');
    c.fillStyle = paper;
    c.fillRect(x, 0, cell, h);
    if (i % 2) {
      c.fillStyle = 'rgba(120,56,20,.35)';
      c.beginPath();
      c.ellipse(x + cell * 0.5, h * 0.5, 24, 28, 0, 0, 7);
      c.ellipse(x + cell * 0.5, h * 0.86, 46, 90, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = '#3a2016';
    for (let k = 0; k <= 4; k++) c.fillRect(x + k * cell / 4 - 3, 0, 6, h);
    for (let k = 0; k <= 6; k++) c.fillRect(x, k * h / 6 - 3, cell, 6);
  }
}

export function paintStalls(c, w, h) {
  const cell = w / 4;
  for (let i = 0; i < 4; i++) {
    c.save();
    c.beginPath();
    c.rect(i * cell, 0, cell, h);
    c.clip();
    c.translate(i * cell, 0);
    const back = c.createLinearGradient(0, 0, 0, h);
    ['#ffdc90', '#f0a850', '#a85a28'].forEach((tone, k) => back.addColorStop(k / 2, tone));
    c.fillStyle = back;
    c.fillRect(0, 0, cell, h);
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = h * (0.28 + shelf * 0.22);
      for (let x = 10; x < cell - 24;) {
        const wide = rand(14, 30), tall = rand(26, 54), tone = pick(['#c02c20', '#2c6a40', '#28508c', '#fff0d0', '#e08a28', '#8a2c58', '#4a2c1c', '#f0a8b0', '#88a83c']);
        c.fillStyle = tone;
        c.beginPath();
        if ((shelf + i) % 2) c.roundRect(x, y - tall, wide, tall, 5);
        else c.ellipse(x + wide / 2, y - tall * 0.3, wide / 2, tall * 0.32, 0, 0, 7);
        c.fill();
        c.fillStyle = 'rgba(255,246,214,.55)';
        c.fillRect(x + 3, y - tall * 0.42, wide - 6, tall * 0.13);
        x += wide + rand(2, 8);
      }
      c.fillStyle = '#4a2818';
      c.fillRect(0, y, cell, 8);
    }
    for (const x of [0.25, 0.75]) {
      const shine = c.createRadialGradient(x * cell, 8, 0, x * cell, 8, 90);
      shine.addColorStop(0, 'rgba(255,250,214,.95)');
      shine.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = shine;
      c.fillRect(0, 0, cell, 100);
    }
    c.fillStyle = '#2c1812';
    for (const x of [0, cell - 7, cell / 2 - 3]) c.fillRect(x, 0, 7, h);
    c.restore();
  }
}

export function paintPaperLamp(c, w, h) {
  const body = c.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, '#e8a860');
  body.addColorStop(0.5, '#fff0c8');
  body.addColorStop(1, '#e09a50');
  c.fillStyle = body;
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(130,72,30,.35)';
  for (let y = 0; y < h; y += h / 12) c.fillRect(0, y, w, 2.5);
  c.fillStyle = '#b8241a';
  c.fillRect(0, h * 0.2, w, h * 0.06);
  c.fillRect(0, h * 0.76, w, h * 0.06);
  for (let i = 0; i < 4; i++) mapleLeaf(c, (i + 0.5) * w / 4, h * 0.52, h * 0.19, 0, '#c42a1c');
}

export function paintRedLamp(c, w, h) {
  const body = c.createLinearGradient(0, 0, 0, h);
  ['#7a0c08', '#f0381c', '#ff7a30', '#e02c18', '#700a08'].forEach((tone, i) => body.addColorStop(i / 4, tone));
  c.fillStyle = body;
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(70,6,4,.45)';
  for (let y = 0; y < h; y += h / 12) c.fillRect(0, y, w, 3);
  c.fillStyle = '#fff0c4';
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
    c.beginPath();
    c.arc((i + 0.5) * w / 4 + Math.cos(k * 2.09 - 1.57) * 14, h * 0.5 + Math.sin(k * 2.09 - 1.57) * 16, 11, 0, 7);
    c.fill();
  }
}

export function paintLacquer(c, w, h) {
  c.fillStyle = '#f0e8e4';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) {
    c.fillStyle = pick(['rgba(255,255,255,.12)', 'rgba(110,30,20,.1)', 'rgba(60,10,10,.07)']);
    c.fillRect(rand(0, w), rand(-h / 2, h), rand(1, 7), rand(20, h));
  }
}

export function paintBarrel(c, w, h) {
  c.fillStyle = '#ead9ae';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) {
    c.fillStyle = pick(['rgba(150,110,50,.22)', 'rgba(255,250,220,.3)']);
    c.fillRect(rand(0, w), rand(-40, h), 2, rand(30, 120));
  }
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * w / 4;
    c.fillStyle = i % 2 ? '#1c3a78' : '#c4241c';
    c.beginPath();
    c.arc(x, h * 0.5, h * 0.25, 0, 7);
    c.fill();
    mapleLeaf(c, x, h * 0.52, h * 0.19, 0, '#fff2d4');
  }
  c.fillStyle = '#8a6430';
  for (const y of [0.1, 0.17, 0.83, 0.9]) c.fillRect(0, h * y, w, h * 0.035);
}

export function paintThicket(c, w, h) {
  const deep = c.createLinearGradient(0, 0, 0, h);
  deep.addColorStop(0, '#86a83e');
  deep.addColorStop(0.5, '#3c6428');
  deep.addColorStop(1, '#16301a');
  c.fillStyle = deep;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const near = i / 260, x = rand(0, w), wide = 2 + near * 7;
    c.fillStyle = `hsl(${rand(74, 96)} ${rand(38, 56)}% ${16 + near * 30}%)`;
    c.fillRect(x, 0, wide, h);
    c.fillStyle = 'rgba(16,30,12,.6)';
    for (let y = rand(0, 50); y < h; y += rand(44, 62)) c.fillRect(x, y, wide, 2.5);
  }
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = `hsla(${rand(70, 100)} 55% ${rand(24, 58)}% / .85)`;
    c.beginPath();
    c.ellipse(rand(0, w), rand(0, h * 0.5) * Math.random() ** 0.4, 3, rand(8, 17), rand(-1, 1), 0, 7);
    c.fill();
  }
}
