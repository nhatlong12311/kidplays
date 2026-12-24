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
const switches = {words: labels, effects, coach};
// iPadOS can identify as a Mac when Safari requests the desktop website.
// Keep the iPad default separate from the family's saved switch position.
const isIPad = /\biPad\b/i.test(navigator.userAgent) || navigator.platform === 'iPad' ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let motionChoice = 'auto';

let speed = 1;
try {
  motionChoice = localStorage.getItem('tinytalk.motion') || 'auto';
  if (localStorage.getItem('tinytalk.rate') === '0.8') speed = 0.8;
  for (const [key, input] of Object.entries(switches)) {
    input.checked = localStorage.getItem('tinytalk.' + key) !== 'false';
  }
} catch { /* Private browsers can disable storage. */ }
for (const radio of rates) radio.checked = Number(radio.value) === speed;

function applyPreferences() {
  grid.classList.toggle('pictures-only', !labels.checked);
  grid.classList.toggle('still', !motion.checked);
  document.body.classList.toggle('still-guides', !motion.checked);
  const note = document.querySelector('#motion-note');
  note.hidden = motion.checked && !reduced.matches;
  note.textContent = motion.checked
    ? 'Đã bật hiệu ứng riêng cho TinyTalk. Cài đặt của thiết bị vẫn giữ nguyên.'
    : reduced.matches ? 'Thiết bị đang giảm chuyển động. Bật công tắc ở đây để xem hiệu ứng trong TinyTalk.'
    : 'Bật công tắc để xem hình chuyển động khi bé chạm.';
  document.querySelector('#motion-demo').hidden = !motion.checked;
}
function syncMotionChoice() {
  motion.checked = motionChoice !== 'false' && (isIPad || !reduced.matches || motionChoice === 'always');
  applyPreferences();
}
syncMotionChoice();
reduced.addEventListener('change', () => {
  stopAudio();
  syncMotionChoice();
});

// Reuse the element that received the tap so iPadOS can play the next clip.
const player = new Audio();
let playerStarted = false;
player.addEventListener('playing', () => { playerStarted = true; });
// Keep a stalled file from blocking a turn, without clipping longer stories
// when a family uses slow playback.
function playbackLimit() {
  const seconds = player.duration / player.playbackRate;
  return Number.isFinite(seconds) ? Math.max(5400, seconds * 1000 + 1800) : 12000;
}
// WebKit can hang on a second src assignment while the previous decoder is
// still starting. Pause immediately and keep just the newest tap until the
// old resource has data. The first play stays inside the iOS user gesture.
const queuedMedia = new WeakMap();
function pauseMedia(media) {
  queuedMedia.get(media)?.();
  media.pause();
}
function startMedia(media, start) {
  queuedMedia.get(media)?.();
  if (!media.hasAttribute('src') || media.readyState >= 2 || media.error) return start();
  function cancel() {
    clearTimeout(timer);
    media.removeEventListener('loadeddata', resume);
    media.removeEventListener('error', resume);
    queuedMedia.delete(media);
  }
  function resume() {
    cancel();
    start();
  }
  // A cancelled remote request may never fire loadeddata.
  const timer = setTimeout(resume, 1500);
  queuedMedia.set(media, cancel);
  media.addEventListener('loadeddata', resume);
  media.addEventListener('error', resume);
}

const clips = new Map();
const preparing = new Map();
let playing = null;
let noticeTimer;

