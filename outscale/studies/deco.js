// Hand-lettered masthead with a winged compass rose.
(() => {
  const brand = document.querySelector('.site-header .wordmark');
  if (!brand) return;
  brand.innerHTML = `<svg viewBox="0 0 268 50" aria-hidden="true" width="268" height="50">
    <defs>
      <linearGradient id="decoMetal" x2="0" y2="1">
        <stop stop-color="#e5b45f"/><stop offset=".35" stop-color="#fff1bf"/>
        <stop offset=".75" stop-color="#e6bd77"/><stop offset="1" stop-color="#a97b3f"/>
      </linearGradient>
    </defs>
    <g fill="url(#decoMetal)" fill-rule="evenodd">
      <path d="M31 0 44 25 31 50 18 25Z M31 4 20 25 31 46 42 25Z M31 7 34 22 40 25 34 28 31 43 28 28 22 25 28 22Z"/>
      <path d="M0 11H24L22 15H4Z M6 18H20L18 22H10Z M12 25H16L22 37Z M62 11H38L40 15H58Z M56 18H42L44 22H52Z M50 25H46L40 37Z"/>
      <path d="M83 8C68 8 68 42 83 42S98 8 83 8ZM83 10C92 10 92 40 83 40S74 10 83 10Z
      M100 9H105V31Q105 40 111 40Q117 40 117 31V9H119V31Q119 42 110 42Q100 42 100 31Z
      M124 9H145V12H137V41H132V12H124Z
      M166 14Q153 5 153 15C153 22 168 23 168 33Q168 47 149 39V35Q164 45 164 35C164 28 149 27 149 17Q149 4 166 10Z
      M192 15C174 -5 173 54 192 35V39C165 56 166 -7 192 11Z
      M195 41 207 6 219 41H214L211 32H201L198 41Z M202 29H210L206 17Z
      M224 9H229V38H240V41H224Z M246 9H264V12H251V26H261V29H251V38H264V41H246Z"/>
    </g>
  </svg>`;
})();
