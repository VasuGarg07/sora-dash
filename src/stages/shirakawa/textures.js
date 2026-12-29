import { rand, pick } from '../../art/random.js';

function scatter(c, w, count, draw) {
  for (let i = 0; i < count; i++) {
    const x = rand(0, w), y = rand(0, w), mark = draw();
    for (const dx of [0, -w]) for (const dy of [0, -w]) mark(x + dx, y + dy);
  }
}

function stroke(c, colors, length, lean, thick) {
  const color = pick(colors), tall = rand(...length), dx = rand(-lean, lean), line = rand(...thick);
  return (x, y) => {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.beginPath();
    c.moveTo(x, y + tall);
    c.lineTo(x + dx, y);
    c.stroke();
  };
}

export function paintMeadow(c, w) {
  c.fillStyle = '#5b9130';
  c.fillRect(0, 0, w, w);
  scatter(c, w, 9000, () => stroke(c, ['#477a22', '#6ea338', '#86ba45', '#3b6a1f', '#9cc653'], [8, 26], 9, [1.5, 3.5]));
}

export function paintThatch(c, w) {
  c.fillStyle = '#94794e';
  c.fillRect(0, 0, w, w);
  scatter(c, w, 9000, () => stroke(c, ['#b59a68', '#7c6340', '#cbb27e', '#654e32', '#a68a5a'], [24, 90], 5, [1, 2.6]));
  for (let y = 0; y < w; y += w / 2) {
    const shade = c.createLinearGradient(0, y, 0, y + 34);
    shade.addColorStop(0, 'rgba(50,32,16,.22)');
    shade.addColorStop(1, 'rgba(50,32,16,0)');
    c.fillStyle = shade;
    c.fillRect(0, y, w, 34);
  }
}

export function paintShoji(c, w) {
  const paper = c.createRadialGradient(w / 2, w * 0.45, 10, w / 2, w / 2, w * 0.8);
  paper.addColorStop(0, '#fff0cc');
  paper.addColorStop(1, '#f0b872');
  c.fillStyle = paper;
  c.fillRect(0, 0, w, w);
  c.fillStyle = '#4a2e1a';
  for (let i = 0; i <= 4; i++) c.fillRect(i * (w - 8) / 4, 0, 8, w);
  for (let i = 0; i <= 5; i++) c.fillRect(0, i * (w - 7) / 5, w, 7);
  c.fillRect(0, w * 0.84, w, w * 0.16);
}

export function paintCabin(c, w, h) {
  const air = c.createLinearGradient(0, 0, 0, h);
  air.addColorStop(0, '#fff2cc');
  air.addColorStop(1, '#d99a58');
  c.fillStyle = air;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#2f6b58';
  for (const x of [0.08, 0.56]) c.fillRect(x * w, h * 0.6, w * 0.34, h * 0.4);
  c.fillStyle = '#f6f0e0';
  for (const x of [0.12, 0.6]) c.fillRect(x * w, h * 0.6, w * 0.26, h * 0.12);
}

export function paintCedar(c, w) {
  c.clearRect(0, 0, w, w);
  c.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    const angle = rand(0, Math.PI * 2), far = Math.sqrt(Math.random()) * w * 0.3;
    c.save();
    c.translate(w / 2 + Math.cos(angle) * far, w / 2 + Math.sin(angle) * far);
    c.rotate(rand(-0.9, 0.9));
    c.strokeStyle = pick(['#ffffff', '#dfe8d4', '#bccbae']);
    for (let n = 0; n < 9; n++) {
      c.lineWidth = 3.6;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, n * 6 - 26);
        c.quadraticCurveTo(s * (12 - n * 0.6), n * 6 - 24, s * (24 - n * 1.6), n * 6 - 4);
        c.stroke();
      }
    }
    c.restore();
  }
}

export function paintRice(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 22; i++) {
    const x = w / 2 + rand(-0.1, 0.1) * w, lean = rand(-0.44, 0.44) * w, tall = rand(0.6, 0.98) * w;
    c.fillStyle = pick(['#ffffff', '#e4efc0', '#c4dc94']);
    c.beginPath();
    c.moveTo(x - 6, w);
    c.quadraticCurveTo(x + lean * 0.15, w - tall * 0.8, x + lean, w - tall * (1 - Math.abs(lean / w) * 0.5));
    c.quadraticCurveTo(x + lean * 0.3 + 9, w - tall * 0.6, x + 7, w);
    c.fill();
  }
}