function warmUp(path) {
  if (clips.has(path) || preparing.has(path)) return preparing.get(path);
  if (path.startsWith('packs/')) return studyAudio.prepare(path);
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

// Some Safari media requests need byte ranges. If the first tap used the
// original URL before warmUp finished, retry the local copy once. Replacing
// onerror cancels a pending retry when the child switches cards or screens.
function playRecording(path, rate, fallback, started) {
  function attempt(src) {
    let failed = false;
    async function unavailable() {
      if (failed || player.onerror !== unavailable) return;
      failed = true;
      if (src === path) {
        await preparing.get(path);
        if (player.onerror !== unavailable) return;
        const local = clips.get(path);
        if (local && local !== path) return attempt(local);
      }
      player.onerror = null;
      fallback();
    }
    player.src = src;
    player.defaultPlaybackRate = player.playbackRate = rate;
    player.onerror = unavailable;
    player.play().then(started, unavailable);
  }
  // A pack might still be fetching on the very first tap. Unlock this same
  // iOS media element in the gesture. Never treat the silent clip as a word.
  if (path.startsWith('packs/') && !clips.has(path)) {
    const pending = warmUp(path);
    if (clips.has(path)) return attempt(clips.get(path));
    const {onended,onplaying} = player;
    const waiting = () => {};
    player.onended = player.onplaying = null;
    player.onerror = waiting;
    if (!playerStarted) {
      player.src = 'data:audio/wav;base64,UklGRiQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQABAACA' +
        'gICA'.repeat(85);
      player.play().catch(()=>{});
    }
    Promise.resolve(pending).then(() => {
      if (player.onerror!==waiting) return;
      player.pause();
      player.onended = onended;
      player.onplaying = onplaying;
      player.onerror = null;
      if (clips.has(path)) attempt(clips.get(path));
      else fallback();
    });
    return;
  }
  attempt(clips.get(path) || path);
}

function stopAudio() {
  if (!playing) return;
  const last = playing;
  playing = null;
  clearTimeout(last.timer);
  player.onended = player.onerror = null;
  pauseMedia(player);
  if (last.speech) window.speechSynthesis.cancel();
  last.endMotion?.();
  last.card.classList.remove('playing');
  if (last.card===sampleWord) {
    sampleWord.setAttribute('aria-pressed','false');
    sampleWord.querySelector('.sample-action span').textContent='Nghe thử';
  }
  if (last.card===sampleGuide) {
    sampleGuide.setAttribute('aria-pressed','false');
    sampleGuide.querySelector('span').textContent='Nghe thử lời dẫn';
  }
}

// Keep cycles across shuffles. The fruit and color named Orange are separate.
const lessonTurns = new Map();
function nextLessonAction(card, id, word, turns = lessonTurns) {
  const twoPoses = id === 'animals' && topics.animals.includes(word);
  if (grid.classList.contains('still')) {
    if (twoPoses) card.classList.toggle('alternate');
    return 0;
  }
  const key = id + '/' + word;
  const turn = turns.get(key) || 0;
  turns.set(key, (turn + 1) % 3);
  if (twoPoses) {
    // The rabbit uses its seated joints throughout. The panda only naps first.
    const alternate = turn === 0 || word === 'Rabbit' || (turn === 2 && word !== 'Panda');
    card.classList.toggle('alternate', alternate);
  }
  return turn;
}

// Reuse the same three reactions on pictures outside the deck. A preview
// must never advance the lesson's cycle or count as a word heard.
const previewTurns = new Map();
let endPreview;
function stopPreview() {
  endPreview?.();
  endPreview = null;
}
function previewPicture(picture) {
  stopPreview();
  if (!motion.checked || !picture) return;
  const {topic,item} = picture.dataset;
  const turn = nextLessonAction(picture,topic,item,previewTurns);
  endPreview = showAction(picture,item,1800,stopPreview,turn);
}
const demo = document.querySelector('#motion-demo');
const demoRabbit = gamePicture('animals','Rabbit');
demo.prepend(demoRabbit);
demo.onclick = () => previewPicture(demoRabbit);
motion.addEventListener('change',stopPreview);
reduced.addEventListener('change',stopPreview);
dialog.addEventListener('close',stopPreview);
document.addEventListener('visibilitychange',()=>{ if (document.hidden) stopPreview(); });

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
    player.onended = player.onerror = null;
    pauseMedia(player);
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
    startMedia(player, () => {
      if (playing !== current) return;
      player.onended = () => { if (player.ended) finishAudio(); };
      // Skip a missing or stalled effect without blocking the next word.
      current.timer = setTimeout(finishAudio, 3500);
      playRecording(actionSound || audio.effects[index], 1, finishAudio);
    });
  }

  function useDeviceVoice() {
    if (playing !== current || current.speech) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return unavailable();
    player.onended = player.onerror = null;
    const speech = new SpeechSynthesisUtterance(audio?.text || word);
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
  const path = audio?.voice || 'audio/' + wordSlug(word) + '.mp3';
  startMedia(player, () => {
    if (playing !== current) return;
    player.onended = () => { if (player.ended) afterWord(); };
    current.timer = setTimeout(unavailable, 8500);
    playRecording(path, speed, useDeviceVoice, () => {
      if (playing !== current || current.audioDone) return;
      clearTimeout(current.timer);
      current.timer = setTimeout(unavailable, playbackLimit());
    });
  });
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
  if (Object.keys(levelNotes).includes(saved)) level.value = saved;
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
  button.setAttribute('aria-label','Chơi với bộ này'+(selectedWords.length ? ', '+selectedWords.slice().reverse().map(word=>study.label(grid.dataset.topic,word)).join(', ') : ''));
  button.classList.toggle('picked', !!selectedWords.length);
  button.classList.toggle('ready', selectedWords.length===3);
}
function completeWord(item) {
  learningProgress.listen(item);
  if (grid.dataset.topic===item.topic && unfinished.delete(item.word)) showSelection();
}
function lessonPlan() {
  const topic = grid.dataset.topic;
  const pool = Array.from(grid.children, card => ({topic, word:card.dataset.item}));
  const recent = selectedWords.map(word=>pool.find(item=>item.word===word));
  const targets = [...new Set([...recent,...pool])].slice(0,3);
  const pending = recent.filter(item=>unfinished.has(item.word)).reverse();
  return {pool, targets:shuffleLesson(targets), pending};
}

