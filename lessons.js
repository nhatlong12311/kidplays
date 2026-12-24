// Swatches share the same ink values as the drawing case.
const paints = {
  Red: '#ec3039', Orange: '#ff8517', Yellow: '#ffda12', Green: '#28b451', Blue: '#1e7ce8',
  Purple: '#8846d9', Pink: '#ff81be', Brown: '#975737', Black: '#20212a', White: '#ffffff',
  Gray: '#8a929b', Turquoise: '#16c9be'
};

const cutouts = {
  Circle:    ['#f24845', '<circle cx="60" cy="58" r="49"/>'],
  Square:    ['#227deb', '<rect x="15" y="13" width="90" height="90" rx="3"/>'],
  Triangle:  ['#20b572', '<path d="M60 10L113 103H7Z"/>'],
  Rectangle: ['#fb9224', '<rect x="5" y="26" width="110" height="64" rx="3"/>'],
  Star:      ['#ffca18', '<path d="M60 5L76 39L114 44L87 70L93 108L60 90L27 108L33 70L6 44L44 39Z"/>'],
  Heart:     ['#f65487', '<path d="M60 107C53 100 6 70 6 40C6 11 40 1 60 26C80 1 114 11 114 40C114 70 67 100 60 107Z"/>'],
  Oval:      ['#9361df', '<ellipse cx="60" cy="58" rx="37" ry="53"/>'],
  Diamond:   ['#12bacc', '<path d="M60 4L104 58L60 112L16 58Z"/>'],
  Crescent:  ['#6795f4', '<path d="M84 10A52 52 0 1 0 109 79A46 46 0 0 1 84 10Z"/>'],
  Semicircle:['#fa6b53', '<path d="M6 85a54 54 0 0 1 108 0Z"/>'],
  Pentagon:  ['#ed6caf', '<path d="M60 5 114 44 93 107 27 107 6 44Z"/>'],
  Hexagon:   ['#38ad92', '<path d="M32 10H88L116 58 88 106H32L4 58Z"/>']
};

