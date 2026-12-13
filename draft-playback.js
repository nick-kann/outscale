import { missionOutcome } from './team.js';
import { hasCustomDraftSprite, spriteDesign, spriteEquipment } from './draft-sprite-designs.js';
import { drawBitmapSprite, hasBitmapSprite } from './draft-bitmap-sprites.js';

const PACE = 2;
const beat = ms => Math.round(ms * PACE);
const ACTION_MS = beat(1350);
const OUTCOME_HOLD_MS = 1500;
const FRAME_MS = ACTION_MS + OUTCOME_HOLD_MS;
const OUTCOMES = { clear: '#a8f478', partial: '#ffd481', failed: '#ff8293' };

// Base colors sit beneath each character's individual silhouette and costume art.
const styles = {
  '70': ['#313954', '#ddd065', 'cowl'], '63': ['#7149a3', '#ffda72', 'cowl'],
  '298': ['#367b47', '#91c05e', 'bow'], '201': ['#9f273d', '#f56b65', 'cowl'],
  '313': ['#564280', '#a48cdc', 'bow'], '165': ['#33304a', '#d7a1dd', 'cowl'],
  '370': ['#7744a0', '#7cce61', 'hair'], '514': ['#453953', '#f2d185', 'hat'],
  '214': ['#a73643', '#f4e7b3', 'visor'], '216': ['#273748', '#ed8836', 'visor'],
  '60': ['#343440', '#c6e974', 'heavy'], '572': ['#a67650', '#d1b47a', 'heavy'],
  '620': ['#be3444', '#5596ff', 'visor'], '717': ['#dbac38', '#424b82', 'claws'],
  '687': ['#323045', '#eff2eb', 'heavy'], '149': ['#375eb0', '#de4e60', 'shield'],
  '106': ['#302637', '#a692de', 'cowl'], '194': ['#78798f', '#ff6170', 'visor'],
  '346': ['#ab353c', '#ffcb68', 'visor'], '638': ['#4d4b72', '#f2f0ea', 'hair'],
  '423': ['#ab2c48', '#a15bd1', 'cape'], '38': ['#dd852e', '#64ac66', 'staff'],
  '522': ['#427b49', '#d95e53', 'hair'], '367': ['#9b6a45', '#ecd290', 'cape'],
  '126': ['#2d659a', '#69e3fd', 'visor'], '632': ['#a94db0', '#f57341', 'hair'],
  '644': ['#3c61b7', '#ee4d58', 'cape'], '720': ['#b62f48', '#ffce6c', 'shield'],
  '332': ['#5e9c47', '#b67edd', 'heavy'], '659': ['#52566f', '#ed585e', 'hammer'],
  '204': ['#4e506e', '#ee6459', 'heavy'], '655': ['#6b4e9f', '#f5cb6c', 'heavy'],
  '226': ['#40569f', '#e05a52', 'cape'], '730': ['#453557', '#e6e5f2', 'hat'],
  '598': ['#78849b', '#edf5fa', 'board'], '542': ['#533c94', '#b674ec', 'cape'],
  '265': ['#c63449', '#ffda65', 'visor'], '306': ['#2f894f', '#9bf56b', 'visor'],
  '253': ['#4b5069', '#bad8ed', 'cape'], '566': ['#8b643d', '#edbb7e', 'ears'],
  '444': ['#328874', '#ee6e59', 'hair'], '490': ['#2c427b', '#ee5265', 'ears'],
  '230': ['#807788', '#ded5d1', 'claws'], '95': ['#333347', '#ffcb58', 'cape'],
  '222': ['#506e43', '#d4d8d9', 'cape'], '162': ['#a42b47', '#eb6271', 'claws'],
  '107': ['#272b39', '#cf593d', 'hair'], '213': ['#a32841', '#202534', 'visor'],
  '112': ['#252836', '#bd536a', 'cape'], '470': ['#c7cbd9', '#f9f6eb', 'cape'],
  '416': ['#e6af3b', '#a26942', 'heavy'], '564': ['#b8463e', '#eccc50', 'cape'],
  '546': ['#404451', '#f04b51', 'visor'], '152': ['#4a84b0', '#e2e5ea', 'visor'],
  '457': ['#63778f', '#8ee7ef', 'visor'], '480': ['#3463a0', '#e25b43', 'hair'],
  '653': ['#3d5279', '#e08544', 'shield'], '185': ['#8d9bac', '#d55a54', 'heavy'],
  '196': ['#425aab', '#e9bf59', 'visor'], '274': ['#604c73', '#ce71a3', 'staff'],
  '567': ['#49794b', '#f3ead8', 'hair'], '589': ['#735394', '#79ad63', 'heavy'],
  '658': ['#c67d43', '#e2a166', 'heavy'], '344': ['#477c9d', '#a9e9ef', 'hair'],
  '345': ['#4c8752', '#f4ca58', 'visor'], '708': ['#3c3345', '#efc753', 'wings'],
  '76': ['#4d9749', '#abe08b', 'ears'], '520': ['#bf4445', '#f7e2ad', 'visor'],
  '551': ['#a6404a', '#d1ba67', 'cape'], '634': ['#484270', '#f8d855', 'cape'],
  '619': ['#e5e6eb', '#c75980', 'cowl'], '299': ['#479451', '#8652a1', 'ears'],
  '405': ['#4c8540', '#955cad', 'heavy'], '374': ['#a3644b', '#e6a27c', 'heavy'],
  '432': ['#46874e', '#405c9b', 'cape'], '157': ['#395a89', '#df544f', 'visor'],
  '643': ['#3a6aa9', '#ef544c', 'cape'], '156': ['#b13b47', '#f7e2a5', 'cape'],
  '601': ['#8d7739', '#f6cf59', 'visor'], '645': ['#59713f', '#afb85b', 'heavy'],
  'squirrel-girl': ['#986146', '#ecb782', 'tail'], doorman: ['#443c65', '#ab9bc8', 'cape'],
  robotman: ['#947059', '#e4aa68', 'heavy'], 'absolute-batman': ['#293030', '#456273', 'cowl'],
  'absolute-wonder-woman': ['#9b393e', '#e9ba73', 'shield'],
  'shang-chi-mcu': ['#a83743', '#dfac78', 'visor'],
  'mister-terrific-dcu': ['#383644', '#e2e5ee', 'visor'],
};

