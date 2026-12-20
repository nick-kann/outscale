import { portraitSource } from './portraits.js?art=3';
import { statIcon } from './stat-icons.js';

export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function cardPortrait(card, loading = 'eager') {
  const initials = escapeHTML(card.name.split(/\W+/).filter(Boolean).slice(0, 2).map(word => word[0]).join(''));
  const image = portraitSource(card);
  return `<span aria-hidden="true">${initials}</span>${image
    ? `<img src="${escapeHTML(image)}" alt="" loading="${loading}" referrerpolicy="no-referrer" draggable="false">` : ''}`;
}

export function showPortraitFallbacks(container) {
  container.querySelectorAll('img').forEach(img => {
    const initials = img.previousElementSibling;
    const showPortrait = () => { initials.hidden = true; };
    const showInitials = () => {
      img.hidden = true;
      initials.hidden = false;
    };
    if (img.complete) {
      if (img.naturalWidth) showPortrait();
      else showInitials();
      return;
    }
    img.addEventListener('load', showPortrait, { once: true });
    img.addEventListener('error', showInitials, { once: true });
  });
}

export function resultCharacterCard(card, names, { showAbility = false } = {}) {
  return `<article class="result-card-collectible price-tier" data-price="${card.price}" aria-labelledby="result-card-name">
      <div class="shop-portrait result-card-art">${cardPortrait(card)}</div>
      <header class="result-card-identity">
        <div><p>${escapeHTML(card.publisher)}</p><h2 id="result-card-name">${escapeHTML(card.name)}</h2></div>
        <strong class="result-card-price">$${card.price}</strong>
      </header>
      <dl class="result-card-ratings" aria-label="Character ratings">${names.map((stat, i) =>
        `<div><dt>${statIcon(stat)}${stat}</dt><dd>${card.stats[i]}</dd></div>`).join('')}</dl>
      ${showAbility ? `<footer class="result-card-ability">
        <h3 id="fighter-ability">${escapeHTML(card.ability)}</h3>
        <p>${escapeHTML(card.text)}</p>
      </footer>` : ''}
    </article>`;
}