// Lessons remain in the DOM during a game. Keep each SVG's references local.
let conceptSerial = 0;
function drawConcept(card, id, word, index) {
  const toy = card.querySelector('.toy');
  const swatch = id === 'colors';
  const ink = swatch ? paints[word] : cutouts[word][0];
  const prefix = id + '-' + (++conceptSerial);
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

// Positions in the original 4 × 2 paintings, shared by lessons and games.
const topics = {
  animals: ['Cat', 'Dog', 'Rabbit', 'Duck', 'Elephant', 'Lion', 'Monkey', 'Panda'],
  fruits: ['Apple', 'Banana', 'Orange', 'Strawberry', 'Grapes', 'Watermelon', 'Pineapple', 'Pear'],
  vehicles: ['Car', 'Bus', 'Train', 'Airplane', 'Boat', 'Bicycle', 'Truck', 'Helicopter'],
  body: ['Head', 'Eye', 'Ear', 'Nose', 'Mouth', 'Hand', 'Arm', 'Foot']
};

// Each line follows one 3 × 3 painting in art/learn-*.webp.
const lessonSheets = {
  animals: ['Tiger', 'Giraffe', 'Zebra', 'Bear', 'Fox', 'Koala', 'Penguin', 'Squirrel', 'Frog'],
  fruits: ['Mango', 'Peach', 'Cherries', 'Lemon', 'Coconut', 'Avocado', 'Kiwi', 'Blueberries', 'Dragon fruit'],
  vehicles: ['Motorcycle', 'Ambulance', 'Taxi', 'Excavator', 'Sailboat', 'Rocket', 'Dump truck', 'Scooter', 'Bulldozer'],
  things: ['Cup', 'Spoon', 'Bowl', 'Toothbrush', 'Shoes', 'Chair', 'Scissors', 'Umbrella', 'Hat'],
  body: ['Hair', 'Teeth', 'Tongue', 'Chin', 'Knee', 'Leg', 'Elbow', 'Finger', 'Toes']
};

// The matching pictures, voices and sound recordings also appear in Tiny World.
const worldWords = {
  animals: ['Cow', 'Rooster', 'Sheep', 'Pig', 'Chick', 'Horse', 'Goat', 'Bird', 'Butterfly',
            'Fish', 'Turtle', 'Dolphin', 'Octopus', 'Crab', 'Starfish', 'Jellyfish', 'Dinosaur'],
  vehicles: ['Tractor', 'Fire truck', 'Police car'],
  things: ['Ball', 'Book', 'Box', 'Basket', 'Teddy bear', 'Blanket', 'Soap', 'Coat', 'Mirror',
           'Lamp', 'Clock', 'Door', 'Fan', 'Piano', 'Refrigerator']
};
const lessonBank = {colors: Object.keys(paints), shapes: Object.keys(cutouts)};
for (const [id, words] of Object.entries(lessonSheets)) {
  lessonBank[id] = [...(topics[id] || []), ...words, ...(worldWords[id] || [])];
}

// Optional sounds for the second and third visits, after the spoken word.
// Other actions keep the animal's own call, including alternate recordings.
const animalSounds = {
  Rabbit: ['effects/game-crunch.mp3', 'sounds/bubbles.mp3'],
  Cat: ['sounds/sleep.mp3', 'sounds/ball.mp3'],
  Dog: [null, 'effects/game-splash.mp3'],
  Duck: [null, 'sounds/splash.mp3'],
  Elephant: ['sounds/splash2.mp3', 'sounds/ball.mp3'],
  Lion: ['effects/game-star.mp3', 'sounds/stomp.mp3'],
  Monkey: [null, 'effects/game-munch.mp3'],
  Panda: [null, 'sounds/balloon.mp3'],
  Tiger: [null, 'sounds/ball.mp3'],
  Giraffe: ['sounds/graze.mp3', 'sounds/balloon.mp3'],
  Bear: ['effects/game-munch.mp3', 'sounds/sleep.mp3'],
  Fox: ['sounds/leaf-steps.mp3', null],
  Koala: ['sounds/graze.mp3', 'sounds/sleep.mp3'],
  Squirrel: [null, 'effects/game-crunch.mp3'],
  Cow: ['sounds/graze.mp3', null],
  Sheep: [null, 'sounds/sleep.mp3'],
  Pig: ['effects/game-splash.mp3', null],
  Chick: ['sounds/crack.mp3', null],
  Horse: [null, 'effects/game-crunch.mp3'],
  Goat: [null, 'sounds/ball.mp3'],
  Fish: ['sounds/bubbles.mp3', null],
  Turtle: ['sounds/graze.mp3', null],
  Dolphin: ['sounds/ball.mp3', 'sounds/splash.mp3'],
  Octopus: ['sounds/ball.mp3', null],
  Crab: ['sounds/bubbles.mp3', null],
  Starfish: [null, 'effects/game-star.mp3'],
  Jellyfish: [null, 'sounds/bubbles.mp3']
};

const actionSounds = {
  animals: animalSounds, fruits: fruitSounds, vehicles: vehicleSounds, things: thingSounds,
  colors: colorSounds, shapes: shapeSounds, body: bodySounds
};

const lessonSounds = {
  fruits: {Mango:'apple', Peach:'pear', Cherries:'grapes', Lemon:'orange', Coconut:'watermelon',
    Avocado:'banana', Kiwi:'strawberry', Blueberries:'grapes', 'Dragon fruit':'pineapple'},
  colors: {Gray:'color-black', Turquoise:'color-blue'},
  shapes: {Crescent:'oval', Semicircle:'circle', Pentagon:'star', Hexagon:'diamond'},
  body: {Hair:'head', Teeth:'game-star', Tongue:'game-pop', Chin:'game-pick', Knee:'foot',
    Leg:'foot', Elbow:'arm', Finger:'game-pick', Toes:'game-pop'},
  things: {Cup:'sounds/drink', Spoon:'game-pick', Bowl:'oval', Toothbrush:'sounds/wash', Shoes:'foot',
    Chair:'sounds/fit', Scissors:'game-rustle', Umbrella:'sounds/splash', Hat:'game-fly',
    Book:'game-rustle', Box:'game-pop', Blanket:'game-rustle', Soap:'sounds/bubbles', 'Teddy bear':'sounds/hug',
    Mirror:'game-star'}
};
const wordSlug = word => word.toLowerCase().replaceAll(' ', '-');
function findCue(topic,word,question) {
  const key = 'find-' + study.id(topic,word);
  return study.cue(key,'voice/'+key+'.mp3',question);
}
const findRecording = (topic,word) => findCue(topic,word).src;
function lessonAudio(id, word) {
  const slug = wordSlug(word);
  const shared = worldWords[id]?.includes(word);
  const source = (shared ? 'talk/' : 'audio/') + slug + '.mp3';
  const {src:voice,text,lang} = study.cue(study.id(id,word),source,word);
  if (shared && animalRecordings[slug]) {
    return {voice, text, lang, effects: animalRecordings[slug].map(name => 'sounds/' + name + '.mp3')};
  }
  const sound = lessonSounds[id]?.[word] || (shared ? 'sounds/' : id === 'colors' ? 'color-' : '') + slug;
  const effects = [(sound.includes('/') ? '' : 'effects/') + sound + '.mp3'];
  if (word === 'Panda') effects.push('effects/panda-sleep.mp3');
  return {voice, text, lang, effects};
}

function drawLessonCard(card, id, word, index) {
  card.dataset.word = wordSlug(word);
  if (id === 'colors' || id === 'shapes') return drawConcept(card, id, word, index);
  const toy = card.querySelector('.toy');
  if (worldWords[id]?.includes(word)) {
    toy.classList.add('world-toy');
    toy.innerHTML = toyArt(card.dataset.word);
    return;
  }
  const tile = lessonSheets[id].indexOf(word);
  if (tile >= 0) {
    toy.classList.add('lesson-tile');
    toy.style.backgroundPosition = (tile % 3 * 50) + '% ' + (Math.floor(tile / 3) * 50) + '%';
  } else {
    const pos = topics[id].indexOf(word);
    card.style.setProperty('--x', pos % 4 * 100 / 3 + '%');
    card.style.setProperty('--y', pos < 4 ? '0%' : '100%');
    if (id === 'animals') toy.classList.add('two-poses');
  }
}

// A shuffled bag per topic survives a reload and works without storage too.
const lessonDecks = new Map();
function shuffleLesson(words) {
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  return words;
}

function nextLesson(id, action = 'resume', size = 8) {
  const words = lessonBank[id];

  // Keep the four-card and eight-card decks independent, including old installations.
  const key = 'tinytalk.cards.' + id + (size === 4 ? '.small' : '');
  let deck = lessonDecks.get(key);
  if (!deck) {
    try { deck = JSON.parse(localStorage.getItem(key)); } catch { /* Storage is optional. */ }
    const valid = list => Array.isArray(list) && new Set(list).size === list.length && list.every(w => words.includes(w));
    if (deck?.count !== words.length || !valid(deck.remaining) || !valid(deck.last)) {
      deck = {count: words.length, remaining: [], last: []};
    }
    if (!valid(deck.previous) || deck.previous.length !== size) deck.previous = [];
    lessonDecks.set(key, deck);
  }

  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(deck)); } catch { /* Keep the in-memory deck. */ }
  };
  if (action === 'previous' && deck.previous.length) {
    [deck.last, deck.previous] = [deck.previous, deck.last];
    save();
  }
  if (action !== 'next' && deck.last.length === size) return deck;
  const selected = [];
  // Open new decks with familiar pictures. Shuffle the rest without losing coverage.
  if (!deck.last.length && !deck.remaining.length) {
    const first = (topics[id] || words).slice(0,size);
    if (id === 'shapes') first.splice(0,4,'Circle','Square','Triangle','Rectangle');
    deck.remaining = [...first,...shuffleLesson(words.filter(w=>!first.includes(w)))];
  }
  while (selected.length < size) {
    if (!deck.remaining.length) deck.remaining = shuffleLesson([...words]);
    // At the end of a bag, fill from a new one. Defer anything already on
    // this page, then prefer words that did not appear on the previous page.
    const priority = w => selected.includes(w) ? 2 : Number(deck.last.includes(w));
    deck.remaining.sort((a, b) => priority(a) - priority(b));
    selected.push(...deck.remaining.splice(0, size - selected.length));
  }
  if (deck.last.length) shuffleLesson(selected);
  if (size > 1 && selected.every((word, i) => word === deck.last[i])) selected.push(selected.shift());
  deck.previous = deck.last;
  deck.last = selected;
  save();
  return deck;
}

// Use the lesson painter for every game piece, including its crop and SVG layers.
function gamePicture(topic, word, index = 0, alternate = false) {
  const picture = document.createElement('span');
  picture.className = 'play-picture';
  picture.dataset.topic = topic;
  picture.dataset.item = word;
  picture.setAttribute('aria-hidden','true');
  picture.innerHTML = '<span class="picture"><span class="toy"></span></span>';
  drawLessonCard(picture, topic, word, index);
  if (alternate) picture.classList.add('alternate');
  return picture;
}
