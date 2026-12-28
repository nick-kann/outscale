// A sloped, cut-corner alphabet for the wordmark and the two game titles.
(() => {
  const glyph = {
    A:'M0 30 5 0H15L20 30H13L12.5 25H7.5L7 30ZM8 19H12L10 6Z',
    C:'M4 0H16L20 4V12H12V7H8V23H12V18H20V26L16 30H4L0 26V4Z',
    D:'M0 0H15L20 5V25L15 30H0ZM8 7V23H12V7Z',
    E:'M0 0H19V7H8V12H17V18H8V23H19V30H0Z',
    F:'M0 0H19V7H8V12H17V19H8V30H0Z',
    G:'M4 0H16L20 4V10H12V7H8V23H13V18H10V13H20V26L16 30H4L0 26V4Z',
    L:'M0 0H8V23H18V30H0Z',
    M:'M0 30V0H8L11 13 14 0H22V30H16V13L13 26H9L6 13V30Z',
    N:'M0 30V0H7L13 14V0H20V30H13L7 16V30Z',
    O:'M4 0H16L20 4V26L16 30H4L0 26V4ZM8 7V23H12V7Z',
    R:'M0 0H16L20 4V16L17 19 21 30H13L10 21H8V30H0ZM8 7V14H12V7Z',
    S:'M4 0H16L20 4V10H12V6H8V11L20 16V26L16 30H4L0 26V20H8V24H12V19L0 14V4Z',
    T:'M0 0H20V7H14V30H6V7H0Z',
    U:'M0 0H8V23H12V0H20V26L16 30H4L0 26Z'
  };
  const type = (label) => {
    let x = 0;
    const letters = [...label].map(c => {
      if (c === ' ') { x += 7; return ''; }
      const path = '<path transform="translate('+x+')" d="'+glyph[c]+'"/>';
      x += c === 'M' ? 24 : 22;
      return path;
    }).join('');
    return '<svg aria-hidden="true" viewBox="0 0 '+(x+6)+' 30" preserveAspectRatio="none"><g fill="currentColor" fill-rule="evenodd" transform="translate(7) skewX(-12)">'+letters+'</g></svg>';
  };
  const mark = document.querySelector('.wordmark');
  mark.innerHTML = '<svg aria-hidden="true" viewBox="0 0 54 38"><path fill="currentColor" d="M0 25 17 0H51L45 9H22L11 25ZM54 13 37 38H3L9 29H32L43 13ZM25 13H38L30 25H17Z"/></svg>'+type('OUTSCALE');
  const heading = document.querySelector('main h1');
  const label = heading.textContent.trim().toUpperCase();
  heading.setAttribute('aria-label',label);
  heading.innerHTML = type(label);
})();
