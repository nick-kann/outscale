// The same URLs are used in both modes so a recruit can stay in the browser cache.
export const portraitWidths = [240, 384];
export const scoutWidth = 480;
export const bossWidth = 864;

export function variant(src, width) {
  return src.replace('/art/generated/', '/art/sizes/' + width + '/');
}

// Keep src as the fallback and use the full portrait for large or high-density slots.
export function portraitSet(src) {
  const candidates = portraitWidths.map(w => variant(src, w) + ' ' + w + 'w');
  return [...candidates, src + ' 672w'].join(', ');
}

export function portraitSources(src, sizes) {
  return `sizes="${sizes}" srcset="${portraitSet(src)}"`;
}

// Native lazy loading can fetch almost the whole shop on a phone. Start a
// couple of rows ahead of scrolling and leave space reserved by the card CSS.
export function loadShopFaces(tiles, cards) {
  function load(image) {
    const src = cards[image.dataset.face].portrait;
    image.srcset = portraitSet(src);
    image.src = src;
  }
  const observer = typeof IntersectionObserver === 'undefined' ? null :
    new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        load(target);
      }
    }, { rootMargin: '460px 0px' });
  for (const tile of tiles) {
    const image = tile.querySelector('img');
    if (observer) observer.observe(image);
    else load(image);
  }
}
