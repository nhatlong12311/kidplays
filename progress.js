// Store only lesson keys and a single counter on this device. A fruit and a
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
  let rounds=Number.isSafeInteger(saved?.rounds) && saved.rounds>0 ? saved.rounds : 0;
  function save() {
    try {
      localStorage.setItem(key,JSON.stringify({
        picked:[...pickedWords], heard:[...heard], independent:[...independent], practice:[...practice], rounds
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
  function answer(item, helped) {
    const id=idOf(item);
    practice.delete(id);
    if (helped) practice.add(id);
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
    const words=Array.from(practice,id=>{
      const {word,topic}=library.get(id);
      if (word!=='Orange') return word;
      return topic==='fruits'?'Orange (quả cam)':'Orange (màu cam)';
    });
    panel.querySelector('#practice-words').textContent=words.length
      ? 'Cùng ôn lại '+words.join(', ')+'.'
      : 'Khi bé cần gợi ý để tìm hình, từ đó sẽ xuất hiện ở đây.';
    panel.querySelector('#practice-again').hidden=!words.length;
    panel.querySelector('.storage-note').textContent=temporary
      ? 'Trình duyệt chỉ giữ tiến độ trong lần mở này.'
      : 'Tiến độ chỉ lưu trong trình duyệt này.';
  }
  return {pick, listen, answer, plan, display, finish() { rounds++; save(); }};
})();
