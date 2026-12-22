// Swatches share the same ink values as the drawing case.
const paints = {
  Red: '#ec3039', Orange: '#ff8517', Yellow: '#ffda12', Green: '#28b451', Blue: '#1e7ce8',
  Purple: '#8846d9', Pink: '#ff81be', Brown: '#975737', Black: '#20212a', White: '#ffffff'
};

const cutouts = {
  Circle:    ['#f24845', '<circle cx="60" cy="58" r="49"/>'],
  Square:    ['#227deb', '<rect x="15" y="13" width="90" height="90" rx="3"/>'],
  Triangle:  ['#20b572', '<path d="M60 10L113 103H7Z"/>'],
  Rectangle: ['#fb9224', '<rect x="5" y="26" width="110" height="64" rx="3"/>'],
  Star:      ['#ffca18', '<path d="M60 5L76 39L114 44L87 70L93 108L60 90L27 108L33 70L6 44L44 39Z"/>'],
  Heart:     ['#f65487', '<path d="M60 107C53 100 6 70 6 40C6 11 40 1 60 26C80 1 114 11 114 40C114 70 67 100 60 107Z"/>'],
  Oval:      ['#9361df', '<ellipse cx="60" cy="58" rx="37" ry="53"/>'],
  Diamond:   ['#12bacc', '<path d="M60 4L104 58L60 112L16 58Z"/>']
};

function drawConcept(card, id, word, index) {
  const toy = card.querySelector('.toy');
  const swatch = id === 'colors';
  const ink = swatch ? paints[word] : cutouts[word][0];
  const prefix = id + index;
  // Irregular edges and soft pools of pigment make each color a dab of paint.
  const image = swatch ? `
    <g transform="rotate(${(index*43)%80 - 40} 60 60)">
      <path d="M14 51C26 45 11 30 25 26Q34 25 39 17C44 10 55 15 61 16C69 18 73 7 81 12C87 16 81 26 95 29C111 30 108 42 103 52C99 62 121 63 110 73C104 78 100 75 98 84C97 96 91 96 83 95C73 93 72 111 61 107C52 103 53 101 44 105C37 108 34 106 32 99C28 86 16 97 14 84C12 78 20 75 16 68C10 61 6 56 14 51Z"/>
      <circle cx="11" cy="42" r="4.4"/><circle cx="18" cy="18" r="3.1"/>
      <circle cx="98" cy="101" r="5"/><circle cx="111" cy="92" r="2"/>
      <circle cx="101" cy="15" r="4.2"/><circle cx="92" cy="9" r="1.65"/>
    </g>` : cutouts[word][1];
  const base = word === 'White' ? '#adc5de' : ink;
  card.style.setProperty('--ink', ink);
  card.style.setProperty('--accent', word === 'White' ? '#678dab' : word === 'Yellow' ? '#d59508' : ink);
  toy.innerHTML = `<svg viewBox="${swatch ? '-10 -10 140 140' : '0 0 120 120'}" width="100%" height="100%" focusable="false">
    <defs>
      <g id="${prefix}">${image}</g>
      <linearGradient id="${prefix}-wash" x1="20%" y1="0%" x2="70%" y2="100%">
        <stop stop-color="white" stop-opacity=".23"/>
        <stop offset=".5" stop-color="white" stop-opacity="0"/>
        <stop offset="1" stop-color="#401e10" stop-opacity=".055"/>
      </linearGradient>
    </defs>
    <g stroke-linejoin="round" stroke="${base}" stroke-width="${swatch ? 1 : 3}">
      <use href="#${prefix}" fill="${base}" transform="translate(0 ${swatch ? 1.5 : 4})" style="filter:brightness(.83)" opacity="${swatch ? .32 : .85}"/>
      <use href="#${prefix}" fill="${ink}"/>
    </g>
    <use href="#${prefix}" fill="url(#${prefix}-wash)"/>
  </svg>`;
}
