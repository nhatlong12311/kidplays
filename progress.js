// Use a topic and a word so Orange (fruit) and Orange (color) stay separate.
// Keep the original English key so an upgrade preserves existing reviews.
function createProgress(language) {
  const key='tinytalk.progress.v1'+(language==='en'?'':'.'+language);
  const library=new Map();
  const idOf=({topic,word})=>topic+'/'+word;
  for (const [topic,words] of Object.entries(lessonBank)) {
    for (const word of words) library.set(idOf({topic,word}),{topic,word});
  }
  let saved, temporary=false;
  try { saved=JSON.parse(localStorage.getItem(key)); } catch { temporary=true; }
  const restore=list=>new Set(Array.isArray(list) ? list.filter(id=>library.has(id)) : []);
  let dailyBatch=saved?.dailyBatch;
  const heard=restore(saved?.heard);
  const pickedWords=restore(saved?.picked);
  for (const id of heard) pickedWords.add(id);
  const independent=restore(saved?.independent);
  const practice=restore(saved?.practice);
  const latest=new Map(Object.entries(saved?.latest||{}).filter(([id,result])=>
    library.has(id) && ['solo','hint','miss'].includes(result)));
  let rounds=Number.isSafeInteger(saved?.rounds) && saved.rounds>0 ? saved.rounds : 0;
  // Local calendar days, independent of 23/25-hour daylight-saving days.
  function day() {
    const d=new Date();
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  }
  const schedule=new Map(Object.entries(saved?.schedule||{}).filter(([id,row])=>
    library.has(id) && row && Number.isInteger(row.step) && row.step>=0 && row.step<=3 &&
    (row.step===3 ? row.due===null : Number.isSafeInteger(row.due))));
  const animalBySlug=new Map(lessonBank.animals.map(word=>[wordSlug(word),'animals/'+word]));
  const album=restore(saved?.album);
  const known=new Set([...heard,...independent,...practice]);
  for (const id of known) {
    if (!schedule.has(id)) schedule.set(id,{step:0,due:day()+1});
    if (id.startsWith('animals/') && (heard.has(id)||independent.has(id))) album.add(id);
  }
  function dueList() {
    const today=day();
    const due=[...schedule].filter(([,row])=>row.due!==null && row.due<=today)
      .sort((a,b)=>a[1].due-b[1].due).map(([id])=>id);
    // Revisit explicit requests for help first, even within the same session.
    return Array.from(new Set([...practice,...due]));
  }
  function updateBadge() {
    const due=dueList().length>0;
    for (const tile of document.querySelectorAll('#open-today,#park-today')) tile.classList.toggle('due',due);
  }
  function collect(slug) {
    const id=animalBySlug.get(slug);
    if (id && !album.has(id)) { album.add(id); save(); }
  }
  function save() {
    updateBadge();
    try {
      localStorage.setItem(key,JSON.stringify({
        dailyBatch, schedule:Object.fromEntries(schedule), album:[...album],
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
    if (!schedule.has(id)) schedule.set(id,{step:0,due:day()+1});
    if (item.topic==='animals') album.add(id);
    if (!heard.has(id)) { heard.add(id); save(); }
  }
  // Keep an early exit after an incorrect tap distinct from a slow first answer.
  function missed(item) {
    const id=idOf(item);
    practice.add(id);
    latest.set(id,'miss');
    schedule.set(id,{step:0,due:day()+1});
    save();
  }
  function answer(item, result) {
    const id=idOf(item);
    practice.delete(id);
    latest.set(id,result);
    const today=day();
    const previous=schedule.get(id);
    if (result!=='solo') {
      practice.add(id);
      schedule.set(id,{step:0,due:today+1});
    } else {
      independent.add(id);
      if (!previous) schedule.set(id,{step:0,due:today+1});
      else if (previous.due!==null && previous.due<=today) {
        // +1, +2, +4 from the last successful review: days 1, 3 and 7.
        // One late or repeated session cannot skip multiple intervals.
        const step=previous.step+1;
        schedule.set(id,{step,due:step===3 ? null : today+2**step});
      }
    }
    if (item.topic==='animals') album.add(id);
    save();
  }
  function plan(daily=false) {
    const queue=daily ? dueList() : [...practice];
    if (!daily && !queue.length) return null;
    const targets=[];
    const take=id=>{
      const item=library.get(id);
      if (targets.length<3 && !targets.some(other=>other.word===item.word)) targets.push(item);
    };
    queue.forEach(take);
    const reviewCount=targets.length;
    // Returning after one tap should bring the child back to the same three
    // words. Practice and newly due words can always take priority.
    if (daily && dailyBatch?.date===day()) restore(dailyBatch.ids).forEach(take);
    const familiar=Array.from(new Set([...heard,...independent])).reverse();
    const anchor=targets[0]?.topic || library.get(familiar[0])?.topic || 'animals';
    // Prefer familiar alternatives in the same topic. Avoid filling a round
    // with unrelated new words when the child only needs to revisit one.
    const nearby=familiar.filter(id=>library.get(id).topic===anchor);
    const group=lessonBank[anchor].map(word=>anchor+'/'+word);
    const fresh=group.filter(id=>!schedule.has(id));
    if (daily && !queue.length && familiar.length) {
      // Keep completed reviews available, but offer new words first.
      fresh.forEach(take);
    }
    nearby.forEach(take);
    group.forEach(take);
    const pool=Array.from(new Set([...familiar,...group])).map(id=>library.get(id));
    if (daily) {
      dailyBatch={date:day(),ids:targets.map(idOf)};
      save();
    }
    return {targets,pool,reviewCount};
  }
  function animals() {
    return [...album].reverse().map(id=>library.get(id)).filter(item=>item.topic==='animals');
  }
  function display() {
    const panel=document.querySelector('#parent-progress');
    panel.querySelector('#parent-title').textContent='Góc bố mẹ · '+study.name;
    panel.querySelector('#picked-total').textContent='Đã chọn '+pickedWords.size+' từ ở thẻ học, nghe trọn '+heard.size+' từ.';
    panel.querySelector('#heard-total').textContent=heard.size;
    panel.querySelector('#found-total').textContent=independent.size;
    panel.querySelector('#round-total').textContent=rounds;
    const label=id=>{
      const {word,topic}=library.get(id);
      if (language!=='en' || word!=='Orange') return study.label(topic,word);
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
    const due=dueList();
    const next=[...schedule.values()].map(row=>row.due).filter(d=>d!==null && d>day());
    const count=[...schedule.values()].filter(row=>row.step===3).length;
    const reminder=due.length ? 'Có '+due.length+' từ nên ôn.' :
      next.length ? 'Lần ôn tiếp theo sau '+(Math.min(...next)-day())+' ngày.' : count ? 'Đã ôn xong các từ đến hạn.' : 'Chạm thẻ để bắt đầu.';
    panel.querySelector('#due-note').textContent=reminder+
      (count ? ' Đã hoàn thành ba lần ôn cho '+count+' từ.' : '');
    const words=Array.from(practice,label);
    panel.querySelector('#practice-words').textContent=words.length
      ? 'Cùng ôn lại '+words.join(', ')+'.'
      : 'Từ bé chọn nhầm hoặc cần gợi ý sẽ xuất hiện ở đây.';
    panel.querySelector('#practice-again').hidden=!words.length;
    panel.querySelector('.storage-note').textContent=temporary
      ? 'Trình duyệt chỉ giữ tiến độ trong lần mở này.'
      : 'Tiến độ chỉ lưu trong trình duyệt này.';
  }
  // Migrate previously heard words once so their first due date does not drift.
  if (known.size && !saved?.schedule) save();

  return {pick, listen, missed, answer, plan, display, collect, animals, updateBadge, finish() { rounds++; save(); }};
}
const progressByLanguage = new Map();
function selectProgress() {
  if (!progressByLanguage.has(study.code)) progressByLanguage.set(study.code,createProgress(study.code));
  const current = progressByLanguage.get(study.code);
  current.updateBadge();
  return current;
}
let learningProgress = selectProgress();
document.addEventListener('visibilitychange',()=>{if (!document.hidden) learningProgress.updateBadge();});