export const hasDraftSprite = id => hasBitmapSprite(id) || hasCustomDraftSprite(id);

function pixel(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

// Rasterize polygons by scanline so diagonals stay crisp at integer resolution.
function shape(ctx, color, points) {
  points = points.map(([x, y]) => [Math.round(x), Math.round(y)]);
  const low = Math.min(...points.map(p => p[1]));
  const high = Math.max(...points.map(p => p[1]));
  ctx.fillStyle = color;
  for (let y = low; y < high; y++) {
    const edges = [];
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) edges.push(x1 + (x2 - x1) * (y + .5 - y1) / (y2 - y1));
    }
    edges.sort((a, b) => a - b);
    for (let i = 0; i < edges.length; i += 2) {
      const left = Math.round(edges[i]);
      ctx.fillRect(left, y, Math.round(edges[i + 1]) - left, 1);
    }
  }
}

const INK = '#292740';
function shade(hex, factor) {
  return '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * factor)).toString(16).padStart(2, '0')).join('');
}

function decorateSprite(ctx, effect, hand, colors, pose, motion) {
  const equipment = spriteEquipment(effect);
  if (!equipment) return;
  ctx.save();
  if (equipment.anchor === 'hand') ctx.translate(hand, -36);
  if (effect === 'metalOrbit' || effect === 'tSpheres') {
    ctx.translate(0, Math.round(Math.sin(motion / 125) * 2));
  }
  for (const [color, points] of equipment.layers) shape(ctx, colors[color] ?? color, points);
  if (pose === 'attack' && ['starbolts', 'photon', 'waspSting', 'widowShock', 'coldGun'].includes(effect)) {
    const distance = Math.floor(motion / 17) % 24;
    pixel(ctx, colors.W, 18 + distance, -2, 5, 2);
    pixel(ctx, colors.L, 12 + distance, 0, 7, 1);
  }
  ctx.restore();
}

