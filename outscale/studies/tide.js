// Custom lettering keeps the coil and the first counter aligned at phone sizes.
(() => {
  document.querySelector('.wordmark').innerHTML = `
    <svg viewBox="0 0 339 68" aria-hidden="true" fill="currentColor">
      <g transform="translate(7 11) skewX(-6)" fill-rule="evenodd">
        <path d="M27 -1C41 -1 49 8 49 22S41 45 27 45 5 36 5 22 13 -1 27 -1ZM27 9C20 9 17 14 17 22S20 35 27 35 37 30 37 22 34 9 27 9Z"/>
        <path d="M53 0H65V26Q65 35 73 35T81 26V0H93V26Q93 45 73 45T53 26Z"/>
        <path d="M96 0H134V10H121V44H109V10H96Z"/>
        <path d="M173 12L162 14C161 7 147 7 147 12C147 18 173 14 173 30Q173 45 154 45Q137 45 135 31L146 29C147 37 161 37 161 32C161 25 135 30 135 13Q135 -1 154 -1Q170 -1 173 12Z"/>
        <path d="M217 15L205 17C203 6 188 5 188 22S203 38 205 27L217 29Q214 45 197 45C184 45 176 36 176 22S184 -1 197 -1Q214 -1 217 15Z"/>
        <path d="M217 44L232 0H247L262 44H249L247 36H232L230 44ZM235 27H244L239.5 11Z"/>
        <path d="M265 0H277V34H296L293 44H265Z"/>
        <path d="M0 0H32V10H12V17H30V26H12V34H32V44H0Z" transform="translate(299)"/>
      </g>
      <path fill="#78cfc2" stroke="#0e1c23" stroke-width="2" stroke-linejoin="round"
        d="M6 29C-3 44 4 61 23 64C44 67 60 51 54 33C49 18 27 19 27 32C27 40 37 41 38 34C34 37 31 34 33 31C37 26 46 31 43 40C38 54 6 54 6 29Z"/>
      <path fill="#348581" d="M6 37Q12 55 34 50Q13 61 6 37M26 64Q52 60 53 40Q56 62 26 64"/>
      <g fill="#eac682" stroke="#18373c" stroke-width="1.6">
        <circle cx="16" cy="56" r="3.4"/><circle cx="26" cy="58" r="3.6"/>
        <circle cx="36" cy="56" r="3.3"/><circle cx="44" cy="51" r="3"/>
        <circle cx="49" cy="44" r="2.7"/><circle cx="50" cy="37" r="2.2"/>
      </g>
    </svg>`;
})();

const emblem = document.querySelector('.wordmark svg').innerHTML;
const packet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 280" color="#f0ecdf">
  <defs>
    <pattern id="ripple" width="80" height="14" patternUnits="userSpaceOnUse">
      <path d="M-20 7Q0 -4 20 7T60 7T100 7" stroke="#428d8f" stroke-width="3" fill="none"/>
    </pattern>
    <pattern id="seal" width="5" height="15" patternUnits="userSpaceOnUse">
      <path fill="#d89f5b" d="M0 0h5v15H0z"/><path fill="#ffe09e" d="M0 0h2v15H0z"/>
    </pattern>
  </defs>
  <rect width="160" height="280" fill="#142733"/>
  <path d="M0 0h160v15H0zM0 265h160v15H0z" fill="url(#seal)"/>
  <path d="M0 80h160v185H0z" fill="url(#ripple)"/>
  <circle cx="80" cy="166" r="68" fill="#16232c" stroke="#e9bf85" stroke-width="2"/>
  <g transform="translate(9 34) scale(.42)">${emblem}</g>
  <svg x="25" y="108" width="105" height="116" viewBox="0 0 54 68">${emblem}</svg>
</svg>`;
document.documentElement.style.setProperty('--tide-pack', 'url("data:image/svg+xml,' + encodeURIComponent(packet) + '")');
