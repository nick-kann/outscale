(() => {
  const ship = `<g stroke="#0c4059" stroke-width="2" stroke-linejoin="round">
    <path fill="#d84730" d="M40 11Q30 4 16 10L6 5l4 8-7 7q16-6 37-2Z"/>
    <path d="M40 6v55M10 55l12 12 36-1 16-17-19 5-2 4H25Z" fill="#103e57"/>
    <path fill="#fff6cd" d="M36 21Q27 26 8 50q16-6 28 4-5-15 0-33Zm8-5v37q10-9 25-8Z"/>
    <path fill="#f05a39" stroke="none" d="M46 25v23l8-3Z"/>
    <path stroke="#f2be50" d="M20 60q22 6 43-2"/>
    <path fill="#239ba4" d="M1 62q11 8 19 0 9 8 19 0 10 8 20 0 8 7 19 0-13 23-39 8-17 13-38-8Z"/>
  </g>`;
  document.querySelector('.wordmark').innerHTML = `<svg viewBox="0 0 365 80" aria-hidden="true">
    ${ship}
    <text x="86" y="57" fill="#103e57" font-family="Georgia,serif" font-weight="bold" font-size="49" textLength="276" lengthAdjust="spacingAndGlyphs">OUTSCALE</text>
    <path d="M89 65h108l-12 3Zm272 0H253l11 3Zm-155 1 19-3 19 3-19 4Z" fill="#ce4930"/>
  </svg>`;
  const compass = `<svg aria-hidden="true" class="atlas-rose" viewBox="-75 -75 150 150" fill="#fff7d8" stroke="#0c5063">
    <circle r="51" fill-opacity=".55"/><circle r="47" fill="none" stroke-width="5" stroke-dasharray="1 5.15"/>
    <circle r="42" fill="none"/><circle r="34" fill="none" stroke-dasharray="2 2"/>
    ${Array.from({length:8}, (_,i) => `<g transform="rotate(${45*(i+1)}) scale(${i%2 ? 1 : .66})">
      <path d="M-11-10 0-65 11-10 0 0Z"/><path d="M0-65 11-10 0 0Z" fill="${i===7?'#e64828':'#15516a'}"/>
    </g>`).join('')}
    <circle r="8"/><circle r="5" fill="#e64c2b"/>
  </svg>`;
  document.querySelector('.g-heading, .draft-intro').insertAdjacentHTML('afterbegin', compass);
  const pack = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="280" viewBox="0 0 160 280">
    <defs><pattern id="foil" width="5" height="10" patternUnits="userSpaceOnUse">
      <path fill="#f7ca7e" d="M0 0h5v10H0Z"/><path stroke="#ac712a" d="M1 0v10"/>
    </pattern></defs>
    <rect width="160" height="280" rx="4" fill="url(#foil)"/>
    <path fill="#104863" d="M0 16h160v248H0Z"/>
    <g stroke="#ffdc94" fill="none">
      <rect x="7" y="23" width="146" height="234" rx="14"/>
      <rect x="11" y="27" width="138" height="226" rx="11"/>
      <circle cx="80" cy="135" r="62" stroke-dasharray="1 4" stroke-width="4"/>
      <circle cx="80" cy="135" r="57" fill="#a0e6dc"/>
    </g>
    <g transform="translate(26 78) scale(1.35)">${ship}</g>
    <path d="M4 205h152l-10 14 10 14H4l10-14Z" fill="#bf3825"/>
    <g font-family="Georgia,serif" font-weight="bold" fill="#fff9e7" text-anchor="middle">
      <text x="80" y="57" font-size="19">OUTSCALE</text>
      <text x="80" y="224" font-size="13" letter-spacing="2">GAUNTLET</text>
    </g>
  </svg>`;
  document.documentElement.style.setProperty('--atlas-pack', `url("data:image/svg+xml,${encodeURIComponent(pack)}")`);
})();