function signatureSprite(ctx, id, pose, motion) {
  const stride = pose === 'run' ? Math.round(Math.sin(motion / 55) * 5) : 0;
  const attack = pose === 'attack';
  const p = (color, ...points) => shape(ctx, color, points);
  const r = (color, x, y, w, h) => pixel(ctx, color, x, y, w, h);

  if (id === '470-moon-knight') {
    const cloth = '#b3becf', white = '#eff4ed', edge = '#34394d';
    const billow = Math.round(Math.sin(motion / 105) * 4) + (attack ? 7 : 0);
    p(edge, [-7,-58], [9,-49], [-2,-19], [-9,-4], [-19-billow,-12], [-30-billow,-8], [-25,-27], [-21,-44]);
    p(cloth, [-7,-55], [6,-48], [-4,-21], [-10,-8], [-19-billow,-16], [-27-billow,-12], [-22,-28], [-19,-42]);
    p(white, [-9,-53], [-12,-36], [-20-billow,-18], [-24-billow,-15], [-20,-32], [-16,-46]);
    p('#7788a5', [-7,-40], [-7,-24], [-12,-9], [-18,-17], [-13,-29]);
    p(edge, [-9,-29], [9,-29], [12+stride,-4], [17+stride,-1], [6+stride,1], [1,-15], [-5-stride,0], [-15-stride,0]);
    p(cloth, [-7,-27], [-1,-25], [-7-stride,-3], [-12-stride,-3]);
    p(white, [2,-27], [7,-27], [10+stride,-7], [14+stride,-3], [8+stride,-2], [3,-15]);
    p(edge, [-11,-49], [6,-53], [14,-43], [10,-28], [1,-24], [-9,-30], [-13,-40]);
    p(cloth, [-9,-47], [6,-50], [11,-43], [8,-30], [1,-27], [-7,-31], [-11,-40]);
    p(white, [-8,-46], [3,-49], [9,-42], [6,-36], [-3,-38], [-9,-40]);
    p('#576681', [-2,-45], [2,-47], [0,-44], [2,-41], [6,-42], [4,-39], [0,-39], [-3,-42]);
    r('#f4f7fa', -7,-31,15,2);
    const hand = attack ? 28 : 17;
    p(edge, [6,-46], [13,-44], [15,-37], [hand+4,-39], [hand+5,-32], [hand,-29], [9,-31], [5,-38]);
    p(white, [7,-44], [11,-42], [13,-35], [hand+3,-37], [hand+2,-33], [hand,-31], [10,-33], [7,-39]);
    p(edge, [-14,-53], [-12,-66], [-5,-75], [2,-77], [11,-72], [17,-62], [13,-53], [7,-47], [-5,-48]);
    p(white, [-11,-54], [-10,-65], [-4,-73], [2,-74], [10,-70], [14,-62], [10,-54], [6,-50], [-4,-51]);
    p(cloth, [-9,-55], [-9,-64], [-4,-69], [-4,-60], [0,-52], [-4,-52]);
    p('#5a647e', [4,-69], [10,-66], [12,-60], [8,-54], [3,-55], [0,-61]);
    p('#303747', [5,-67], [10,-64], [10,-60], [7,-56], [3,-59], [2,-63]);
    r('#f1ffff', 7,-64,4,2);
    if (attack) {
      p(white, [hand+7,-44], [hand+13,-46], [hand+11,-42], [hand+12,-39], [hand+16,-38], [hand+11,-37], [hand+7,-39]);
    }
    return true;
  }

  if (id === '416-luke-cage') {
    const denim = '#314561', gold = '#e6af36', skin = '#9a5538', edge = '#302936';
    p(edge, [-15,-27], [13,-27], [16+stride,-6], [21+stride,-1], [6+stride,1], [0,-13], [-5-stride,-1], [-18-stride,0]);
    p(denim, [-13,-25], [0,-24], [-4,-13], [-7-stride,-4], [-15-stride,-3], [-12,-12]);
    p('#506587', [2,-25], [11,-25], [13+stride,-8], [8+stride,-5], [4,-13]);
    r('#dedabd', 7+stride,-3,12,2);
    r('#a7aeb3', -16-stride,-2,9,2);
    p(edge, [-18,-50], [-12,-58], [10,-58], [19,-51], [18,-41], [12,-27], [-13,-26], [-19,-37]);
    p(gold, [-17,-49], [-11,-55], [9,-55], [16,-50], [13,-40], [10,-29], [-11,-29], [-16,-37]);
    p('#ffd869', [-15,-48], [-10,-53], [5,-53], [11,-49], [5,-44], [-9,-44]);
    p('#ad6a2d', [-12,-39], [-5,-36], [11,-39], [9,-31], [-10,-31]);
    r('#682f2d', -7,-53,12,3);
    r('#f3d488', -10,-29,19,2);
    const fist = attack ? 30 : 23;
    p(edge, [10,-51], [18,-49], [20,-42], [fist+4,-44], [fist+9,-40], [fist+7,-34], [fist+1,-31], [13,-33], [7,-39]);
    p(skin, [11,-49], [17,-47], [18,-40], [fist+3,-42], [fist+6,-39], [fist+5,-35], [fist+1,-33], [14,-35], [9,-40]);
    p('#c48356', [12,-48], [17,-45], [17,-40], [fist+4,-41], [fist+5,-38], [15,-37], [11,-40]);
    r('#deb47e', fist+2,-40,3,2);
    p(edge, [-9,-58], [-11,-68], [-6,-75], [3,-77], [11,-73], [14,-67], [17,-64], [14,-62], [13,-55], [4,-52], [-4,-54]);
    p(skin, [-8,-59], [-9,-67], [-5,-73], [3,-75], [9,-71], [12,-65], [15,-64], [12,-62], [11,-56], [4,-54], [-3,-56]);
    p('#c48458', [-6,-67], [-3,-72], [4,-73], [9,-69], [9,-65], [3,-65], [-3,-62]);
    p('#6e3c35', [4,-60], [12,-61], [11,-56], [4,-54], [0,-56]);
    r(edge, 8,-66,4,2);
    r('#dfaa79', 5,-67,5,1);
    return true;
  }

  if (id === 'squirrel-girl') {
    const edge = '#3b2931', fur = '#985337', cream = '#f2c38b', leather = '#81523d';
    const sway = Math.round(Math.sin(motion / 138) * 3);
    p(edge, [-7,-17], [-18,-17], [-30-sway,-25], [-39-sway,-42], [-39-sway,-55], [-31-sway,-68], [-19-sway,-71], [-10,-63], [-9,-53], [-15,-44], [-22,-42], [-18,-30], [-7,-25]);
    p(fur, [-9,-20], [-19,-20], [-28-sway,-27], [-37-sway,-43], [-37-sway,-54], [-29-sway,-66], [-20-sway,-69], [-12,-62], [-11,-54], [-16,-46], [-24,-43], [-20,-30], [-8,-24]);
    p(cream, [-23-sway,-64], [-30-sway,-61], [-34-sway,-51], [-33-sway,-42], [-26-sway,-31], [-24,-39], [-27,-46], [-26,-54], [-17,-58], [-18,-64]);
    p('#bf7751', [-15,-56], [-20,-51], [-25,-47], [-22,-39], [-21,-31], [-16,-24], [-11,-25], [-19,-33], [-20,-43], [-15,-47]);
    p(edge, [-9,-29], [8,-30], [14+stride,-10], [20+stride,-8], [21+stride,-3], [9+stride,-2], [3,-15], [-5-stride,-12], [-10-stride,0], [-21-stride,0], [-20-stride,-4], [-15,-15]);
    p('#715037', [-7,-27], [6,-28], [13+stride,-9], [19+stride,-6], [11+stride,-4], [3,-17], [-7-stride,-12], [-11-stride,-3], [-18-stride,-2], [-14,-14]);
    r(cream, 10+stride,-8,8,2);
    r(cream, -19-stride,-5,8,2);
    p(edge, [-10,-46], [3,-51], [12,-43], [10,-29], [1,-24], [-11,-29], [-14,-37]);
    p(leather, [-9,-44], [3,-48], [10,-42], [8,-30], [1,-27], [-9,-31], [-12,-36]);
    p(cream, [-4,-46], [4,-47], [8,-42], [5,-37], [1,-38], [-3,-34], [-7,-39]);
    r('#d99261', -6,-30,14,3);
    r('#ffce73', 0,-31,4,4);
    const hand = attack ? 22 : 14;
    p(edge, [6,-43], [12,-42], [15,-36], [hand+4,-38], [hand+6,-34], [hand+2,-30], [10,-30], [7,-35]);
    p('#bc805b', [8,-41], [11,-40], [14,-34], [hand+3,-36], [hand+3,-34], [hand,-32], [11,-32]);
    p(edge, [-9,-49], [-12,-56], [-11,-69], [-7,-72], [-4,-65], [3,-66], [8,-72], [10,-67], [9,-61], [14,-57], [16,-53], [11,-48], [5,-45], [-3,-46]);
    p('#af6343', [-9,-51], [-10,-58], [-9,-67], [-6,-63], [3,-64], [8,-69], [8,-62], [7,-55], [2,-49], [-3,-47]);
    p('#e9ae7e', [2,-60], [8,-60], [10,-55], [14,-53], [11,-50], [7,-47], [1,-50], [0,-55]);
    p('#d48150', [-7,-62], [-2,-64], [5,-62], [3,-59], [-2,-57], [-4,-53], [-7,-55]);
    r(edge, 8,-57,3,2);
    r('#fff3cd', 11,-51,2,2);
    return true;
  }
  return false;
}

