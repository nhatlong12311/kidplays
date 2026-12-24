// Keep picture IDs stable across translations, decks, animations and saved data.
const study = (() => {
  const selector = document.querySelector('#learn-language');
  const voice = document.querySelector('#vi-voice');
  const key = 'tinytalk.learn-language';
  const scripts = new Map();
  for (const [code,[name,native]] of Object.entries(studyLanguages)) {
    selector.add(new Option(name===native ? name : name+' · '+native,code));
  }
  try {
    const saved = localStorage.getItem(key);
    if (Object.keys(studyLanguages).includes(saved)) selector.value = saved;
  } catch {}
  selector.addEventListener('change', () => {
    try { localStorage.setItem(key,selector.value); } catch {}
  });

  const code = () => selector.value || 'en';
  const variant = () => code()==='vi' && voice.value==='north' ? 'vi-north' : code();
  const id = (topic,word) => (topic==='colors'?'color-':'')+wordSlug(word);
  function script() {
    if (!scripts.has(code())) scripts.set(code(),studyScript(code()));
    return scripts.get(code());
  }
  function text(key,english) {
    if (code()==='en') return english;
    const phrase = script()[key];
    if (!phrase) throw Error('Missing phrase '+code()+'/'+key);
    return phrase;
  }
  const label = (topic,word) => text(id(topic,word),word);
  function cue(key,original,english) {
    if (code()==='en') return {src:original,text:english,lang:'en-US'};
    const src = studyRecording(code(),key) ? 'packs/'+variant()+'/'+key+'.mp3' : null;
    return {src,text:text(key),lang:studyLanguages[code()][2]};
  }
  function word(topic,name) {
    const {voice:src,text,lang} = lessonAudio(topic,name);
    return {src,text,lang};
  }
  function number(n) {
    const id = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'][n];
    return cue(id,'talk/'+id+'.mp3',id);
  }
  function bookWord(id) {
    const key='story-word-'+id;
    const words=script();
    if (!words[key]) return cue(id);
    if (studyRecording(code(),key)) return cue(key);
    // Only reuse a recording for the same noun or a known shorter label.
    // The pond snail in Nàng tiên Ốc and the garden snail have different
    // names in Mandarin, Japanese and Korean despite sharing an English ID.
    const noun = {boat:'sailboat', 'heart-shape':'heart', tortoise:'turtle'}[id] || id;
    const shorter = ['bird','dog','turtle','rice'].includes(id);
    return cue(words[noun]===words[key] || shorter ? noun : key);
  }
  return {id, label, text, cue, word, number, bookWord,
    get code() { return code(); },
    get name() { return studyLanguages[code()][0]; },
    get variant() { return variant(); },
    get locale() { return studyLanguages[code()][2]; }
  };
})();

// The portable HTML includes the very same packs. Decode only the selected one.
const embeddedStudyPacks = {};
const studyAudio = (() => {
  let active;
  const retry=new Set();
  const status = document.querySelector('#learn-status');
  function note(message) {
    status.hidden = !message;
    status.textContent = message;
  }
  async function readPack(variant, signal) {
    let bytes;
    if (embeddedStudyPacks[variant]) {
      const raw = atob(embeddedStudyPacks[variant]);
      bytes = new Uint8Array(raw.length);
      for (let i=0; i<raw.length; i++) bytes[i] = raw.charCodeAt(i);
    } else {
      const response = await fetch('packs/'+variant+'.bin',{signal,cache:retry.has(variant)?'reload':'default'});
      if (!response.ok) throw Error('No voice pack');
      bytes = new Uint8Array(await response.arrayBuffer());
    }
    const start = 4 + new DataView(bytes.buffer).getUint32(0,true);
    const meta = JSON.parse(new TextDecoder().decode(bytes.subarray(4,start)));
    if (meta.variant!==variant) throw Error('Wrong voice pack');
    // A partially downloaded pack can have a valid index and a playable first
    // word. Reject it before exposing any URL, so the next tap can retry.
    const phrases=recordedStudyScript(variant.split('-')[0]);
    let end=0;
    for (const id of Object.keys(phrases)) {
      const [offset,length]=meta.index[id];
      if (offset!==end || !Number.isSafeInteger(length) || length<1) throw Error('Invalid clip');
      end+=length;
    }
    if (start+end!==bytes.length) throw Error('Incomplete voice pack');
    if (window.crypto?.subtle) {
      const data=new TextEncoder().encode(JSON.stringify(phrases));
      const hash=await crypto.subtle.digest('SHA-256',data);
      const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
      if (hex!==meta.script) throw Error('Outdated voice pack');
    }
    const recording = new Blob([bytes.subarray(start)]);
    return id => {
      const [offset,length] = meta.index[id];
      return URL.createObjectURL(recording.slice(offset,offset+length,'audio/mpeg'));
    };
  }
  function reset() {
    if (active?.variant===study.variant) return;
    note('');
    if (!active) return;
    active.controller.abort();
    for (const path of preparing.keys()) if (path.startsWith('packs/')) preparing.delete(path);
    for (const [path,url] of clips) {
      if (path.startsWith('packs/')) {
        URL.revokeObjectURL(url);
        clips.delete(path);
      }
    }
    active = null;
  }
  function prepare(path) {
    const [,variant,file] = path.split('/');
    if (variant!==study.variant) return;
    reset();
    if (!active) {
      note('Đang tải giọng đọc…');
      const controller = new AbortController();
      const pack = active = {variant,controller};
      const timer=setTimeout(()=>controller.abort(),45000);
      pack.loading = readPack(variant,controller.signal).then(get => {
        if (pack!==active) return;
        note('');
        retry.delete(variant);
        pack.get = get;
      }).catch(() => {
        if (pack!==active) return;
        retry.add(variant);
        note('Chưa tải được giọng đọc. Kết nối mạng và chạm nghe thử để tải lại.');
        active = null;
      }).finally(()=>clearTimeout(timer));
    }
    const pack = active;
    function ready() {
      if (pack!==active || clips.has(path)) return;
      clips.set(path,pack.get(file.slice(0,-4)));
    }
    if (pack.get) {
      try { ready(); } catch { note('Thiếu âm thanh. Thử tải lại trang nhé.'); }
      return;
    }
    const pending = pack.loading.then(ready).catch(() => {
      if (pack===active) note('Thiếu âm thanh. Thử tải lại trang nhé.');
    }).finally(() => {
      if (preparing.get(path)===pending) preparing.delete(path);
    });
    preparing.set(path,pending);
    return pending;
  }
  return {prepare,reset};
})();
