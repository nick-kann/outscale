import { portraitSource, portraitCrop } from './portraits.js?art=6';
import { statIcon } from './stat-icons.js';

export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function cardPortrait(card, loading = 'eager') {
  const initials = escapeHTML(card.name.split(/\W+/).filter(Boolean).slice(0, 2).map(word => word[0]).join(''));
  const image = portraitSource(card);
  return `<span aria-hidden="true">${initials}</span>${image
    ? `<img src="${escapeHTML(image)}"${portraitCrop(card)} alt="" loading="${loading}" referrerpolicy="no-referrer" draggable="false">` : ''}`;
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

export function resultCharacterCard(card, names, { showAbility = false, showTier = true, fightsLeft, ratings = card.stats } = {}) {
  const name = escapeHTML(card.name);
  const publisher = `<p>${escapeHTML(card.publisher)}</p>`;
  const teamCard = fightsLeft !== undefined;
  const identity = teamCard
    ? `<div class="result-card-meta">${publisher}<strong class="result-card-stamina">${fightsLeft ? `${fightsLeft} fight${fightsLeft === 1 ? '' : 's'} left` : 'Exhausted'}</strong></div>
       <h2>${name}</h2>`
    : `<div>${publisher}<h2>${name}</h2></div><strong class="result-card-price">$${card.price}</strong>`;
  return `<article class="result-card-collectible price-tier"${showTier ? ` data-price="${card.price}"` : ''} aria-label="${name}">
      <div class="shop-portrait result-card-art">${cardPortrait(card)}</div>
      <header class="result-card-identity${teamCard ? ' result-card-team-identity' : ''}">${identity}</header>
      ${ratings ? `<dl class="result-card-ratings" aria-label="Character ratings">${names.map((stat, i) =>
        `<div><dt>${statIcon(stat)}${stat}</dt><dd>${ratings[i]}</dd></div>`).join('')}</dl>` : ''}
      ${showAbility ? `<footer class="result-card-ability">
        <h3>${escapeHTML(card.ability)}</h3>
        <p>${escapeHTML(card.text)}</p>
      </footer>` : ''}
    </article>`;
}
