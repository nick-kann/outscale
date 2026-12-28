// Draw the masthead as one piece so the slab lettering scales with the cards.
(() => {
  const back = '<path d="M17 70 1 26Q0 22 4 21L32 11 47 60Z" fill="#ca845c"/><path d="M8 28 12 30 11 35 7 33Z" fill="#ffe3b6" stroke="none"/>';
  document.querySelector('.site-header .wordmark').innerHTML = `
    <svg viewBox="0 0 422 78" aria-hidden="true" focusable="false">
      <g stroke="#1c1d1b" stroke-width="3" stroke-linejoin="round">
        ${back}<g transform="translate(88 0) scale(-1 1)">${back}</g>
        <rect x="22" y="3" width="44" height="63" rx="5" fill="#ffdfac"/>
        <rect x="28" y="9" width="32" height="51" rx="2" fill="#28463e" stroke="none"/>
        <path fill="#ffda9d" stroke="none" d="M44 13 48 29 59 34 48 39 44 55 40 39 29 34 40 29Z"/>
        <path fill="#cb8057" stroke="none" d="m44 27 4 7-4 7-4-7Z"/>
        <path fill="#e8a171" d="M18 66Q44 59 70 66L68 75Q44 69 20 75Z"/>
      </g>
      <g transform="translate(98 15)" fill="#f5e8cf" fill-rule="evenodd">
        <path d="M0 17Q0 0 18 0T36 17V31Q36 48 18 48T0 31ZM12 15V33Q12 39 18 39T24 33V15Q24 9 18 9T12 15Z"/>
        <path transform="translate(38)" d="M0 1H19V9H16V33Q16 39 22 39T28 33V9H25V1H43V9H39V32Q39 48 22 48T4 32V9H0Z"/>
        <path transform="translate(84)" d="M0 1H38V17H30L29 10H25V39H30V47H8V39H13V10H9L8 17H0Z"/>
        <path transform="translate(126)" d="M33 3V16H24L23 10Q12 7 12 13C12 20 34 17 34 33Q34 48 16 48Q6 48 0 44V31H9L10 38Q22 41 22 35C22 28 0 31 0 14Q0 0 17 0Q26 0 33 3Z"/>
        <path transform="translate(164)" d="M34 3V17H24L23 10Q12 7 12 16V32Q12 41 23 38L24 31H34V45Q28 48 18 48Q0 48 0 31V17Q0 0 18 0Q27 0 34 3Z"/>
        <path transform="translate(200)" d="M0 47V39H4L14 1H30L40 39H44V47H24V39H28L27 34H16L15 39H19V47ZM18 26H25L21.5 10Z"/>
        <path transform="translate(247)" d="M0 1H22V9H16V38H24L25 29H34V47H0V39H4V9H0Z"/>
        <path transform="translate(285)" d="M0 1H35V15H26L25 10H16V19H28V28H16V38H25L26 33H35V47H0V39H4V9H0Z"/>
      </g>
    </svg>`;
})();

// Reuse the card emblem on the sealed pack.
const cards = document.querySelector('.wordmark svg > g').outerHTML;
const foil = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 280">
  <defs>
    <linearGradient id="copper"><stop stop-color="#9b583e"/><stop offset=".33" stop-color="#f6c687"/><stop offset=".7" stop-color="#c77e53"/><stop offset="1" stop-color="#efcf9b"/></linearGradient>
    <pattern id="weave" width="24" height="36" patternUnits="userSpaceOnUse">
      <path d="M12 0 24 18 12 36 0 18Z" stroke="#426554" fill="none"/>
    </pattern>
  </defs>
  <rect width="160" height="280" fill="url(#copper)"/>
  <path fill="#19362e" d="M0 14h160v252H0z"/>
  <rect x="7" y="22" width="146" height="236" stroke="url(#copper)" stroke-width="2" fill="url(#weave)"/>
  <path d="M80 32 154 140 80 248 6 140Z" fill="#17251f" stroke="url(#copper)" stroke-width="3"/>
  <g transform="translate(24 91) scale(1.27)">${cards}</g>
</svg>`;
document.documentElement.style.setProperty('--guild-pack', 'url("data:image/svg+xml,' + encodeURIComponent(foil) + '")');
