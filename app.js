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
const coach = document.querySelector('#coach');
const switches = {words: labels, effects, motion, coach};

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
  document.body.classList.toggle('still-guides',!motion.checked || reduced.matches);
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

// Keep cycles across shuffles. The fruit and color named Orange are separate.
const lessonTurns = new Map();
function nextLessonAction(card, id, word) {
  const twoPoses = id === 'animals' && topics.animals.includes(word);
  if (grid.classList.contains('still')) {
    if (twoPoses) card.classList.toggle('alternate');
    return 0;
  }
  const key = id + '/' + word;
  const turn = lessonTurns.get(key) || 0;
  lessonTurns.set(key, (turn + 1) % 3);
  if (twoPoses) {
    // The rabbit uses its seated joints throughout. The panda only naps first.
    const alternate = turn === 0 || word === 'Rabbit' || (turn === 2 && word !== 'Panda');
    card.classList.toggle('alternate', alternate);
  }
  return turn;
}

function speak(card, word, audio, turn = 0) {
  const voiceOnly = !audio?.effects;
  stopAudio();
  message.hidden = true;
  const current = { card };
  playing = current;
  const animate = !voiceOnly && !grid.classList.contains('still');
  const actionSound = turn && actionSounds[grid.dataset.topic][word]?.[turn - 1];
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
    if (card.classList.contains('card')) completeWord({topic:grid.dataset.topic,word});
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
    speech.lang = audio?.lang || 'en-US';
    speech.rate = speed * 0.86;
    speech.onend = afterWord;
    speech.onerror = unavailable;
    window.speechSynthesis.speak(speech);
  }

  // Play the word first, synchronously inside the user gesture.
  void card.offsetWidth;
  card.classList.add('playing');
  player.src = clips.get(audio?.voice || 'audio/' + wordSlug(word) + '.mp3');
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

const level = document.querySelector('#level');
const levelNotes = {
  start:'4 thẻ lớn. Bé tìm hình trong 2 hoặc 3 lựa chọn.',
  auto:'8 thẻ. Tăng từ 3 lên 4 rồi 6 hình khi bé tự tìm đúng liên tiếp.',
  challenge:'8 thẻ. Mỗi vòng có 3, 4 rồi 6 hình. Vào Bé chơi để trộn các chủ đề.'
};
try {
  const saved = localStorage.getItem('tinytalk.level');
  if (Object.hasOwn(levelNotes,saved)) level.value = saved;
} catch { /* Use the default. */ }
const showLevel = () => document.querySelector('#level-note').textContent = levelNotes[level.value];
showLevel();
level.onchange = () => {
  showLevel();
  try { localStorage.setItem('tinytalk.level',level.value); } catch { /* Session only. */ }
  chooseTopic(activeTopic());
};

// A separate list per hand lets a child explore another topic and come back.
const recentCards = new Map();
let selectedWords, unfinished;
const picked = document.querySelector('#picked-words');
function showSelection() {
  const slots = [];
  // Keep the first choice on the left while the child fills the other slots.
  for (const word of selectedWords.slice().reverse()) {
    const slot = document.createElement('span');
    slot.className = 'pick';
    slot.dataset.word = wordSlug(word);
    slot.classList.toggle('complete', !unfinished.has(word));
    slot.append(gamePicture(grid.dataset.topic,word));
    slots.push(slot);
  }
  picked.hidden = !slots.length;
  while (slots.length < 3) {
    const empty = document.createElement('span');
    empty.className = 'pick vacant';
    slots.push(empty);
  }
  picked.replaceChildren(...slots);
  const button = document.querySelector('#play-set');
  button.setAttribute('aria-label','Chơi với bộ này'+(selectedWords.length ? ', '+selectedWords.slice().reverse().join(', ') : ''));
  button.classList.toggle('picked', !!selectedWords.length);
  button.classList.toggle('ready', selectedWords.length===3);
}
function completeWord(item) {
  learningProgress.listen(item);
  if (grid.dataset.topic===item.topic && unfinished.delete(item.word)) showSelection();
}
function lessonPlan() {
  const topic = grid.dataset.topic;
  const pool = Array.from(grid.children, card => ({topic, word:card.getAttribute('aria-label')}));
  const recent = selectedWords.map(word=>pool.find(item=>item.word===word));
  const targets = [...new Set([...recent,...pool])].slice(0,3);
  const pending = recent.filter(item=>unfinished.has(item.word)).reverse();
  return {pool, targets:shuffleLesson(targets), pending};
}