export function drawDraftSprite(ctx, id, x, y, direction, pose, motion) {
  const key = id.split('-')[0];
  const [suit, accent, form] = styles[id] ?? styles[key] ?? ['#566cb4', '#e2aab8', 'visor'];
  const bane = key === '60', wolverine = key === '717', aquaman = key === '38', thanos = key === '655';
  const hulk = key === '332', venom = key === '687';
  const bulk = form === 'heavy' ? 6 : wolverine ? 2 : 0;
  const skin = thanos ? '#a472bf' : hulk ? '#8ebc5d' : venom ? '#332f50' : '#cd8f65';
  const shadow = shade(suit, .62), light = shade(suit, 1.32);
  const design = spriteDesign(id);
  const stance = design?.stance ?? 0;
  const stride = stance + (pose === 'run' ? Math.round(Math.sin(motion / 54) * 6) : 0);
  const lean = pose === 'attack' ? 4 : 0;
  const longHair = form === 'hair' || aquaman;
  const mask = form === 'cowl' || form === 'visor' || bane || wolverine || venom;
  const caped = form === 'cape' || form === 'hammer' || key === '70' || key === '63';
  const draw = (color, x, y, w, h) => pixel(ctx, color, x, y, w, h);
  const poly = (color, ...points) => shape(ctx, color, points);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(direction, 1);
  if (pose === 'fallen') ctx.rotate(Math.PI / 2);
  if (drawBitmapSprite(ctx, id, pose, motion)) {
    ctx.restore();
    return;
  }
  if (signatureSprite(ctx, id, pose, motion)) {
    ctx.restore();
    return;
  }
  if (design) {
    ctx.scale(design.width, design.height);
    ctx.transform(1, 0, -design.lean / 90, 1, 0, 0);
  }
  if (form === 'tail') {
    poly(INK, [-9,-18], [-24,-19], [-30,-34], [-27,-56], [-17,-64], [-9,-52], [-17,-32], [-8,-26]);
    poly(accent, [-11,-21], [-23,-22], [-27,-34], [-24,-55], [-17,-60], [-12,-51], [-19,-32], [-10,-27]);
  }
  if (form === 'wings') {
    poly(INK, [-6,-30], [-29,-42], [-33,-57], [-19,-59], [0,-43]);
    poly('#b4e2e7', [-8,-33], [-27,-43], [-30,-56], [-20,-56], [-2,-43]);
  }
  if (caped) {
    const wave = Math.round(Math.sin(motion / 100) * 4);
    poly(INK, [-13,-50], [1,-46], [-5,-10], [-27+wave,-13], [-19,-26]);
    poly(accent, [-12,-48], [-2,-45], [-7,-14], [-24+wave,-15], [-17,-28]);
    poly(shade(accent,.65), [-11,-44], [-17,-22], [-21+wave,-15], [-14,-17]);
  }
  if (longHair) {
    poly(INK, [-11,-68], [6,-71], [13,-60], [9,-43], [-14,-43]);
    poly(aquaman ? '#b97932' : accent, [-10,-66], [4,-68], [9,-62], [9,-48], [-12,-45]);
  }
  for (const [leg, offset] of [[-8,-stride], [2,stride]]) {
    const legColor = aquaman ? '#347b64' : hulk ? '#7b4f9c' : shadow;
    poly(INK, [leg,-25], [leg+10,-25], [leg+offset+10,-3], [leg+offset+14,0], [leg+offset,0]);
    poly(legColor, [leg+2,-23], [leg+8,-23], [leg+offset+8,-7], [leg+offset+2,-5]);
    draw(aquaman ? '#78b47d' : accent, leg+offset+2,-9,6,2);
    draw(suit, leg+offset+2,-4,9,2);
  }
  poly(INK, [-13-bulk,-51], [7+bulk,-51], [14+bulk,-43], [10,-22], [-11,-22], [-16-bulk,-43]);
  poly(suit, [-12-bulk,-49], [7+bulk,-49], [11+bulk,-42], [8,-24], [-9,-24], [-13-bulk,-42]);
  poly(light, [-11-bulk,-48], [5+bulk,-48], [7,-40], [-7,-39], [-12,-43]);
  poly(shadow, [-7,-35], [9,-37], [8,-26], [-8,-26]);
  draw(bane ? '#a89f86' : accent,-9,-28,18,4);
  draw(INK,-2,-28,4,4);
  if (aquaman) {
    for (let row=0; row<5; row++) for(let col=0; col<5; col++) {
      draw(row%2 ? '#ffb95d' : '#9f542a',-9+col*4+(row%2),-47+row*4,3,1);
    }
  } else if (thanos) {
    poly('#ddab52', [-19,-48], [20,-48], [17,-40], [6,-40], [5,-35], [-6,-35], [-8,-40], [-16,-40]);
  } else if (bane) {
    draw('#8fea5f',-12,-49,3,16);
    draw('#8fea5f',9,-49,3,11);
    draw('#3b793d',-9,-37,4,3);
    draw('#8fea5f',-5,-37,4,3);
  } else {
    poly(accent, [-5,-46], [5,-46], [3,-41], [0,-39], [-3,-41]);
  }
  const headX = lean;
  poly(INK, [-10+headX,-66], [-6+headX,-72], [8+headX,-72], [13+headX,-64], [11+headX,-51], [4+headX,-48], [-8+headX,-51]);
  poly(mask ? suit : skin, [-8+headX,-65], [-5+headX,-70], [7+headX,-70], [11+headX,-63], [9+headX,-53], [3+headX,-50], [-6+headX,-53]);
  if (thanos) {
    draw('#f5cb6c',-7+headX,-71,15,5);
    draw('#e6b555',-8+headX,-66,3,9);
    draw('#ad72b5',7+headX,-60,4,7);
    for(let i=0;i<3;i++) draw('#633b78',4+headX+i*2,-55,1,4);
  }
  if (aquaman) {
    draw('#f0c375',-8+headX,-70,15,5);
    draw('#965b2e',2+headX,-57,9,7);
    draw('#e0a850',7+headX,-57,3,5);
  }
  if (bane) {
    draw('#d8e3de',-4+headX,-65,10,8);
    draw('#be3947',4+headX,-62,5,3);
    draw('#b8c5bc',2+headX,-54,6,3);
  } else if (wolverine) {
    poly('#233454',[-11+headX,-77],[-3+headX,-70],[1+headX,-62],[-9+headX,-61]);
    poly('#233454',[5+headX,-65],[15+headX,-76],[12+headX,-61],[7+headX,-58]);
    draw('#e9b88a',4+headX,-56,6,4);
  } else {
    if(form === 'cowl' || form === 'ears') {
      poly(INK,[-9,-65],[-11,-77],[-4,-70],[-2,-64]);
      poly(INK,[5,-66],[11,-76],[12,-64]);
    }
    if(form === 'hat') {
      draw(INK,-8,-78,16,9);
      draw(suit,-6,-76,12,7);
      draw(accent,-11,-69,22,2);
    }
    if(key === '346') draw('#e8ad5f',4+headX,-65,7,12);
    if(key === '620') poly('#e9f1ff',[1+headX,-65],[11+headX,-68],[9+headX,-61],[4+headX,-60]);
  }
  draw(mask ? '#f1f6ee' : '#322335',5+headX,-62,5,2);
  const hand = pose === 'attack' ? 22 : 13 + Math.round(stride / 3);
  // Separate the sleeve, elbow, forearm, and glove so the arm reads in profile.
  poly(INK, [4,-46], [12+bulk,-46], [14+bulk,-40], [hand+5,-38],
    [hand+5,-32], [hand+1,-29], [hand-5,-31], [4,-36], [2,-42]);
  poly(light, [5,-44], [11+bulk,-44], [12+bulk,-40], [9,-37], [5,-38], [4,-41]);
  const forearm = bane || hulk || thanos ? skin : shadow;
  poly(forearm, [9,-38], [hand+1,-37], [hand+3,-34], [hand,-31], [hand-4,-32], [8,-35]);
  draw(bane ? '#555960' : accent,hand-1,-36,4,4);
  if (thanos) draw('#ffce68',hand-3,-41,7,8);
  if (wolverine || (form === 'claws' && key !== '230')) {
    for(let i=0;i<3;i++) {
      draw('#878da8',hand+2,-40+i*4,15,2);
      draw('#f5f3ff',hand+4,-41+i*4,14,1);
    }
  }
  if (aquaman || form === 'hammer' || form === 'bow' || form === 'shield') {
    if (aquaman) {
      draw(INK,hand+3,-59,4,45);
      draw('#fbd168',hand+4,-62,2,46);
      draw('#ffecaa',hand-2,-62,14,3);
      for (const d of [-2,4,10]) draw('#ffecaa',hand+d,-73,2,14);
    } else if (form === 'hammer') {
      draw('#cf9b78',hand+2,-52,3,20);
      draw(INK,hand-4,-62,18,12);
      draw('#c0cce0',hand-2,-60,14,8);
    } else if (form === 'bow') {
      poly(accent,[hand+3,-60],[hand+13,-48],[hand+13,-35],[hand+3,-23],[hand+9,-36],[hand+9,-47]);
      draw('#ced8dd',hand+3,-58,1,34);
    } else {
      poly(INK,[hand-6,-48],[hand+9,-48],[hand+15,-40],[hand+15,-31],[hand+8,-24],[hand-4,-24],[hand-10,-32],[hand-10,-40]);
      poly(accent,[hand-5,-46],[hand+8,-46],[hand+12,-39],[hand+12,-32],[hand+7,-27],[hand-4,-27],[hand-7,-33],[hand-7,-40]);
      draw('#f8ebca',hand,-42,5,11);
      draw(suit,hand-3,-39,11,5);
    }
  }
  if (form === 'board') {
    poly('#bdd7e8',[-21,-1],[22,-1],[14,4],[-14,4]);
    draw('#f6faff',-12,0,22,1);
  }
  if (design) {
    const colors = { A: accent, L: light, D: shadow, O: INK, W: '#efedf2' };
    for (const [color, points] of design.layers) shape(ctx, colors[color] ?? color, points);
    decorateSprite(ctx, design.effect, hand, colors, pose, motion);
  }
  ctx.restore();
}

