const localPortraits = new Set([
  '75-beast', '107-black-widow', '242-enchantress', '253-faora', '266-flash-iii', '325-hercules',
  '480-mystique', '576-scarecrow', '719-wonder-man', '720-wonder-woman',
  'absolute-bane', 'batroc', 'ben-first-steps', 'grasshopper', 'johnny-first-steps', 'king-shark-dceu',
  'ms-marvel-kamala', 'reed-first-steps', 'sue-first-steps', 'superman-dcu',
]);
const baneArt = new URL('../../assets/bosses/60-bane.webp?art=2', import.meta.url).href;
const milesArt = new URL('../../assets/portraits/miles-morales.png', import.meta.url).href;
export const portraitSource = card => card.id === '60-bane' ? baneArt
  : card.id === 'miles-morales' ? milesArt
  : localPortraits.has(card.id)
  ? new URL(`../../assets/portraits/${card.id}.webp`, import.meta.url).href
  : card.image;
const portraitPositions = {
  '75-beast': '50% 12%',
  '480-mystique': '58% 25%',
  'johnny-first-steps': '50% 12%',
  'reed-first-steps': '50% 9%',
  'sue-first-steps': '56% 28%',
  'shang-chi-mcu': '50% 9%',
};
export function portraitCrop(card) {
  const position = portraitPositions[card.id];
  return position ? ` style="object-position:${position}"` : '';
}
// The wide banner crops vertically. Frame each portrait around the face.
export const bossPortraitPosition = {
  '162-carnage': '50% 18%',
  '204-darkseid': '50% 31%',
  '216-deathstroke': '50% 12%',
  '222-doctor-doom': '58% 17%',
  '230-doomsday': '50% 26%',
  '299-green-goblin': '50% 35%',
  '370-joker': '50% 46%',
  '391-kingpin': '50% 54%',
  '414-loki': '50% 27%',
  '423-magneto': '50% 44%',
  '522-poison-ivy': '50% 9%',
  '60-bane': '50% 19%',
  '655-thanos': '48% 9%',
  '680-ultron': '50% 37%',
  '95-black-adam': '50% 12%',
};

const bossColors = {
  '162-carnage': '#ff5d68', '204-darkseid': '#ff6943', '216-deathstroke': '#ff8749',
  '222-doctor-doom': '#9bce89', '230-doomsday': '#b49b9e', '299-green-goblin': '#a7df76',
  '370-joker': '#97ee63', '391-kingpin': '#ffad41', '414-loki': '#9bde52',
  '423-magneto': '#e183ff', '522-poison-ivy': '#82dd8d', '60-bane': '#ff994f',
  '655-thanos': '#b296ff', '680-ultron': '#ff535f', '95-black-adam': '#ffca64',
};

const refreshedBossArt = new Set([
  '216-deathstroke', '222-doctor-doom', '522-poison-ivy', '655-thanos', '95-black-adam',
]);
export const bossPortraitSource = id => id === '60-bane' ? baneArt
  : new URL(`../../assets/bosses/${encodeURIComponent(id)}.webp${refreshedBossArt.has(id) ? '?art=2' : ''}`, import.meta.url).href;

export function showBossAtmosphere(layer, id, color = bossColors[id] ?? '#d6b47c') {
  if (!Object.hasOwn(bossPortraitPosition, id)) {
    delete layer.dataset.boss;
    return;
  }
  if (layer.dataset.boss === id) return;
  layer.dataset.boss = id;
  document.body.style.setProperty('--aura', color);
  layer.style.setProperty('--portrait', `url("${bossPortraitSource(id)}")`);
  layer.style.setProperty('--crop', bossPortraitPosition[id]);
}
