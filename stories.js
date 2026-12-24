// Keep progress for each book even when the reader leaves halfway through a count.
const storyMemory=(()=>{
  const key='tinytalk.stories.v1';
  let saved;
  try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
  // The page and tap progress belong to the picture book. The reading
  // preference belongs to the selected study language.
  const modes={};
  for (const code of Object.keys(studyLanguages)) {
    const savedMode=code==='en' ? saved?.language : saved?.modes?.[code];
    const second=code==='vi'?'en':code;
    modes[code]=['both','vi','en',second].includes(savedMode)?savedMode:code==='vi'?'vi':'both';
  }
  const state={
    modes,
    language:modes.en,
    shelf:Object.keys(storyShelves).includes(saved?.shelf)?saved.shelf:'originals'
  };
  for (const [id,book] of Object.entries(pictureBooks)) {
    const before=saved?.[id];
    const found=book.pages.map(({spots},i)=>{
      const order=before?.found?.[i];
      if (!Array.isArray(order)) return [];
      return [...new Set(order.filter(n=>Number.isInteger(n)&&n>=0&&n<spots.length))];
    });
    const page=before?.page;
    state[id]={page:Number.isInteger(page)&&page>=0&&page<book.pages.length?page:0,done:before?.done===true,found};
  }
  const save=()=>{try {localStorage.setItem(key,JSON.stringify(state));} catch {}};
  return {state,save,
    get second(){return study.code==='vi'?'en':study.code;},
    get spoken(){
      const lang=this.second;
      return lang==='en' || storyShelves[state.shelf].books.every(id=>storyRecordings[lang]?.[id]===true) ? lang : 'en';
    },
    get mode(){
      const saved=modes[study.code];
      return saved==='vi' || saved===this.spoken ? saved : 'both';
    },
    set mode(value) {
      modes[study.code]=value;
      if (study.code==='en') state.language=value;
      save();
    }
  };
})();

function storyTrack(id,index,lang,task=false) {
  const key=id+'-'+index+(task?'-ask':'');
  if (lang!=='vi' && lang!=='en') return study.cue('story-'+key);
  const text=pictureBooks[id].pages[index][lang][Number(task)];
  return narrator.clip('park-'+key+'-'+lang,text,lang);
}

function languagePicker(ui,onChange) {
  const {make,button}=ui;
  const {second,spoken}=storyMemory;
  const pair=spoken===second?'Song ngữ':'Việt + '+studyLanguages[second][1];
  const row=make('div','story-language');
  row.setAttribute('role','group');
  row.setAttribute('aria-label','Ngôn ngữ kể chuyện');
  for (const [id,name] of [['vi',guideLanguages.vi.label],['both',pair],[spoken,studyLanguages[spoken][1]]]) {
    const item=button('',name,()=>{
      storyMemory.mode=id;
      for (const other of row.children) other.setAttribute('aria-pressed',String(other===item));
      onChange();
    });
    item.dataset.lang=id;
    if (id==='both') item.setAttribute('aria-label','Song ngữ · Tiếng Việt và '+studyLanguages[second][0]);
    item.textContent=name;
    item.lang=id==='both'?'vi':id;
    item.setAttribute('aria-pressed',String(id===storyMemory.mode));
    row.append(item);
  }
  return row;
}

function storyShelf(ui) {
  const {body,make,button,listen,tell,open}=ui;
  const {state,save}=storyMemory;
  const library=make('div','library');
  const categories=make('div','book-groups');
  categories.setAttribute('role','group');
  categories.setAttribute('aria-label','Thể loại truyện');
  const shelf=make('div','book-shelf');
  for (const [key,{name,books}] of Object.entries(storyShelves)) {
    const tab=button('book-group',name,()=>{
      state.shelf=key;
      save();
      fill();
      listen(()=>tell(parkLine(key)));
    });
    tab.dataset.shelf=key;
    const icon=make('i','book-paint');
    icon.dataset.preview=books[0];
    icon.setAttribute('aria-hidden','true');
    tab.append(icon,make('span','',name));
    categories.append(tab);
  }
  // Fetch just the opening line of the three visible books, so even the
  // first touch in a session can play it without waiting for the network.
  function prepareShelf() {
    const lang=storyMemory.mode==='both'?'vi':storyMemory.mode;
    for (const id of storyShelves[state.shelf].books) {
      const page=state[id].page;
      warmUp(storyTrack(id,page,lang).src);
    }
  }
  function fill() {
    prepareShelf();
    library.querySelector('.story-language')?.replaceWith(picker());
    shelf.replaceChildren();
    for (const tab of categories.children) tab.setAttribute('aria-pressed',String(tab.dataset.shelf===state.shelf));
    for (const id of storyShelves[state.shelf].books) {
      const book=pictureBooks[id], progress=state[id];
      const tile=button('book-cover',book.name,()=>open(id,book.name,next=>readBook(next,id)));
      tile.dataset.book=id;
      tile.append(make('span','book-paint'),make('span','book-name',book.name));
      if (progress.page || progress.done || progress.found[0].length) {
        const resume=progress.page || progress.found[0].length;
        const note=resume?'Trang '+(progress.page+1):'Đã đọc ✓';
        tile.append(make('span','book-mark',note));
        tile.setAttribute('aria-label',book.name+', '+note);
      }
      shelf.append(tile);
    }
  }
  const picker=()=>languagePicker(ui,()=>{ui.hush();prepareShelf();});
  fill();
  library.append(categories,shelf,picker());
  body.append(library);
  listen(()=>tell(parkLine('books')));
}