const TERRAIN = {
  rescue: ['#bfd9d6','#9fc9c7','#70a99e','#4d8383','#9ac6a1','#6c9c83','#d3d0a1','#416b6b'],
  device: ['#d9d0ed','#b3acd7','#938ab8','#746595','#9ea4c3','#7782a9','#c5bbdf','#5a5b87'],
  boss: ['#dbe2a8','#b8cf89','#87ad75','#68855e','#a7bd7a','#819b61','#e0cf91','#516c51'],
};

function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const half = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2));
    ctx.fillRect(x-half,y+dy,half*2+1,1);
  }
}

function characterShadow(ctx, scene, x, y, width) {
  const palette = TERRAIN[scene] ?? TERRAIN.device;
  oval(ctx, Math.round(x), y, width, 3, palette[5]);
  oval(ctx, Math.round(x), y, Math.round(width * .62), 2, palette[7]);
}

function terrace(ctx, x, y, rx, ry, palette) {
  const [, , , , grass, shadeGrass, rim, deep] = palette;
  oval(ctx,x,y+5,rx+1,ry+1,deep);
  oval(ctx,x,y+3,rx,ry,rim);
  oval(ctx,x,y-1,rx-3,ry-2,shadeGrass);
  oval(ctx,x,y-2,rx-6,ry-4,grass);
  for(let i=0;i<190;i++) {
    const dx=(i*37+8)%(rx*2)-rx, dy=(i*23+6)%(ry*2)-ry;
    if ((dx/(rx-5))**2+(dy/(ry-3))**2>1) continue;
    pixel(ctx,i%3 ? shadeGrass : rim,x+dx,y+dy,2+i%2,1);
    if (i%11===0) pixel(ctx,deep,x+dx+1,y+dy-2,1,2);
  }
}

