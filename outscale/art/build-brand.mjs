// Export the header's Wildcard emblem and lettering without requiring the studies.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const cwd = new URL('../brand/', import.meta.url);
const logo = readFileSync(new URL('wordmark.svg', cwd), 'utf8');
const card = logo.slice(logo.indexOf('<g id="wildcard">'), logo.indexOf('<g id="letters"'));
const letters = logo.slice(logo.indexOf('<g id="letters"'), logo.indexOf('</svg>'));
if (!card.startsWith('<g id="wildcard">') || !letters.startsWith('<g id="letters"')) {
  throw Error('Expected Wildcard and lettering groups in wordmark.svg');
}

const svg = '<svg xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round"';
const icon = `${svg} width="896" height="896" viewBox="5 -3 112 112">${card}</svg>`;
// ImageMagick's built-in SVG reader needs explicit opacity on stroked elements.
execFileSync('magick', ['-background', 'none', 'svg:-', '-strip', '-depth', '8',
  '(', '+clone', '-resize', '192x192', '-write', 'PNG32:kraken.png', '+delete', ')',
  '-resize', '152x152', '-background', '#1e1e26', '-gravity', 'center', '-extent', '180x180',
  '-alpha', 'remove', 'PNG24:touch.png'], {
  cwd, input: icon.replaceAll(' stroke-width=', ' stroke-opacity="1" stroke-width='),
});
execFileSync('magick', ['kraken.png', '-define', 'icon:auto-resize=64,48,32,16', 'favicon.ico'], { cwd });

// The top 12% tears off. Keep the lettering clear of the foil seam.
writeFileSync(new URL('pack.svg', cwd), `${svg} viewBox="0 0 160 280">
  <defs>
    <pattern id="seal" width="6" height="16" patternUnits="userSpaceOnUse">
      <path fill="#a97037" d="M0 0h6v16H0z"/><path fill="#f8c874" d="M1 0h3v16H1z"/>
    </pattern>
  </defs>
  <path fill="#1a1b25" d="M0 0h160v280H0z"/>
  <path fill="url(#seal)" d="M0 0h160v16H0zM0 264h160v16H0z"/>
  <path fill="#873338" stroke="#ffcf81" stroke-width="2" d="M7 26H153V211L80 250 7 211Z"/>
  <path fill="#1a1b25" d="M7 43 153 28V75L7 90Z"/>
  <g transform="translate(80 59) rotate(-4) scale(.44) translate(-280 -53)">${letters}</g>
  <g transform="translate(13 91) scale(1.1)">${card}</g>
  <path fill="#fcde91" d="M80 207 83 214 91 215 85 221 87 228 80 225 73 228 75 221 69 215 77 214Z"/>
</svg>\n`);
