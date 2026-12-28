// The masthead and both game titles share hand-drawn, 24-unit block capitals.
(() => {
  const face = {
    O: 'M5 0H13Q18 0 18 5V19Q18 24 13 24H5Q0 24 0 19V5Q0 0 5 0M7 6V18H11V6Z',
    U: 'M0 0H7V18H11V0H18V19Q18 24 13 24H5Q0 24 0 19Z',
    T: 'M0 0H18V6H12.5V24H5.5V6H0Z',
    S: 'M17 0V6H7V9H13Q18 9 18 14V19Q18 24 13 24H0V18H11V15H5Q0 15 0 10V5Q0 0 5 0Z',
    C: 'M17 0V6H7V18H17V24H5Q0 24 0 19V5Q0 0 5 0Z',
    A: 'M0 24V5Q0 0 5 0H13Q18 0 18 5V24H11.5V18H6.5V24ZM6.5 6V12H11.5V6Z',
    L: 'M0 0H7V18H17V24H0Z',
    E: 'M0 0H17V6H7V9.5H15V14.5H7V18H17V24H0Z',
    M: 'M0 24V0H7L10 8L13 0H20V24H14V12L10 21L6 12V24Z',
    D: 'M0 0H12Q18 0 18 6V18Q18 24 12 24H0ZM7 6V18H11V6Z',
    R: 'M0 0H13Q18 0 18 5V11Q18 14 15 15L19 24H11.5L8.5 16H7V24H0ZM7 6V11H11V6Z',
    F: 'M0 0H17V6H7V10H15V16H7V24H0Z',
    G: 'M17 0V6H7V18H12V15H9V10H18V24H5Q0 24 0 19V5Q0 0 5 0Z',
    N: 'M0 0H6L12 11V0H18V24H12L6 13V24H0Z'
  };
  function letters(title) {
    let x = 0;
    let paths = '';
    for (const letter of title) {
      if (letter === ' ') { x += 7; continue; }
      paths += `<path transform="translate(${x})" d="${face[letter]}"/>`;
      x += letter === 'M' ? 22 : 'CEL'.includes(letter) ? 19 : 20;
    }
    return `<svg aria-hidden="true" viewBox="0 0 ${x + 2} 26" fill="currentColor" fill-rule="evenodd">
      <g transform="translate(3 0) skewX(-6)">${paths}</g></svg>`;
  }

  const mark = document.querySelector('.wordmark');
  mark.querySelector('img:last-child').remove();
  mark.insertAdjacentHTML('beforeend', letters('OUTSCALE'));
  const title = document.querySelector('.draft-intro h1, .g-heading h1');
  const name = title.textContent.trim().toUpperCase();
  title.setAttribute('aria-label', name);
  title.innerHTML = letters(name);
})();