function backdrop(ctx, scene, elapsed) {
  const palette = TERRAIN[scene] ?? TERRAIN.device;
  const [sky, haze, distant, near, grass, , , deep] = palette;
  const draw = (color,x,y,w,h) => pixel(ctx,color,x,y,w,h);
  draw(sky,0,0,320,180);
  draw(haze,0,35,320,145);
  for(let i=0;i<360;i++) {
    const x=(i*83)%320, y=22+(i*47)%27;
    if (y>35 || i%3===0) draw(y>35?sky:haze,x,y,2,1);
  }
  // Uneven silhouettes, distant ridges and broken highlights give the field depth.
  for(let i=0;i<13;i++) {
    const x=i*29-21, y=51+(i*17)%22;
    shape(ctx,distant,[[x-34,99],[x-17,y+13],[x-6,y+3],[x+8,y],[x+22,y+8],[x+36,99]]);
    shape(ctx,near,[[x-29,98],[x-10,y+18],[x+6,y+17],[x+12,y+22],[x+31,99]]);
  }
  shape(ctx,grass,[[0,100],[52,91],[118,87],[166,89],[223,80],[270,83],[320,77],[320,180],[0,180]]);
  shape(ctx,haze,[[0,115],[64,107],[132,112],[173,102],[320,92],[320,112],[210,118],[160,135],[0,143]]);
  for(let i=0;i<180;i++){
    const x=(i*59)%320,y=96+(i*37)%84;
    draw(i%5?distant:sky,x,y,2+i%4,1);
  }
  terrace(ctx,239,82,65,23,palette);
  terrace(ctx,70,145,94,31,palette);
  for(let i=0;i<29;i++) {
    const x=(i*47+Math.floor(elapsed/32))%320,y=13+(i*19)%150;
    draw(i%5 ? sky : deep,x,y,i%4+1,1);
  }
}

