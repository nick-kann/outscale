// A single scalable masthead keeps the ink contours intact on small phones.
(() => {
  const pair = paths => paths + '<g transform="translate(120 0) scale(-1 1)">' + paths + '</g>';
  document.querySelector('.site-header .wordmark').innerHTML = `
    <svg viewBox="0 0 438 103" aria-hidden="true" focusable="false">
      <g stroke="#0c0c13" stroke-width="5" stroke-linejoin="round" fill="#efb657">
        ${pair(`
          <path d="M44 48C31 65 11 52 16 39Q19 32 25 38C25 24 7 23 4 42C0 67 28 79 46 69Z"/>
          <path d="M38 51Q11 64 9 39Q8 66 38 63" stroke="none" fill="#ffe399"/>
          <path d="M57 64C48 91 18 59 6 81Q19 76 27 86C37 95 50 95 59 84Z"/>
        `)}
        <path d="M30 51C38 40 21 29 38 13C48 2 72 2 82 13C99 29 82 40 90 51L80 67L60 81L40 67Z"/>
        <path d="M37 37Q31 9 62 10Q43 15 41 31Z" fill="#ffedaf" stroke="none"/>
        <path d="M64 8Q88 16 75 40L84 37Q91 12 64 8" fill="#c47833" stroke="none"/>
        ${pair(`
          <path d="M28 32Q44 34 59 47Q57 61 43 58Q31 57 28 32Z" fill="#0c0c13" stroke-width="2"/>
          <path d="M36 40L53 48Q40 58 36 40" fill="#fff4d7" stroke="none"/>
          <path d="M42 58C29 52 25 62 18 59Q22 71 36 69L47 75" stroke-width="4"/>
          <path d="M59 61C43 44 41 80 27 70Q32 85 46 79C39 91 24 93 19 81C15 103 52 106 60 79" stroke-width="4.5"/>
          <path d="M51 60Q39 80 33 73Q43 78 51 60M50 79Q43 98 26 92Q46 105 56 75Z" fill="#ffe69b" stroke="none"/>
        `)}
        <path d="M54 54Q60 60 66 54L60 73Z" stroke-width="3" fill="#fff1bf"/>
      </g>
      <g transform="translate(121 1) rotate(-2 151 52)" class="crest-type"
          stroke="#0c0c13" stroke-width="8" stroke-linejoin="round" paint-order="stroke">
        <text x="3" y="87" textLength="302" lengthAdjust="spacingAndGlyphs" fill="#ab6d36">OUTSCALE</text>
        <text y="81" textLength="302" lengthAdjust="spacingAndGlyphs" fill="#fff0ce" stroke-width="4">OUT<tspan fill="#efbc69">SCALE</tspan></text>
      </g>
    </svg>`;
})();

// Carry the masthead into the foil wrapper, including its detached seal.
const mascot = document.querySelector('.wordmark svg > g').outerHTML;
const cover = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 280">
  <defs>
    <pattern id="seal" width="6" height="16" patternUnits="userSpaceOnUse">
      <path fill="#a97037" d="M0 0h6v16H0z"/><path fill="#f8c874" d="M1 0h3v16H1z"/>
    </pattern>
  </defs>
  <path fill="#1a1b25" d="M0 0h160v280H0z"/>
  <path fill="url(#seal)" d="M0 0h160v16H0zM0 264h160v16H0z"/>
  <path fill="#873338" stroke="#ffcf81" stroke-width="2" d="M7 26H153V211L80 250 7 211Z"/>
  <path fill="#1a1b25" d="M7 43 153 28V75L7 90Z"/>
  <text x="80" y="72" transform="rotate(-6 80 60)" text-anchor="middle" font-family="Impact, sans-serif" font-style="italic" font-weight="900" textLength="136" lengthAdjust="spacingAndGlyphs" font-size="32" fill="#fff0ce">OUT<tspan fill="#efbc69">SCALE</tspan></text>
  <g transform="translate(14 93) scale(1.1)">${mascot}</g>
  <path fill="#fcde91" d="M80 207 83 214 91 215 85 221 87 228 80 225 73 228 75 221 69 215 77 214Z"/>
</svg>`;
document.documentElement.style.setProperty('--crest-pack', 'url("data:image/svg+xml,' + encodeURIComponent(cover) + '")');