// The saved voice also applies to the Vietnamese tracks in story mode.
const sampleWord = document.querySelector('#learn-sample');
sampleWord.querySelector('.sample-picture').append(gamePicture('animals','Cat'));
function prepareStudy() {
  studyAudio.reset();
  const word = study.word('animals','Cat');
  const title = sampleWord.querySelector('strong');
  title.textContent = word.text;
  title.lang = study.code;
  document.querySelector('#learn-note').textContent =
    'Áp dụng cho thẻ từ, số đếm và câu hỏi khi chơi. Mỗi tiếng có lịch ôn riêng.' +
    (['vi','en'].includes(study.code)?'':' Khi đọc song ngữ, một số đoạn chỉ có lời dịch bên cạnh bản kể tiếng Việt.');
  const front = document.querySelector('#park-learn');
  front.dataset.language = study.code==='en' ? '' : studyLanguages[study.code][1];
  front.setAttribute('aria-label','Bé học · '+study.name);
  warmUp(word.src);
}
prepareStudy();
sampleWord.onclick=()=>{
  if (playing?.card===sampleWord) return stopAudio();
  const cue=study.word('animals','Cat');
  sampleWord.setAttribute('aria-pressed','true');
  sampleWord.querySelector('.sample-action span').textContent='Dừng';
  speak(sampleWord,cue.text,{voice:cue.src,lang:cue.lang});
};
const sampleGuide = document.querySelector('#guide-sample');
function prepareGuides() {
  for (const key of Object.keys(guideLines)) {
    if (key.startsWith('sao-') || ['park-hello','park-think','park-math','park-pet','park-books'].includes(key))
      warmUp(narrator.line(key).src);
  }
}
prepareGuides();
sampleGuide.onclick=()=>{
  if (playing?.card===sampleGuide) return stopAudio();
  const example=parkLine('hello');
  sampleGuide.setAttribute('aria-pressed','true');
  sampleGuide.querySelector('span').textContent='Dừng nghe thử';
  speak(sampleGuide,example.text,{voice:example.src,lang:example.lang});
};
dialog.addEventListener('close',()=>{
  if (playing?.card===sampleGuide || playing?.card===sampleWord) stopAudio();
});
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
  speak(lessonGuide,cue.text,{voice:cue.src,lang:cue.lang});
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
  const key = study.code + ':' + id + ':' + deck.last.join(',');
  if (!recentCards.has(key)) recentCards.set(key,{selected:[],unfinished:new Set()});
  ({selected:selectedWords,unfinished} = recentCards.get(key));
  if (recentCards.size > 32) recentCards.delete(recentCards.keys().next().value);
  guideLesson();
  previousSet.hidden = !deck.previous.length;
  const cards = deck.last.map((word, index) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    const audio = lessonAudio(id, word);
    card.lang = study.code;
    card.dataset.item = word;
    card.querySelector('.label').textContent = audio.text;
    const width = audio.text.length * (['zh','ja','ko'].includes(study.code) ? 1.8 : 1);
    card.dataset.length = Math.min(Math.ceil(width),11);
    card.classList.toggle('long-label',width>13);
    drawLessonCard(card, id, word, index);
    card.setAttribute('aria-label', audio.text);
    card.classList.toggle('heard',selectedWords.includes(word));
    card.addEventListener('click', () => {
      learningProgress.pick({topic:id,word});
      unfinished.add(word);
      const at = selectedWords.indexOf(word);
      if (at >= 0) selectedWords.splice(at,1);
      selectedWords.unshift(word);
      selectedWords.length = Math.min(3,selectedWords.length);
      for (const tile of grid.children) tile.classList.toggle('heard',selectedWords.includes(tile.dataset.item));
      guideLesson();
      const turn = nextLessonAction(card, id, word);
      speak(card, word, audio, turn);
    });
    warmUp(audio.voice);
    // The first tap may be "Chơi với bộ này", before any word is played.
    warmUp(findRecording(id,word));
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
dialog.addEventListener('change', event => {
  if (playing?.card===sampleGuide || playing?.card===sampleWord) stopAudio();
  if (event.target.id==='learn-language' || (event.target.id==='vi-voice' && study.code==='vi')) {
    prepareStudy();
    learningProgress = selectProgress();
    chooseTopic(activeTopic());
    learningProgress.display();
  }
  if (event.target.matches('#guide-language,#vi-voice')) prepareGuides();
  if (event.target === motion) {
    motionChoice = motion.checked ? (reduced.matches ? 'always' : 'auto') : 'false';
    try { localStorage.setItem('tinytalk.motion', motionChoice); } catch {}
  }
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

// A finger or Pencil can disappear mid-stroke on rotation, Split View or
// app switching. Release the original pointer before accepting another tap.
function holdPointer(event, cancel, move, up) {
  const {currentTarget:target, pointerId:id} = event;
  // Safari can decline capture. Keep following this one finger even when
  // the picture moves away from it, and process the release exactly once.
  let owner=window;
  try {
    target.setPointerCapture(id);
    if (target.hasPointerCapture(id)) owner=target;
  } catch { /* Use the window listeners for this gesture. */ }
  function route(e) {
    if (e.pointerId!==id) return;
    if (!target.isConnected) return cancel();
    if (e.type==='pointermove') move(e);
    else if (e.type==='pointerup') up(e);
    else cancel();
  }
  const events=['pointermove','pointerup','pointercancel'];
  for (const type of events) owner.addEventListener(type,route,true);
  target.addEventListener('lostpointercapture',route);
  const interrupts = ['blur','resize','pagehide'];
  for (const type of interrupts) window.addEventListener(type,cancel);
  document.addEventListener('visibilitychange',cancel);
  return () => {
    for (const type of events) owner.removeEventListener(type,route,true);
    target.removeEventListener('lostpointercapture',route);
    for (const type of interrupts) window.removeEventListener(type,cancel);
    document.removeEventListener('visibilitychange',cancel);
    try {
      if (target.hasPointerCapture?.(id)) target.releasePointerCapture(id);
    } catch { /* The OS may already have released this pointer. */ }
  };
}

// Keep the browser Back gesture in sync with the on-screen arrows. A local
// file or private window may decline pushState, so arrows also work in memory.
const screens = (() => {
  const stack = [];
  const session = Date.now();
  let useHistory = true, position = 0, pending, onRoot;
  const state = () => ({tinyTalkDepth: stack.length, session, position});
  try { history.replaceState(state(), ''); } catch { useHistory = false; }
  function leaveTo(depth) {
    clearTimeout(pending);
    pending = null;
    while (stack.length > depth) stack.pop().leave();
    if (!stack.length && onRoot) {
      const done = onRoot;
      onRoot = null;
      done();
    }
  }
  window.addEventListener('popstate', e => {
    if (!useHistory) return;
    const here = e.state?.session === session ? e.state : null;
    position = here?.position || 0;
    leaveTo(here?.tinyTalkDepth || 0);
  });
  function enter(leave) {
    stack.push({leave, position});
    if (useHistory) {
      position++;
      try { history.pushState(state(), ''); } catch { useHistory = false; }
    }
  }
  function back(count = 1) {
    // Two taps on the arrow before popstate must not skip the menu entirely.
    if (pending || !stack.length) return;
    const depth = Math.max(0, stack.length - count);
    const delta = stack[depth].position - position;
    if (!useHistory || delta >= 0) return leaveTo(depth);
    function fallback() {
      useHistory = false;
      leaveTo(depth);
    }
    // Safari can silently ignore rapid history changes. Keep the arrows usable.
    pending = setTimeout(fallback, 850);
    try { history.go(delta); } catch { fallback(); }
  }
  function home(done) {
    if (!stack.length) return done?.();
    if (pending) return;
    onRoot = done;
    back(stack.length);
  }
  return {enter, back, home};
})();