function drawScene(ctx, team, assigned, mission, outcome, elapsed) {
  const card = assigned[0];
  const scene = mission.scene ?? 'device';
  const resolved = elapsed >= beat(1050);
  const impact = assigned.length > 0 && elapsed >= beat(720) && !resolved;
  const failed = resolved && outcome.grade === 'failed';
  const partial = resolved && outcome.grade === 'partial';
  const clear = resolved && outcome.grade === 'clear';
  const color = OUTCOMES[outcome.grade];
  backdrop(ctx, scene, elapsed);
  const draw = (c,x,y,w,h) => pixel(ctx,c,x,y,w,h);
  const advance = Math.sin(Math.min(1,elapsed/beat(640))*Math.PI/2);
  const recoil = failed ? Math.min(40,(elapsed-beat(1050))/beat(7)) : partial ? 9 : 0;
  const heroX = 91 + 38*advance - recoil;
  const ground = 138;
  if (card) characterShadow(ctx, scene, heroX, ground+1, 19);
  if (scene === 'boss') {
    const bossStep = impact ? Math.min(13,(elapsed-beat(720))/beat(18)) : 0;
    const bossX = clear ? 256 : 229-bossStep;
    characterShadow(ctx, scene, bossX, 83, 22);
    ctx.save();
    ctx.translate(bossX,83);
    ctx.scale(.82,.82);
    drawDraftSprite(ctx, mission.boss, 0, 0, -1, clear ? 'fallen' : impact ? 'attack' : 'idle', elapsed);
    ctx.restore();
  } else if (scene === 'rescue') {
    const escorted = clear ? 37 : partial ? 16 : 0;
    // The team walks an escort vehicle through the field.
    const convoy = 239-escorted;
    oval(ctx,convoy,84,28,7,TERRAIN.rescue[7]);
    shape(ctx,'#2c4f5a',[[convoy-27,81],[convoy-27,63],[convoy-13,63],[convoy-11,56],[convoy+13,56],[convoy+26,70],[convoy+28,81]]);
    shape(ctx,'#779f88',[[convoy-25,78],[convoy-25,65],[convoy-12,65],[convoy-8,59],[convoy+12,59],[convoy+23,70],[convoy+25,78]]);
    draw('#bedcbf',convoy-8,62,15,7);
    draw('#c9bd8d',convoy+16,72,8,3);
    for (const wheel of [-16,16]) {
      oval(ctx,convoy+wheel,81,6,5,'#2a414e');
      draw('#77938a',convoy+wheel-2,80,5,3);
    }
  } else {
    ctx.save();
    ctx.translate(34,-13);
    ctx.scale(.88,.82);
    const core = resolved ? color : '#9ba5ff';
    const gate = [[191,119],[191,57],[213,33],[248,33],[268,56],[268,119]];
    shape(ctx,'#13182c',gate);
    shape(ctx,'#4b5277',[[194,118],[194,59],[216,36],[246,36],[265,58],[265,118]]);
    shape(ctx,'#242b54',[[203,118],[203,62],[220,44],[242,44],[256,62],[256,118]]);
    for(let i=0;i<11;i++){
      const radius=9+(i*5+Math.floor(elapsed/22))%26;
      const x=230+Math.round(Math.cos(i*2.38)*radius);
      const y=80+Math.round(Math.sin(i*2.38)*radius);
      if(!clear || i<3) draw(core,x,y,3,2);
    }
    draw('#5a5376',204,112,55,7);
    draw(core,218,116,24,2);
    ctx.restore();
  }
  const support = team.filter(member => member !== card);
  for (const [index, ally] of support.entries()) {
    const helping = assigned.includes(ally);
    const dense = support.length > 3;
    const x = dense ? 22+(index%4)*27 : 34+index*31;
    const y = dense ? 116+Math.floor(index/4)*22 : 143+index*10;
    const advance = helping ? Math.round(23*Math.min(1,elapsed/beat(600))) : 0;
    characterShadow(ctx, scene, x+advance, y+1, dense ? 9 : 14);
    ctx.save();
    ctx.translate(x+advance,y-Math.round(Math.sin(elapsed/160+index)));
    const scale = dense ? .43 : .62;
    ctx.scale(scale,scale);
    const pose = helping && impact ? 'attack' : helping && elapsed < beat(600) ? 'run' : 'idle';
    drawDraftSprite(ctx,ally.id,0,0,1,pose,elapsed);
    ctx.restore();
  }
  const lunge = impact && card?.id === '717-wolverine' ? Math.round(Math.sin((elapsed-beat(720))/beat(330)*Math.PI)*12) : 0;
  if (card) drawDraftSprite(ctx, card.id, heroX+lunge, ground-lunge, 1, failed ? 'fallen' : impact ? 'attack' : elapsed<beat(640) ? 'run' : 'idle', elapsed);
  if (card && (impact || (failed && elapsed<beat(1290)))) {
    const enemyHit = scene === 'boss' ? 194 : 203;
    const center = failed ? 141 : enemyHit;
    const t = Math.max(0,(elapsed-(failed?beat(1050):beat(720)))/beat(260));
    const ray = 10+Math.min(t,1)*24;
    if (scene === 'rescue') {
      const gust = Math.round(254 - 53*t);
      for (let i=0;i<8;i++) {
        const x=gust+(i*11)%47, y=42+(i*13)%47;
        shape(ctx,i%2 ? '#6ec2cd' : '#c0e9df',[[x-13,y+4],[x+5,y-6],[x+20,y-3],[x+2,y+2]]);
      }
      oval(ctx,heroX+30,101,4,23,failed ? '#d48092' : '#d2f0cc');
    } else if (!failed && card.id === '38-aquaman') {
      for (let i=0;i<5;i++) {
        const x = Math.round(157 + i*17 + t*14), y = Math.round(92 - Math.sin(i*.73+t*3)*15);
        shape(ctx,i%2?'#59b5c8':'#a6ebdf',[[x-14,y+7],[x,y-10],[x+17,y-4],[x+7,y+1],[x+14,y+5]]);
      }
    } else {
      shape(ctx, failed ? '#ff8293' : '#ffe3a0', [[center-30,86],[center+8,62],[center+ray,58],[center+3,75]]);
      if (!failed && card.id === '717-wolverine') for(let i=1;i<=2;i++) {
        const y=i*7;
        shape(ctx,'#d1e9ff',[[center-28,86+y],[center+9,64+y],[center+ray,60+y],[center+3,75+y]]);
      }
    }
    for(let i=0;i<12;i++){
      const angle=i*.87, size=2+i%3;
      draw(i%3 ? '#ffbb73' : '#fff5d3',center+Math.cos(angle)*ray,75+Math.sin(angle)*ray,size,2);
    }
  }
  if (resolved) {
    const px = clear ? heroX : scene === 'boss' ? 212 : 230;
    for(let i=0;i<12;i++){
      const t=Math.min(1,(elapsed-beat(1050))/beat(600));
      const dir=i%2?1:-1;
      draw(color,px+dir*(4+i*3)*t,61+(i*17)%40-24*t,2+i%2,2);
    }
  }
}