const saoLines = {
  today:'Hôm nay mình cùng ôn lại nhé!',
  together:'Con nói cùng mình nhé!',
  replay:'Con chạm vào loa để nghe lại nhé!',
  listen:'Mình nghe lại nhé!',
  hello:'Chào con! Chạm vào hình để nghe nhé!',
  play:'Giỏi lắm! Mình cùng tìm hình nhé!',
  again:'Con thử lại nhé!',
  bravo:'Hoan hô! Con được ba ngôi sao rồi!',
  review:'Chạm vào hình và nói cùng mình nhé!'
};
function saoLine(id) {
  return {src:'voice/sao-'+id+'.mp3',text:saoLines[id],lang:'vi-VN'};
}
for (const id of Object.keys(saoLines)) warmUp(saoLine(id).src);
const lessonGuide = document.querySelector('#lesson-guide');
function guideLesson() {
  showSelection();
  const ready=selectedWords.length===3;
  lessonGuide.querySelector('span').textContent=ready?'Cùng tìm hình nhé!':'Chạm vào hình nhé!';
  lessonGuide.classList.toggle('ready',ready);
}
lessonGuide.onclick=()=>{
  const ready=selectedWords.length===3;
  const cue=saoLine(ready?'play':'hello');
  if (coach.checked) speak(lessonGuide,cue.text,{voice:cue.src,lang:cue.lang});
  const target=ready?document.querySelector('#play-set'):grid.querySelector('.card:not(.heard)');
  if (!grid.classList.contains('still')) target?.animate?.(
    [{scale:'1'},{scale:'1.06'},{scale:'1'}],{duration:520,iterations:2});
};

const previousSet = document.querySelector('#previous-set');
function chooseTopic(button, action = 'resume') {
  const id = button.dataset.topic;
  stopAudio();
  message.hidden = true;
  for (const item of topicButtons) item.setAttribute('aria-pressed', String(item === button));
  grid.dataset.topic = id;
  grid.setAttribute('aria-label', button.textContent.trim());
  const deck = nextLesson(id, action, level.value === 'start' ? 4 : 8);
  grid.classList.toggle('four',deck.last.length === 4);
  const key = id + ':' + deck.last.join(',');
  if (!recentCards.has(key)) recentCards.set(key,{selected:[],unfinished:new Set()});
  ({selected:selectedWords,unfinished} = recentCards.get(key));
  if (recentCards.size > 32) recentCards.delete(recentCards.keys().next().value);
  guideLesson();
  previousSet.hidden = !deck.previous.length;
  const cards = deck.last.map((word, index) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector('.label').textContent = word;
    card.dataset.length = Math.min(word.length, 11);
    drawLessonCard(card, id, word, index);
    card.setAttribute('aria-label', word);
    const audio = lessonAudio(id, word);
    card.classList.toggle('heard',selectedWords.includes(word));
    card.addEventListener('click', () => {
      learningProgress.pick({topic:id,word});
      unfinished.add(word);
      const at = selectedWords.indexOf(word);
      if (at >= 0) selectedWords.splice(at,1);
      selectedWords.unshift(word);
      selectedWords.length = Math.min(3,selectedWords.length);
      for (const tile of grid.children) tile.classList.toggle('heard',selectedWords.includes(tile.getAttribute('aria-label')));
      guideLesson();
      const turn = nextLessonAction(card, id, word);
      speak(card, word, audio, turn);
    });
    warmUp(audio.voice);
    audio.effects.forEach(warmUp);
    return card;
  });
  grid.replaceChildren(...cards);
}

for (const button of topicButtons) button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') !== 'true') chooseTopic(button);
});
const activeTopic = () => document.querySelector('.topic[aria-pressed=true]');
previousSet.onclick = () => chooseTopic(activeTopic(), 'previous');
const changeSet = document.querySelector('#change-set');
changeSet.addEventListener('click', () => {
  chooseTopic(activeTopic(), 'next');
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
  learningProgress.display();
  dialog.showModal();
  dialog.scrollTop = 0;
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

// Keep the browser Back gesture in sync with the on-screen arrows. A local
// file or private window may decline pushState, so arrows also work in memory.
const screens = (() => {
  const stack = [];
  let useHistory = true;
  const state = () => ({tinyTalkDepth: stack.length});
  try { history.replaceState(state(), ''); } catch { useHistory = false; }
  let onRoot;
  function leaveTo(depth) {
    while (stack.length > depth) stack.pop()();
    if (!stack.length && onRoot) {
      const done=onRoot;
      onRoot=null;
      done();
    }
  }
  window.addEventListener('popstate', e => {
    if (!useHistory) return;
    leaveTo(Math.max(0, e.state?.tinyTalkDepth || 0));
  });
  function enter(leave) {
    stack.push(leave);
    if (useHistory) {
      try { history.pushState(state(), ''); } catch { useHistory = false; }
    }
  }
  function back(count = 1) {
    const steps = Math.min(count, stack.length);
    if (!steps) return;
    if (useHistory) history.go(-steps);
    else leaveTo(stack.length - steps);
  }
  function home(done) {
    if (!stack.length) return done?.();
    onRoot=done;
    back(stack.length);
  }
  return {enter, back, home};
})();
