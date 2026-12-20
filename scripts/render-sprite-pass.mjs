import zlib from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { drawBitmapSprite, hasBitmapSprite } from '../src/playback/draft-bitmap-sprites.js';

const IDS = process.argv.length > 2 ? process.argv.slice(2) : [
  '470-moon-knight',
  '416-luke-cage',
  'squirrel-girl',
  'absolute-batman',
  '620-spider-man',
  '222-doctor-doom',
];

function crc(buf) {
  return zlib.crc32(buf);
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  typeBuf.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE((crc(Buffer.concat([typeBuf, data])) >>> 0), 8 + data.length);
  return out;
}

export function writePNG(path, width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  writeFileSync(path, png);
}

class SoftCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.buf = new Uint8Array(width * height * 4);
    this.fillStyle = '#000';
    this.imageSmoothingEnabled = false;
    this.stack = [];
    this.m = [1, 0, 0, 1, 0, 0];
  }
  save() { this.stack.push(this.m.slice()); }
  restore() { this.m = this.stack.pop(); }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    this.transform(c, s, -s, c, 0, 0);
  }
  transform(a, b, c, d, e, f) {
    const [a0, b0, c0, d0, e0, f0] = this.m;
    this.m = [
      a0 * a + c0 * b, b0 * a + d0 * b,
      a0 * c + c0 * d, b0 * c + d0 * d,
      a0 * e + c0 * f + e0, b0 * e + d0 * f + f0,
    ];
  }
  setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; }
  getTransform() {
    const [a, b, c, d, e, f] = this.m;
    return { a, b, c, d, e, f };
  }
  fillRect(x, y, w, h) {
    const [a, b, c, d, e, f] = this.m;
    const color = parseColor(this.fillStyle);
    if (b === 0 && c === 0) {
      const x0 = a >= 0 ? a * x + e : a * (x + w) + e;
      const x1 = a >= 0 ? a * (x + w) + e : a * x + e;
      const y0 = d >= 0 ? d * y + f : d * (y + h) + f;
      const y1 = d >= 0 ? d * (y + h) + f : d * y + f;
      const left = Math.floor(x0);
      const right = Math.ceil(x1);
      const top = Math.floor(y0);
      const bottom = Math.ceil(y1);
      for (let py = top; py < bottom; py++) {
        const cy = py + 0.5;
        if (cy < y0 || cy >= y1) continue;
        for (let px = left; px < right; px++) {
          const cx = px + 0.5;
          if (cx < x0 || cx >= x1) continue;
          this.plot(px, py, color);
        }
      }
      return;
    }
    const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
      .map(([px, py]) => [a * px + c * py + e, b * px + d * py + f]);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [px, py] of pts) {
      minX = Math.min(minX, px);
      minY = Math.min(minY, py);
      maxX = Math.max(maxX, px);
      maxY = Math.max(maxY, py);
    }
    for (let py = Math.floor(minY); py < Math.ceil(maxY); py++) {
      for (let px = Math.floor(minX); px < Math.ceil(maxX); px++) {
        if (inside(px + 0.5, py + 0.5, pts)) this.plot(px, py, color);
      }
    }
  }
  plot(x, y, color) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 4;
    this.buf[i] = color[0];
    this.buf[i + 1] = color[1];
    this.buf[i + 2] = color[2];
    this.buf[i + 3] = 255;
  }
}

function parseColor(value) {
  const hex = value.slice(1);
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

function inside(x, y, pts) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function drawSprite(canvas, id, x, y, scale = 1, pose = 'idle', motion = 0) {
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(scale, scale);
  drawBitmapSprite(canvas, id, pose, motion);
  canvas.restore();
}

mkdirSync(new URL('../art/', import.meta.url), { recursive: true });
const ids = IDS.filter(hasBitmapSprite);
const cellW = 120;
const cellH = 150;
const canvas = new SoftCanvas(Math.max(ids.length, 1) * cellW, cellH);
for (let i = 0; i < canvas.buf.length; i += 4) {
  canvas.buf[i] = 18;
  canvas.buf[i + 1] = 22;
  canvas.buf[i + 2] = 32;
  canvas.buf[i + 3] = 255;
}
ids.forEach((id, i) => {
  const footX = i * cellW + 48;
  const footY = cellH - 10;
  canvas.fillStyle = '#3a4a44';
  canvas.fillRect(i * cellW + 8, footY, cellW - 16, 1);
  drawSprite(canvas, id, footX, footY);
});
writePNG(new URL('../art/sprite-wip.png', import.meta.url), canvas.width, canvas.height, Buffer.from(canvas.buf));
console.log(`wrote ${ids.length} sprites`);