function drawOutcome(ctx, canvas, outcome) {
  const x = canvas.width / 2;
  const y = canvas.height / 2;
  const color = OUTCOMES[outcome.grade];
  pixel(ctx, '#15192b', x - 110, y - 19, 220, 38);
  pixel(ctx, color, x - 110, y - 19, 220, 2);
  pixel(ctx, color, x - 110, y + 17, 220, 2);
  ctx.fillStyle = color;
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(outcome.label.toUpperCase(), x, y);
}

export function playDraft(canvas, draft, result, onBeat, onFinish) {
  const ctx = canvas.getContext('2d');
  let frame;
  let start;
  let lastCue = '';
  if (!ctx) {
    onFinish();
    return () => {};
  }
  ctx.imageSmoothingEnabled = false;
  function step(now) {
    start ??= now;
    const elapsed = now - start;
    const index = Math.floor(elapsed / FRAME_MS);
    if (index >= draft.missions.length) {
      onFinish();
      return;
    }
    const inBeat = elapsed % FRAME_MS;
    const outcome = missionOutcome(result.scores[index]);
    const assigned = result.phases[index].contributions.map(({ card }) => card);
    const holding = inBeat >= ACTION_MS;
    drawScene(ctx, result.team, assigned, draft.missions[index], outcome, Math.min(inBeat, ACTION_MS));
    if (holding) drawOutcome(ctx, canvas, outcome);
    const grade = holding ? outcome.grade : 'pending';
    const cue = `${index}:${grade}`;
    if (cue !== lastCue) {
      onBeat(index, grade === 'pending' ? null : outcome);
      lastCue = cue;
    }
    frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