export function paintSunflower(c, w) {
  c.clearRect(0, 0, w, w);
  c.translate(w / 2, w / 2);
  for (const [count, long, tone] of [[17, 0.48, '#f29a05'], [17, 0.44, '#ffc414'], [13, 0.37, '#ffdc3c']])
    for (let i = 0; i < count; i++) {
      c.save();
      c.rotate((i + (long > 0.45 ? 0.5 : 0)) / count * Math.PI * 2);
      c.fillStyle = tone;
      c.beginPath();
      c.moveTo(-w * 0.035, 0);
      c.quadraticCurveTo(-w * 0.075, -w * long * 0.65, 0, -w * long);
      c.quadraticCurveTo(w * 0.075, -w * long * 0.65, w * 0.035, 0);
      c.fill();
      c.restore();
    }
  const heart = c.createRadialGradient(0, 0, 4, 0, 0, w * 0.2);
  [[0, '#6b4a1a'], [0.4, '#3c2210'], [0.75, '#6e3d12'], [1, '#2c180a']].forEach(([at, color]) => heart.addColorStop(at, color));
  c.fillStyle = heart;
  c.beginPath();
  c.arc(0, 0, w * 0.2, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,190,70,.5)';
  for (let i = 0; i < 130; i++) {
    const r = Math.sqrt(i / 130) * w * 0.185, a = i * 2.39996;
    c.fillRect(Math.cos(a) * r, Math.sin(a) * r, 2.4, 2.4);
  }
}

export function paintWildflowers(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 9; i++) {
    const x = rand(0.14, 0.86) * w, y = rand(0.12, 0.55) * w, size = rand(13, 21), petals = pick([5, 8]);
    c.strokeStyle = pick(['#5c9434', '#7cb044']);
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(w / 2 + (x - w / 2) * 0.5, w);
    c.quadraticCurveTo(x, w * 0.75, x, y);
    c.stroke();
    c.fillStyle = pick(['#ffffff', '#ff7fb0', '#ffd23c', '#8f7cf0', '#ff6a4c', '#6cb4ff']);
    for (let p = 0; p < petals; p++) {
      const a = p / petals * Math.PI * 2;
      c.beginPath();
      c.ellipse(x + Math.cos(a) * size * 0.7, y + Math.sin(a) * size * 0.7, size * 0.6, size * 0.38, a, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffb41e';
    c.beginPath();
    c.arc(x, y, size * 0.36, 0, Math.PI * 2);
    c.fill();
  }
}

export function paintFern(c, w) {
  c.clearRect(0, 0, w, w);
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const lean = (i - 3) / 3 * 0.46 * w, tall = w * (0.92 - Math.abs(i - 3) * 0.13);
    for (let t = 0.12; t < 1; t += 0.055) {
      const x = w / 2 + lean * t ** 1.6, y = w - tall * (t - 0.22 * Math.abs(lean / w) * t * t), reach = w * 0.1 * Math.sin(Math.PI * (0.15 + t * 0.8));
      c.strokeStyle = pick(['#ffffff', '#dcead0', '#bcd4a4']);
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(x - reach, y - reach * 0.4);
      c.lineTo(x, y);
      c.lineTo(x + reach, y - reach * 0.4);
      c.stroke();
    }
  }
}

export function paintSpark(c, w) {
  const spot = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  [[0, '#ffffff'], [0.14, '#eaffa0'], [0.3, 'rgba(170,255,80,.35)'], [1, 'rgba(120,255,60,0)']].forEach(([at, color]) => spot.addColorStop(at, color));
  c.fillStyle = spot;
  c.fillRect(0, 0, w, w);
}

export function paintPuff(c, w) {
  for (let i = 0; i < 14; i++) {
    const x = rand(0.32, 0.68) * w, y = rand(0.32, 0.68) * w, r = rand(0.14, 0.3) * w, puff = c.createRadialGradient(x, y, 0, x, y, r);
    puff.addColorStop(0, 'rgba(255,255,255,.3)');
    puff.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = puff;
    c.fillRect(0, 0, w, w);
  }
}