function readBook(ui,id) {
  const {body,make,button,listen,tell,hush,number,effect,later}=ui;
  const {state,save}=storyMemory;
  const book=pictureBooks[id], memory=state[id];
  let index=memory.page;
  const reader=make('div','reader');
  const controls=make('div','book-actions');
  const story=make('div','story-page');
  const picture=make('div','story-picture');
  const art=make('div','book-paint');
  const vocabulary=make('output','story-term');
  vocabulary.hidden=true;
  let termTimer;
  picture.append(art,vocabulary);
  art.dataset.book=id;
  const caption=make('div','book-caption');
  const lines=make('div','book-text');
  const tip=button('book-tip','Sao gợi ý',()=>{
    for (const spot of art.querySelectorAll('.story-spot:not(.found)')) spot.classList.add('guided');
    narrate(true);
  });
  const previous=button('circle','Trang trước',()=>{if (index>0) {index--;show();}});
  const forward=button('art-btn primary','Trang tiếp',()=>{
    if (memory.found[index].length!==book.pages[index].spots.length) return;
    if (index===book.pages.length-1) return end();
    index++;
    show();
  });
  const num=make('span','book-number');
  const progress=make('span','story-count');
  const arrow='<svg aria-hidden="true"><use href="#go-back"/></svg>';
  previous.innerHTML=arrow;
  controls.append(previous,num,tip,progress,forward);
  caption.append(lines,controls);
  story.append(picture,caption);
  reader.append(languagePicker(ui,()=>{print();narrate();}),story);

  const languages=()=>storyMemory.mode==='both'?['vi',storyMemory.second]:[storyMemory.mode];
  const clip=(key,text,lang)=>narrator.clip('park-'+key,text,lang);
  function track(lang,task) {
    return storyTrack(id,index,lang,task);
  }
  function clearHighlight() {
    body.querySelector('.book-text .speaking')?.classList.remove('speaking');
  }
  function pause() { if (document.hidden) clearHighlight(); }
  document.addEventListener('visibilitychange',pause);
  ui.onClose(()=>document.removeEventListener('visibilitychange',pause));
  function narrate(taskOnly=false) {
    const queue=[];
    for (const task of taskOnly?[true]:[false,true]) {
      for (const lang of languages()) {
        const line=lines.querySelector('[lang='+lang+'][data-task="'+task+'"]');
        const cue=track(lang,task);
        if (!cue.src) continue;
        queue.push({...cue,onPlay:()=>{
          clearHighlight();
          line.classList.add('speaking');
        },onComplete:()=>line.classList.remove('speaking')});
      }
    }
    tell(...queue);
  }
  function spokenButton(cls,voice,lang) {
    if (!voice.src) {
      const caption=make('span',cls+' translation',voice.text);
      caption.lang=lang;
      caption.hidden=!labels.checked;
      return caption;
    }
    const line=button(cls,voice.text,()=>{
      clearHighlight();
      tell({...voice,onPlay:()=>line.classList.add('speaking'),
        onComplete:()=>line.classList.remove('speaking')});
    });
    line.lang=lang;
    if (lang!=='vi' && !labels.checked) {
      line.innerHTML='<svg aria-hidden="true"><use href="#speaker"/></svg>';
    } else line.textContent=voice.text;
    return line;
  }
  function print() {
    vocabulary.hidden=true;
    lines.replaceChildren();
    for (const task of [false,true]) for (const lang of languages()) {
      const line=spokenButton(task?'task-line':'story-line',track(lang,task),lang);
      line.dataset.task=task;
      lines.append(line);
    }
  }
  function show() {
    hush();
    memory.page=index;
    save();
    if (!reader.isConnected) body.replaceChildren(reader);
    const page=book.pages[index], order=memory.found[index];
    const {word,sound,spots}=page;
    num.textContent=(index+1)+' / '+book.pages.length;
    previous.disabled=index===0;
    const last=index===book.pages.length-1;
    forward.innerHTML=(last?'Kết thúc':'Tiếp')+arrow;
    forward.setAttribute('aria-label',last?'Kết thúc':'Trang tiếp');
    print();
    art.replaceChildren();
    art.dataset.page=index;
    function update() {
      forward.disabled=order.length<spots.length;
      tip.hidden=!forward.disabled;
      progress.textContent=order.length+' / '+spots.length;
      progress.hidden=spots.length===1;
    }
    for (const [i,[x,y,w,h]] of spots.entries()) {
      const tile=button('story-spot',page.vi[2]+(spots.length>1?' '+(i+1):''),()=>{
        if (!tile.isConnected) return;
        clearHighlight();
        if (!order.includes(i)) {
          order.push(i);
          save();
          mark();
          update();
        }
        function name(lang) {
          if (spots.length>1) {
            const n=order.indexOf(i)+1;
            const key=['','one','two','three'][n];
            if (lang==='vi') return clip(key,['','Một','Hai','Ba'][n],lang);
            if (lang==='en') return {src:'talk/'+key+'.mp3',text:key,lang:'en-US'};
            return number(n);
          }
          if (lang!=='vi' && lang!=='en') return study.bookWord(word);
          return clip(lang==='vi'?word:'word-'+word+'-'+lang,page[lang][2],lang);
        }
        const names=languages().map(name);
        const term=names.find(cue=>cue.lang===study.locale);
        if (term && labels.checked && !['vi','en'].includes(study.code)) {
          clearTimeout(termTimer);
          vocabulary.lang=study.code;
          vocabulary.textContent=term.text;
          vocabulary.hidden=false;
          termTimer=later(()=>vocabulary.hidden=true,2600);
        }
        tell(...names.filter(cue=>cue.src),sound==='pick'?effect('pick'):{src:'sounds/'+sound+'.mp3'});
      });
      function mark() {
        const count=order.indexOf(i)+1;
        tile.setAttribute('aria-pressed',String(count>0));
        if (count) {
          tile.classList.add('found');
          tile.textContent=spots.length>1?count:'✓';
        }
      }
      tile.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
      mark();
      art.append(tile);
    }
    update();
    if (coach.checked) {
      const targets=[...art.children];
      later(()=>targets.forEach(tile=>tile.classList.add('guided')),8500);
    }
    listen(()=>narrate(),true);
  }
  function end() {
    memory.page=0;
    memory.done=true;
    memory.found=book.pages.map(()=>[]);
    save();
    const panel=make('div','round-done book-end');
    const again=button('art-btn primary','Kể lại',()=>{index=0;show();});
    again.textContent='Kể lại';
    const library=button('art-btn','Chọn truyện',()=>screens.back());
    library.textContent='Chọn truyện';
    const actions=make('div','round-actions');
    actions.append(library,again);
    const finalScene=make('div','book-paint');
    finalScene.dataset.book=id;
    finalScene.dataset.page=book.pages.length-1;
    const question=make('div','book-text talk-about');
    const questions=languages().map(lang=>{
      const voice=lang==='vi'||lang==='en' ? clip(id+'-question-'+lang,book.question[lang],lang) :
        study.cue('story-'+id+'-question');
      question.append(spokenButton('task-line',voice,lang));
      return voice;
    }).filter(cue=>cue.src);
    const ending=make('div','book-ending');
    ending.append(petAlbum.cheer(make('h3','','Hết truyện rồi!')),question,actions);
    panel.append(finalScene,ending);
    body.replaceChildren(panel);
    listen(()=>{clearHighlight();tell(...questions);},false);
    const mode=storyMemory.mode;
    const endingLine=mode==='vi'||mode==='en'?narrator.line('park-story-end',mode):
      mode==='both'||!studyRecording(mode,'story-end')?narrator.line('park-story-end'):study.cue('story-end');
    tell(effect('win'),...(coach.checked?[endingLine,...questions]:[]));
    again.focus({preventScroll:true});
  }
  show();
}
