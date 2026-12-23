// Keep progress on this device. A fruit and a
// color may share a label, so always index words by topic as well as name.
const learningProgress = (() => {
  const key='tinytalk.progress.v1';
  const library=new Map();
  const idOf=({topic,word})=>topic+'/'+word;
  for (const [topic,words] of Object.entries(lessonBank)) {
    for (const word of words) library.set(idOf({topic,word}),{topic,word});
  }
  let saved, temporary=false;
  try { saved=JSON.parse(localStorage.getItem(key)); } catch { temporary=true; }
  const restore=list=>new Set(Array.isArray(list) ? list.filter(id=>library.has(id)) : []);
  const heard=restore(saved?.heard);
  const pickedWords=restore(saved?.picked);
  for (const id of heard) pickedWords.add(id);
  const independent=restore(saved?.independent);
  const practice=restore(saved?.practice);
  const latest=new Map(Object.entries(saved?.latest||{}).filter(([id,result])=>
    library.has(id) && ['solo','hint','miss'].includes(result)));
  let rounds=Number.isSafeInteger(saved?.rounds) && saved.rounds>0 ? saved.rounds : 0;
  function save() {
    try {
      localStorage.setItem(key,JSON.stringify({
        latest:Object.fromEntries(latest), picked:[...pickedWords], heard:[...heard], independent:[...independent], practice:[...practice], rounds
      }));
      temporary=false;
    } catch { temporary=true; }
  }
  function pick(item) {
    const id=idOf(item);
    if (!pickedWords.has(id)) { pickedWords.add(id); save(); }
  }
  function listen(item) {
    const id=idOf(item);
    pickedWords.add(id);
    if (!heard.has(id)) { heard.add(id); save(); }
  }
  // Keep an early exit after an incorrect tap distinct from a slow first answer.
  function missed(item) {
    const id=idOf(item);
    practice.add(id);
    latest.set(id,'miss');
    save();
  }
  function answer(item, result) {
    const id=idOf(item);
    practice.delete(id);
    latest.set(id,result);
    if (result!=='solo') practice.add(id);
    else independent.add(id);
    save();
  }
  function plan() {
    const targets=[];
    for (const id of practice) {
      const item=library.get(id);
      if (!targets.some(other=>other.word===item.word)) targets.push(item);
      if (targets.length===3) break;
    }
    if (!targets.length) return null;
    const pool=Array.from(library.values()).filter(candidate=>candidate.topic===targets[0].topic);
    for (const item of pool) {
      if (targets.length===3) break;
      if (!targets.some(other=>other.word===item.word)) targets.push(item);
    }
    return {targets,pool};
  }
  function display() {
    const panel=document.querySelector('#parent-progress');
    panel.querySelector('#picked-total').textContent='Đã chọn '+pickedWords.size+' từ ở thẻ học, nghe trọn '+heard.size+' từ.';
    panel.querySelector('#heard-total').textContent=heard.size;
    panel.querySelector('#found-total').textContent=independent.size;
    panel.querySelector('#round-total').textContent=rounds;
    const label=id=>{
      const {word,topic}=library.get(id);
      if (word!=='Orange') return word;
      return topic==='fruits'?'Orange (quả cam)':'Orange (màu cam)';
    };
    const results=panel.querySelector('#recent-results');
    results.hidden=!latest.size;
    const list=panel.querySelector('#word-results');
    list.replaceChildren();
    for (const [code,title] of [['solo','Tự tìm đúng'],['hint','Đúng sau gợi ý'],['miss','Đã chọn nhầm']]) {
      const items=Array.from(latest).filter(([,value])=>value===code).map(([id])=>label(id));
      const row=document.createElement('p');
      const head=document.createElement('b');
      head.textContent=title+' ('+items.length+')';
      row.append(head);
      if (items.length) row.append(document.createElement('br'),items.join(', '));
      list.append(row);
    }
    const words=Array.from(practice,label);
    panel.querySelector('#practice-words').textContent=words.length
      ? 'Cùng ôn lại '+words.join(', ')+'.'
      : 'Từ bé chọn nhầm hoặc cần gợi ý sẽ xuất hiện ở đây.';
    panel.querySelector('#practice-again').hidden=!words.length;
    panel.querySelector('.storage-note').textContent=temporary
      ? 'Trình duyệt chỉ giữ tiến độ trong lần mở này.'
      : 'Tiến độ chỉ lưu trong trình duyệt này.';
  }
  return {pick, listen, missed, answer, plan, display, finish() { rounds++; save(); }};
})();
