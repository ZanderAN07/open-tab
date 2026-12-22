// Cover master shared by the three exercise generators. Dots are [fret
// relative to the first shown, string number], from high E (1) to bass (6).
const editions = [
  {
    title: 'Rhythm', volume: 'I', motif: 'POWER CHORDS',
    ink: '#74e0ff', wash: '#2059bf', paper: '#10192d',
    dots: [[0,6],[2,5],[2,4],[4,5],[6,4],[6,3]],
  },
  {
    title: 'Rhythm', volume: 'II', motif: 'DROP D',
    ink: '#7df1c2', wash: '#007761', paper: '#09231f',
    dots: [[1,6],[1,5],[1,4],[3,6],[3,5],[3,4],[6,6],[6,5],[6,4]],
  },
  {
    title: 'Lead', volume: 'I', motif: 'PENTATONICS',
    ink: '#ffcf76', wash: '#ad541d', paper: '#2b1b13',
    dots: [[2,6],[5,6],[2,5],[4,5],[2,4],[4,4],[2,3],[4,3],[2,2],[5,2],[2,1],[5,1]],
  },
];

export function workbookCover(number) {
  const {title, volume, motif, ink, wash, paper, dots} = editions[number - 1];
  const lines = Array.from({length:6},(_,i)=>
    `<path d="M-26 ${i*17}h370" stroke-width="${1+i*.24}"/>`).join('\n    ');
  const markers=dots.map(([fret,string])=>
    `<use href="#dot" x="${42+fret*39}" y="${(string-1)*17}"/>`).join('\n    ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <title>Heavy Metal ${title} Guitar · Vol. ${volume}</title>
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2=".85" y2="1">
      <stop stop-color="${paper}"/><stop offset=".64" stop-color="${wash}"/><stop offset="1" stop-color="${paper}"/>
    </linearGradient>
    <linearGradient id="spine">
      <stop stop-opacity=".7"/><stop offset=".52" stop-color="white" stop-opacity=".23"/>
      <stop offset=".85" stop-opacity=".4"/><stop offset="1" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="13" height="13" patternUnits="userSpaceOnUse">
      <path d="M13 0H0V13" fill="none" stroke="${ink}" stroke-opacity=".18" stroke-width=".8"/>
    </pattern>
    <radialGradient id="glow"><stop stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>
    <g id="dot"><circle r="15" fill="url(#glow)" opacity=".72"/><circle r="5.8" fill="${ink}" stroke="#fff" stroke-width="1.25"/></g>
  </defs>
  <path fill="url(#paper)" d="M0 0h320v420H0z"/>
  <path fill="url(#grid)" d="M0 0h320v420H0z"/>
  <path fill="${paper}" opacity=".86" d="M0 336L320 220v200H0z"/>
  <g fill="#fffdf4" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700">
    <text x="31" y="35" font-size="13" letter-spacing="2">OPENTAB</text>
    <text x="295" y="35" font-size="13" text-anchor="end" letter-spacing="1.5" fill="${ink}">VOL. ${volume}</text>
    <path d="M31 48H295" stroke="${ink}" opacity=".65"/>
    <text x="31" y="79" font-size="18" letter-spacing="3.4" fill="${ink}">HEAVY METAL</text>
    <text x="27" y="133" font-size="60" letter-spacing="-3.5">${title}</text>
    <text x="31" y="163" font-size="23" letter-spacing="6">GUITAR</text>
    <text x="289" y="386" text-anchor="end" fill="${ink}" font-size="115" letter-spacing="-8">0${number}</text>
    <text x="31" y="383" fill="${ink}" font-size="12" letter-spacing="1.2">${motif}</text>
  </g>
  <g transform="translate(0 235) skewY(-19)">
    <path fill="${paper}" fill-opacity=".76" d="M0 -7H320V92H0z"/>
    <path stroke="${ink}" stroke-opacity=".48" stroke-width="2" d="M22 0v85M61 0v85M100 0v85M139 0v85M178 0v85M217 0v85M256 0v85M295 0v85"/>
    <g stroke="#fff" opacity=".58">${lines}</g>
    ${markers}
  </g>
  <path d="M31 398H295" stroke="${ink}" opacity=".6"/>
  <path fill="url(#spine)" d="M0 0h17v420H0z"/>
</svg>\n`;
}
