const topics = {
  animals: ['Cat', 'Dog', 'Rabbit', 'Duck', 'Elephant', 'Lion', 'Monkey', 'Panda'],
  fruits: ['Apple', 'Banana', 'Orange', 'Strawberry', 'Grapes', 'Watermelon', 'Pineapple', 'Pear'],
  vehicles: ['Car', 'Bus', 'Train', 'Airplane', 'Boat', 'Bicycle', 'Truck', 'Helicopter'],
  colors: Object.keys(paints),
  shapes: Object.keys(cutouts),
  body: ['Head', 'Eye', 'Ear', 'Nose', 'Mouth', 'Hand', 'Arm', 'Foot']
};

const grid = document.querySelector('.cards');
const cardTemplate = document.querySelector('#word');
const topicButtons = document.querySelectorAll('.topic');
const dialog = document.querySelector('dialog');
const labels = document.querySelector('#show-words');
const effects = document.querySelector('#effects');
const motion = document.querySelector('#motion');
const message = document.querySelector('.message');
const rates = dialog.querySelectorAll('[name="rate"]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const switches = {words: labels, effects, motion};

let speed = 1;
try {
  if (localStorage.getItem('tinytalk.rate') === '0.8') speed = 0.8;
  for (const [key, input] of Object.entries(switches)) {
    input.checked = localStorage.getItem('tinytalk.' + key) !== 'false';
  }
} catch { /* Private browsers can disable storage. */ }
for (const radio of rates) radio.checked = Number(radio.value) === speed;

function applyPreferences() {
  grid.classList.toggle('pictures-only', !labels.checked);
  grid.classList.toggle('still', !motion.checked || reduced.matches);
}
applyPreferences();
reduced.addEventListener('change', () => {
  stopAudio();
  applyPreferences();
});

// Reuse the element that received the tap so iPadOS can play the next clip.
const player = new Audio();
const clips = new Map();
const preparing = new Map();
let playing = null;
let noticeTimer;

function warmUp(path) {
  if (clips.has(path)) return preparing.get(path);
  clips.set(path, path);
  if (location.protocol === 'file:') return;
  // A local blob lets Safari replay instantly even without HTTP range support.
  const loading = fetch(path).then(response => {
    if (!response.ok) throw Error('No audio');
    return response.blob();
  }).then(blob => clips.set(path, URL.createObjectURL(blob))).catch(() => {
    // Keep the original URL for a direct retry on tap.
  }).finally(() => preparing.delete(path));
  preparing.set(path,loading);
  return loading;
}

function stopAudio() {
  if (!playing) return;
  const last = playing;
  playing = null;
  clearTimeout(last.timer);
  player.onended = null;
  player.pause();
  if (last.speech) window.speechSynthesis.cancel();
  last.endMotion?.();
  last.card.classList.remove('playing', 'acting');
}

function effectName(topic, word) {
  return (topic === 'colors' ? 'color-' : '') + word.toLowerCase();
}

function speak(card, word, voiceOnly = false) {
  stopAudio();
  message.hidden = true;
  const current = { card };
  playing = current;
  const animate = !voiceOnly && !grid.classList.contains('still');
  const name = word.toLowerCase();
  const sleeping = word === 'Panda' && card.classList.contains('alternate');

  function finish() {
    if (playing === current) stopAudio();
  }
  function unavailable() {
    if (playing !== current) return;
    finish();
    message.textContent = 'Chưa phát được âm thanh. Bạn thử chạm lại nhé!';
    message.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => message.hidden = true, 3500);
  }

  function silentAction() {
    if (playing !== current) return;
    if (!animate) return finish();
    clearTimeout(current.timer);
    player.pause();
    player.onended = null;
    current.endMotion = showAction(card, word, 1000);
    current.timer = setTimeout(finish, 1000);
  }

  function afterWord() {
    if (playing !== current) return;
    clearTimeout(current.timer);
    current.speech = null;
    if (voiceOnly) return finish();
    card.classList.add('acting');
    if (!effects.checked) return silentAction();

    const sound = sleeping ? 'panda-sleep' : effectName(grid.dataset.topic, word);
    player.src = clips.get('effects/' + sound + '.mp3');
    player.defaultPlaybackRate = player.playbackRate = 1;
    player.onended = () => { if (player.ended) finish(); };
    // Skip a missing or stalled effect without blocking the next word.
    current.timer = setTimeout(finish, 3500);
    player.play().then(() => {
      if (playing !== current || !animate) return;
      const ms = Number.isFinite(player.duration) ? player.duration * 1000 : 1000;
      current.endMotion = showAction(card, word, ms);
    }, silentAction);
  }

  function useDeviceVoice() {
    if (playing !== current || current.speech) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return unavailable();
    player.onended = null;
    const speech = new SpeechSynthesisUtterance(word);
    current.speech = speech;
    speech.lang = 'en-US';
    speech.rate = speed * 0.86;
    speech.onend = afterWord;
    speech.onerror = unavailable;
    window.speechSynthesis.speak(speech);
  }

  // Play the word first, synchronously inside the user gesture.
  void card.offsetWidth;
  card.classList.add('playing');
  player.src = clips.get('audio/' + name + '.mp3');
  player.defaultPlaybackRate = player.playbackRate = speed;
  player.onended = () => { if (player.ended) afterWord(); };
  current.timer = setTimeout(unavailable, 6000);
  player.play().catch(useDeviceVoice);
}

function chooseTopic(button) {
  const id = button.dataset.topic;
  if (grid.dataset.topic === id) return;
  stopAudio();
  message.hidden = true;
  for (const item of topicButtons) item.setAttribute('aria-pressed', String(item === button));
  grid.dataset.topic = id;
  grid.setAttribute('aria-label', button.textContent.trim());
  const cards = topics[id].map((word, index) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector('.label').textContent = word;
    card.dataset.length = word.length;
    if (id === 'colors' || id === 'shapes') drawConcept(card, id, word, index);
    card.setAttribute('aria-label', word);
    card.addEventListener('click', () => {
      if (id === 'animals') card.classList.toggle('alternate');
      speak(card, word);
    });
    warmUp('audio/' + word.toLowerCase() + '.mp3');
    return card;
  });
  grid.replaceChildren(...cards);
  for (const word of topics[id]) warmUp('effects/' + effectName(id, word) + '.mp3');
  if (id === 'animals') warmUp('effects/panda-sleep.mp3');
}

for (const button of topicButtons) button.addEventListener('click', () => chooseTopic(button));
chooseTopic(topicButtons[0]);

document.querySelector('.settings').addEventListener('click', () => {
  stopAudio();
  message.hidden = true;
  dialog.showModal();
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener('change', () => {
  speed = Number(dialog.querySelector('[name="rate"]:checked').value);
  applyPreferences();
  try {
    localStorage.setItem('tinytalk.rate', speed);
    for (const [key, input] of Object.entries(switches)) {
      localStorage.setItem('tinytalk.' + key, input.checked);
    }
  } catch { /* The settings still apply to this session. */ }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAudio();
});
window.addEventListener('pagehide', stopAudio);
