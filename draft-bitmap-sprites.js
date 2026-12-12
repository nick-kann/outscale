import { draftBitmaps } from './draft-sprite-bitmaps.js';

const sprites = new Map(Object.entries(draftBitmaps).map(([id, [anchorX, anchorY, palette, packed]]) => {
  const colors = palette.split(',');
  const runs = packed ? packed.split(';').map(run => run.split(',').map(Number)) : [];
  let width = 0;
  let height = 0;
  for (const [y, x, , length] of runs) {
    width = Math.max(width, x + length);
    height = Math.max(height, y + 1);
  }
  return [id, { anchorX, anchorY, width, height, colors, runs }];
}));

export const hasBitmapSprite = id => sprites.has(id);

function pixelsOf(sprite) {
  if (sprite.pixels) return sprite.pixels;
  const pixels = new Uint16Array(sprite.width * sprite.height);
  for (const [y, x, color, length] of sprite.runs) {
    const row = y * sprite.width + x;
    for (let i = 0; i < length; i++) pixels[row + i] = color + 1;
  }
  sprite.pixels = pixels;
  return pixels;
}

function paintRuns(ctx, sprite) {
  for (const [y, x, color, length] of sprite.runs) {
    ctx.fillStyle = sprite.colors[color];
    ctx.fillRect(x - sprite.anchorX, y - sprite.anchorY, length, 1);
  }
}

// Sample through the current transform so a teammate's scale stays on whole pixels.
function paintNearest(ctx, sprite, matrix) {
  const { a, b, c, d, e, f } = matrix;
  const det = a * d - c * b;
  if (Math.abs(det) < 1e-8) return;
  const pixels = pixelsOf(sprite);
  const corners = [
    [-sprite.anchorX, -sprite.anchorY],
    [sprite.width - sprite.anchorX, -sprite.anchorY],
    [-sprite.anchorX, sprite.height - sprite.anchorY],
    [sprite.width - sprite.anchorX, sprite.height - sprite.anchorY],
  ].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of corners) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = Math.floor(minY); y < Math.ceil(maxY); y++) {
    let run = 0;
    let runX = 0;
    let runColor = 0;
    const flush = () => {
      if (!run) return;
      ctx.fillStyle = sprite.colors[runColor - 1];
      ctx.fillRect(runX, y, run, 1);
      run = 0;
    };
    for (let x = Math.floor(minX); x < Math.ceil(maxX); x++) {
      const ux = (d * (x + 0.5 - e) - c * (y + 0.5 - f)) / det;
      const uy = (-b * (x + 0.5 - e) + a * (y + 0.5 - f)) / det;
      const column = Math.floor(ux + sprite.anchorX);
      const row = Math.floor(uy + sprite.anchorY);
      const color = column >= 0 && row >= 0 && column < sprite.width && row < sprite.height
        ? pixels[row * sprite.width + column] : 0;
      if (color && color === runColor) run++;
      else {
        flush();
        if (color) {
          run = 1;
          runX = x;
          runColor = color;
        }
      }
    }
    flush();
  }
  ctx.restore();
}

export function drawBitmapSprite(ctx, id, pose, motion) {
  const sprite = sprites.get(id);
  if (!sprite) return false;
  const step = pose === 'run' ? Math.round(Math.sin(motion / 90)) : 0;
  const lunge = pose === 'attack' ? 2 : 0;
  if (step || lunge) ctx.translate(lunge, step);
  const matrix = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  if (matrix) paintNearest(ctx, sprite, matrix);
  else paintRuns(ctx, sprite);
  return true;
}
