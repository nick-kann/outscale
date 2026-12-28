// A crescent, a guiding star and two tides. The lettering shares the moon's tapered curves.
(() => {
  const home = document.querySelector('.site-header .wordmark');
  if (!home) return;
  home.innerHTML = `
    <svg viewBox="0 0 254 46" aria-hidden="true" focusable="false">
      <path fill="var(--accent)" d="M29 2A17 17 0 0 0 40 26Q34 32 25 27Q15 21 6 26A20 20 0 0 1 29 2Z"/>
      <path fill="currentColor" d="M35 4Q36 12 42 13Q36 14 35 21Q34 14 28 13Q34 12 35 4"/>
      <path fill="var(--blue-light)" d="M0 34Q10 22 24 29T47 27Q39 41 22 33T0 34M7 37Q13 32 23 37T41 36Q33 46 22 41T7 37"/>
      <g transform="translate(55 11)" fill="currentColor" fill-rule="evenodd">
        <path d="M12 0C28 0 28 24 12 24S-4 0 12 0M11.5 1.6C1.5 1.6 2.4 22.4 12.5 22.4S21.6 1.6 11.5 1.6"/>
        <path d="M27 .5H37L34 2V15C34 24 46 24 46 15V2L43 .5H51L48 2V15C48 27 30 27 30 15V2Z"/>
        <path d="M54 0Q64 1 74 0L75 6L71.6 2H66V22L69.5 23.5H58.5L62 22V2H56.4L53 6Z"/>
        <path d="M94 1V7Q91 1.6 87 1.6C81 1.6 81.5 7 86.5 9L90.4 10.8C100 15 94 27 80 23L79 16Q82 22.5 87 22.5C93 22.5 93 17 88.5 15L84 13C75 9 79 -3 94 1Z"/>
        <path d="M119 1L119 7C114 -3 103 1 103 12S115 26 120 16L119 22C108 28 98.5 21 98.5 12S107 -2 119 1Z"/>
        <path d="M122 23.5L124.5 22L134 0H135L144.5 22L147 23.5H137L140 22L137.5 16H129L126.6 22L130 23.5ZM129.7 14.3H136.8L133.3 5.7Z"/>
        <path d="M149 .5H159L156 2V22H164L168 17L166.5 23.5H149L152 22V2Z"/>
        <path d="M171 .5H189L190 6L186.5 2H178V11H185L187 8V15.5L185 12.5H178V22H187L191 17.5L189.5 23.5H171L174 22V2Z"/>
      </g>
    </svg>`;
})();
