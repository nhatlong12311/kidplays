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
  last.card.classList.remove('playing');
}

// Keep a separate place in each animal's cycle, even across shuffled boards.
// A fresh visit starts with the original greeting. Games have their own cues.
const animalTurns = new Map();
function nextAnimalAction(card, word) {
  if (grid.classList.contains('still')) {
    if (topics.animals.includes(word)) card.classList.toggle('alternate');
    return 0;
  }
  const turn = animalTurns.get(word) || 0;
  animalTurns.set(word, (turn + 1) % 3);
  if (topics.animals.includes(word)) {
    // The rabbit uses its seated joints throughout. The panda only naps first.
    const alternate = turn === 0 || word === 'Rabbit' || (turn === 2 && word !== 'Panda');
    card.classList.toggle('alternate', alternate);
  }
  return turn;
}

function speak(card, word, audio, turn = 0) {
  const voiceOnly = !audio;
  stopAudio();
  message.hidden = true;
  const current = { card };
  playing = current;
  const animate = !voiceOnly && !grid.classList.contains('still');
  const actionSound = turn && animalSounds[word]?.[turn - 1];
  if (actionSound) warmUp(actionSound);

  // Short recordings must not cut off a gesture. A new tap still cancels both.
  function finishAudio() {
    if (playing !== current) return;
    clearTimeout(current.timer);
    player.onended = null;
    player.pause();
    current.audioDone = true;
    if (!current.endMotion) stopAudio();
  }
  function unavailable() {
    if (playing !== current) return;
    finishAudio();
    message.textContent = 'Chưa phát được âm thanh. Bạn thử chạm lại nhé!';
    message.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => message.hidden = true, 3500);
  }

  function afterWord() {
    if (playing !== current) return;
    clearTimeout(current.timer);
    current.speech = null;
    if (voiceOnly || !effects.checked) return finishAudio();

    const index = word === 'Panda' ? Number(card.classList.contains('alternate')) : audio.next || 0;
    audio.next = (index + 1) % audio.effects.length;
    player.src = clips.get(actionSound || audio.effects[index]);
    player.defaultPlaybackRate = player.playbackRate = 1;
    player.onended = () => { if (player.ended) finishAudio(); };
    // Skip a missing or stalled effect without blocking the next word.
    current.timer = setTimeout(finishAudio, 3500);
    player.play().catch(finishAudio);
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
  player.src = clips.get(voiceOnly ? 'audio/' + wordSlug(word) + '.mp3' : audio.voice);
  player.defaultPlaybackRate = player.playbackRate = speed;
  player.onended = () => { if (player.ended) afterWord(); };
  current.timer = setTimeout(unavailable, 6000);
  player.play().catch(useDeviceVoice);
  if (animate) {
    const duration = (word === 'Rabbit' ? 2100 : turn ? 2000 : 1650) / speed;
    current.endMotion = showAction(card, word, duration, () => {
      if (playing !== current) return;
      current.endMotion();
      current.endMotion = null;
      if (current.audioDone) stopAudio();
    }, turn);
  }
}

function chooseTopic(button) {
  const id = button.dataset.topic;
  stopAudio();
  message.hidden = true;
  for (const item of topicButtons) item.setAttribute('aria-pressed', String(item === button));
  grid.dataset.topic = id;
  grid.setAttribute('aria-label', button.textContent.trim());
  const cards = nextLesson(id).map((word, index) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector('.label').textContent = word;
    card.dataset.length = Math.min(word.length, 11);
    drawLessonCard(card, id, word, index);
    card.setAttribute('aria-label', word);
    const audio = lessonAudio(id, word);
    card.addEventListener('click', () => {
      const turn = id === 'animals' ? nextAnimalAction(card, word) : 0;
      speak(card, word, audio, turn);
    });
    warmUp(audio.voice);
    audio.effects.forEach(warmUp);
    return card;
  });
  grid.replaceChildren(...cards);
}

for (const button of topicButtons) button.addEventListener('click', () => chooseTopic(button));
const changeSet = document.querySelector('#change-set');
changeSet.addEventListener('click', () => {
  chooseTopic(document.querySelector('.topic[aria-pressed="true"]'));
  if (!grid.classList.contains('still')) {
    changeSet.querySelector('svg').animate?.(
      [{transform:'rotate(-15deg)'}, {transform:'rotate(370deg)'}, {transform:'rotate(360deg)'}],
      {duration: 410, easing:'ease-out'}
    );
  }
});
chooseTopic(topicButtons[0]);

const sources = document.querySelector('#lesson-sources');
sources.parentElement.addEventListener('toggle', async () => {
  if (!sources.parentElement.open || sources.textContent) return;
  try {
    const response = await fetch('effects/credits.txt');
    if (!response.ok) throw Error();
    sources.textContent = await response.text();
  } catch {
    sources.textContent = 'Xem nguồn âm thanh trong tệp effects/credits.txt.';
  }
});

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
