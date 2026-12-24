// Draw at the scene's native resolution once. All edges land on the pixel grid.
export function harborCoast(backdrop) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  const ink = '#0c1029', gold = '#ffbf65', light = '#fff1ae';
  function rect(color, x, y, w, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  let seed = 313;
  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  }

  if (backdrop) ctx.drawImage(backdrop, 0, 0);
  else drawHarbor(rect, random, ink, gold, light);

  // Pier planks follow the actor baseline at y=134.
  for (const x of [5, 54, 110]) {
    rect(ink, x, 138, 16, 42);
    rect('#5c3648', x + 9, 146, 5, 34);
    for (let i = 0; i < 3; i++) rect('#bc7456', x - 1, 151 + i * 3, 18, 2);
  }
  rect(ink, 0, 125, 135, 21);
  for (let i = 0; i < 9; i++) {
    const x = i * 15;
    rect(i % 2 ? '#99504e' : '#b56350', x, 126, 14, 8);
    rect('#f59c64', x, 133, 14);
    rect('#5c3648', x + 1, 135, 13, 7);
    rect(ink, x + 9, 128, 2, 1);
    rect('#da8056', x + 1, 130, 4 + random(8));
    rect('#99504e', x + 2, 137, 5 + random(6));
  }
  return canvas;
}

function drawHarbor(rect, random, ink, gold, light) {
  const bands = ['#111338','#171946','#211f56','#302962','#463371','#66417d','#92507e','#c96479','#f38a74'];
  bands.forEach((color, i) => rect(color, 0, i * 11, 320, 11));
  for (let i = 0; i < 78; i++) rect(i % 3 ? '#938bbe' : light, random(320), random(65), 1);
  for (const [x,y] of [[17,19],[102,25],[139,12],[198,42],[279,17],[300,57]]) {
    rect('#a6abef', x - 1, y, 3);
    rect('#a6abef', x, y - 2, 1, 5);
    rect(light, x, y, 1);
  }

  // Round moon with a warm lower rim and a handful of flat maria.
  for (let y = -23; y <= 23; y++) {
    const r = Math.round(Math.sqrt(23 ** 2 - y ** 2));
    rect(gold, 59 - r, 34 + y, 2 * r + 1);
    if (y < 20) rect(light, 60 - r, 34 + y, Math.max(0, r * 2 - 1));
  }
  for (const [x,y,w,h] of [[45,24,5,2],[48,21,7,4],[54,23,3,3],[42,30,3,2],[68,38,6,3],[65,40,5,3],[59,46,3,2]]) {
    rect('#ffda86', x, y, w, h);
  }

  // Broken, stepped banks of clouds leave the center clear for projectiles.
  function cloud(x, y, top, bottom) {
    for (const [dx,dy,width] of [[0,0,83],[10,-2,57],[17,-4,42],[24,-6,30],[28,-9,16],[33,-11,8],[48,-8,5],[62,-3,10]]) {
      rect(top, x + dx, y + dy, width, 2);
      rect(bottom, x + dx, y + dy + 2, width, 2 - dy);
    }
    rect(bottom, x - 10, y + 3, 17);
    rect(top, x + 80, y - 3, 9);
  }
  cloud(238, 31, '#65518d', '#352c63');
  cloud(-26, 45, '#ab6188', '#49346f');
  cloud(103, 64, '#ab6188', '#49346f');
  cloud(271, 71, '#df7785', '#66417d');
  cloud(34, 82, '#f99780', '#92507e');
  for (let i = 0; i < 26; i++) rect('#ffaf83', random(320), 87 + random(12), random(21) + 2);

  // Distant headland, tiled rooftops and a working light.
  for (let x = 0; x < 320; x++) {
    const hill = Math.round(4 * Math.sin(x / 14) + 2 * Math.sin(x / 4) + 3 * Math.cos(x / 28));
    rect('#573969', x, 96 - hill, 1, 15);
  }
  for (let x = 0; x < 83; x += 6) {
    const h = 7 + random(10);
    rect('#292451', x, 102 - h, 6, h);
    for (let j = 0; j < 4; j++) rect('#292451', x + j, 98 - h + j, 7 - 2 * j);
    rect(gold, x + 3, 104 - h, 1, 2);
  }
  for (let x = 0; x < 76; x += 2) {
    const y = 77 + Math.floor(Math.max(0, x - 26) * .59) + random(3);
    rect(ink, x, y, 2, 111 - y);
    if (x % 8 === 2) rect('#382b56', x, y + 2, 2, 5 + random(8));
  }
  for (let i = 0; i < 26; i++) {
    const d = Math.floor(i / 10);
    rect(ink, 21 - d, 53 + i, 10 + 2 * d);
    rect(i % 12 < 6 ? '#de735f' : '#ffdda1', 27, 53 + i, 3 + d);
  }
  rect(ink, 18, 52, 16, 2);
  rect(ink, 20, 44, 12, 9);
  rect(gold, 22, 46, 8, 5);
  rect(light, 24, 46, 4, 4);
  for (let j = 0; j < 5; j++) rect(ink, 19 + j, 44 - j, 14 - j * 2);
  rect(ink, 25, 37, 2, 5);
  rect(gold, 25, 36, 2, 2);

  // Short, unblended wave highlights and a broken path of moonlight.
  rect('#183866', 0, 102, 320, 78);
  rect('#12264d', 0, 118, 320, 62);
  rect('#101b3b', 0, 148, 320, 32);
  for (let i = 0; i < 340; i++) {
    const x = random(320), y = 103 + random(76);
    const w = random(14) + 2;
    rect(['#255187','#163662','#266995',ink][i % 4], x, y, w);
    if (i % 6 === 0) rect('#68bcc4', x + w - 2, y - 1, 4);
  }
  for (let i = 0; i < 47; i++) rect(i % 3 ? gold : '#df7785', 38 + random(35), 103 + random(23), 3 + random(10));
}
