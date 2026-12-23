// Hotspots use percentages of a single 3:2 page, independent of screen size.
// Each page has narration, an invitation, and one or more places to touch.
const pictureBooks={
  rabbit:{name:'Bữa trưa của Thỏ',pages:[
    ['Thỏ con muốn hái cà rốt cho bữa trưa.','Bunny wants carrots for lunch.',
      'Giỏ của Thỏ đâu nhỉ?','Where is the basket?','Giỏ','Basket','basket',[[72,59,40,53]]],
    ['Một bạn bướm vàng dẫn Thỏ đến vườn rau.','A yellow butterfly shows Bunny the way.',
      'Con tìm bạn bướm nhé!','Find the butterfly!','Bướm','Butterfly','flutter',[[60,23,32,38]]],
    ['Ồ, những củ cà rốt to quá!','Look at those big carrots!',
      'Chạm vào từng củ để đếm nhé!','Tap each carrot to count!','Cà rốt','Carrot','soil',[[20,72,25,54],[50,72,25,54],[79,72,25,54]]],
    ['Thỏ chia cà rốt cho Sóc. Ăn cùng nhau vui quá!','Bunny shares the carrots with Squirrel.',
      'Chạm vào Sóc để mời bạn ăn nhé!','Tap Squirrel to share!','Sóc','Squirrel','hug',[[76,54,38,61]]]
  ]},
  turtle:{name:'Lời ru của biển',pages:[
    ['Trong vỏ ốc, Rùa con nghe thấy lời ru của mẹ.','Little Turtle hears a lullaby in a shell.',
      'Con tìm vỏ ốc màu hồng nhé!','Find the pink shell!','Vỏ ốc','Seashell','shore',[[72,59,42,57]]],
    ['Rùa muốn về nhà. Cua Đỏ vẫy càng chỉ đường.','Red Crab shows Turtle the way home.',
      'Chạm vào Cua Đỏ nhé!','Tap Red Crab!','Cua','Crab','bubbles',[[71,55,46,47]]],
    ['Trời tối rồi. Hai bạn sứa thắp đèn cho Rùa.','Two jellyfish light up the dark sea.',
      'Chạm vào cả hai bạn sứa nhé!','Tap both jellyfish!','Sứa','Jellyfish','bubbles2',[[44,29,30,49],[84,40,30,51]]],
    ['Rùa về đến nhà rồi. Ngủ ngon trong vòng tay mẹ!','Turtle is home. Sweet dreams, little one!',
      'Chạm vào mẹ Rùa để ôm mẹ nhé!','Give Mommy Turtle a hug!','Mẹ Rùa','Turtle','sleep',[[63,33,44,51]]]
  ]},
  kite:{name:'Cánh diều của Mai',pages:[
    ['Mai vẽ một ngôi sao vàng lên cánh diều đỏ.','Mai paints a yellow star on her red kite.',
      'Ngôi sao ở đâu nhỉ?','Where is the star?','Ngôi sao','Star','pick',[[60,80,29,24]]],
    ['Gió cuốn diều đi mất! Cún đánh hơi tìm giúp Mai.','The wind takes the kite! Puppy sniffs around.',
      'Con tìm Cún giúp Mai nhé!','Find Puppy!','Cún','Dog','nose',[[70,63,43,48]]],
    ['Diều mắc trên cành. Chim xanh đến gỡ dây.','The kite is stuck! Bluebird frees the string.',
      'Chạm vào chim xanh nhé!','Tap the blue bird!','Chim xanh','Bird','bird',[[82,15,22,23]]],
    ['Mai nắm chắc dây. Diều lại bay cao!','Mai holds on tight. The kite flies high!',
      'Diều bay đâu rồi nhỉ?','Can you find the kite?','Diều','Kite','flutter',[[83,12,21,22]]]
  ]}
};

const storyMemory=(()=>{
  const key='tinytalk.stories.v1';
  let saved;
  try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
  const state={language:['vi','en','both'].includes(saved?.language)?saved.language:'both'};
  for (const [id,book] of Object.entries(pictureBooks)) {
    const page=saved?.[id]?.page;
    state[id]={page:Number.isInteger(page)&&page>=0&&page<book.pages.length?page:0,done:saved?.[id]?.done===true};
  }
  return {state,save(){try {localStorage.setItem(key,JSON.stringify(state));} catch {}}};
})();

function languagePicker(ui,onChange) {
  const {make,button}=ui;
  const {state,save}=storyMemory;
  const row=make('div','story-language');
  row.setAttribute('role','group');
  row.setAttribute('aria-label','Giọng kể');
  for (const [id,name] of [['vi','Tiếng Việt'],['both','Song ngữ'],['en','English']]) {
    const item=button('',name,()=>{
      state.language=id;
      save();
      for (const other of row.children) other.setAttribute('aria-pressed',String(other===item));
      onChange();
    });
    item.dataset.lang=id;
    item.textContent=name;
    item.setAttribute('aria-pressed',String(id===state.language));
    row.append(item);
  }
  return row;
}
function storyShelf(ui) {
  const {body,make,button,listen,tell,cue,open}=ui;
  const shelf=make('div','book-shelf');
  for (const [id,book] of Object.entries(pictureBooks)) {
    const progress=storyMemory.state[id];
    const tile=button('book-cover',book.name,()=>open(id,book.name,next=>readBook(next,id)));
    tile.dataset.book=id;
    tile.append(make('span','book-paint'),make('span','book-name',book.name));
    if (progress.page || progress.done) {
      tile.append(make('span','book-mark',progress.page?'Trang '+(progress.page+1):'Đã đọc ✓'));
    }
    shelf.append(tile);
  }
  const library=make('div','library');
  library.append(languagePicker(ui,ui.hush),shelf);
  body.append(library);
  listen(()=>tell(cue('books','Con chọn một câu chuyện nhé!')));
}
function readBook(ui,id) {
  const {body,make,button,listen,tell,hush,cue,number,effect,later}=ui;
  const {state,save}=storyMemory;
  const book=pictureBooks[id];
  const memory=state[id];
  let index=memory.page;
  const solved=new Set();
  const reader=make('div','reader');
  const controls=make('div','book-actions');
  const story=make('div','story-page');
  const art=make('div','book-paint');
  art.dataset.book=id;
  const caption=make('div','book-caption');
  const lines=make('div','book-text');
  const tip=button('book-tip','Sao gợi ý',()=>{
    for (const spot of art.querySelectorAll('.story-spot:not(.found)')) spot.classList.add('guided');
    narrate(true);
  });
  const previous=button('circle','Trang trước',()=>{index--;show();});
  const forward=button('art-btn primary','Trang tiếp',()=>{
    if (!solved.has(index)) return;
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
  story.append(art,caption);
  reader.append(languagePicker(ui,()=>{print();narrate();}),story);
  function languages() {
    return state.language==='both'?['vi','en']:[state.language];
  }
  function track(lang,task) {
    const en=lang==='en';
    return cue(id+'-'+index+(task?'-ask-':'-')+lang,book.pages[index][(task?2:0)+Number(en)],en?'en-US':'vi-VN');
  }
  function narrate(taskOnly=false) {
    const queue=[];
    for (const task of taskOnly?[true]:[false,true]) {
      for (const lang of languages()) {
        const line=lines.querySelector('[lang='+lang+'][data-task="'+task+'"]');
        queue.push({...track(lang,task),onPlay:()=>{
          lines.querySelector('.speaking')?.classList.remove('speaking');
          line?.classList.add('speaking');
        },onComplete:()=>line?.classList.remove('speaking')});
      }
    }
    tell(...queue);
  }
  function print() {
    lines.replaceChildren();
    for (const task of [false,true]) for (const lang of languages()) {
      const clip=track(lang,task);
      const line=button(task?'task-line':'story-line',clip.text,()=>{
        lines.querySelector('.speaking')?.classList.remove('speaking');
        tell(clip);
      });
      line.lang=lang;
      line.dataset.task=task;
      if (lang==='en' && !labels.checked) {
        line.innerHTML='<svg aria-hidden="true"><use href="#speaker"/></svg>';
      } else line.textContent=clip.text;
      lines.append(line);
    }
  }
  function show() {
    hush();
    memory.page=index;
    save();
    body.replaceChildren(reader);
    const [,,,,name,english,sound,spots]=book.pages[index];
    num.textContent=(index+1)+' / '+book.pages.length;
    previous.disabled=index===0;
    const last=index===book.pages.length-1;
    forward.innerHTML=(last?'Kết thúc':'Tiếp')+arrow;
    forward.setAttribute('aria-label',last?'Kết thúc':'Trang tiếp');
    print();
    art.replaceChildren();
    art.dataset.page=index;
    let count=solved.has(index)?spots.length:0;
    function update() {
      if (count===spots.length) solved.add(index);
      forward.disabled=count<spots.length;
      tip.hidden=!forward.disabled;
      progress.textContent=count+' / '+spots.length;
      progress.hidden=spots.length===1;
    }
    for (const [i,[x,y,w,h]] of spots.entries()) {
      const tile=button('story-spot',name+(spots.length>1?' '+(i+1):''),()=>{
        if (tile.classList.contains('found')) return;
        lines.querySelector('.speaking')?.classList.remove('speaking');
        count++;
        tile.classList.add('found');
        tile.setAttribute('aria-pressed','true');
        tile.textContent=spots.length>1?count:'✓';
        const voice=spots.length>1 ? number(count) : ['Basket','Seashell','Kite'].includes(english)
          ? {src:'talk/'+english.toLowerCase()+'.mp3',text:english}
          : ui.word(english==='Star'?'shapes':'animals',english);
        const soundCue=sound==='pick'?effect('pick'):{src:'sounds/'+sound+'.mp3'};
        const vi=spots.length>1?cue(voice.text,['','Một','Hai','Ba'][count]):cue(english.toLowerCase(),name);
        tell(...languages().map(lang=>lang==='vi'?vi:voice),soundCue);
        update();
      });
      tile.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
      tile.setAttribute('aria-pressed',String(solved.has(index)));
      if (solved.has(index)) { tile.classList.add('found');tile.textContent='✓'; }
      art.append(tile);
    }
    update();
    // Gentle visual help is optional; narration is always available without reading.
    if (coach.checked) {
      const targets=[...art.children];
      later(()=>targets.forEach(tile=>tile.classList.add('guided')),8500);
    }
    listen(()=>narrate(),true);
  }
  function end() {
    memory.page=0;
    memory.done=true;
    save();
    const panel=make('div','round-done book-end');
    const again=button('art-btn primary','Kể lại',()=>{
      index=0;
      solved.clear();
      show();
    });
    again.textContent='Kể lại';
    const library=button('art-btn','Chọn truyện',()=>screens.back());
    library.textContent='Chọn truyện';
    const actions=make('div','round-actions');
    actions.append(library,again);
    const finalScene=make('div','book-paint');
    finalScene.dataset.book=id;
    finalScene.dataset.page=book.pages.length-1;
    panel.append(finalScene,petAlbum.cheer(make('h3','','Hết truyện rồi!')),actions);
    body.replaceChildren(panel);
    listen(()=>tell(effect('win'),...coach.checked && state.language!=='en'?[cue('story-end','Hết truyện rồi. Mình kể lại nhé!')]:[]),true);
    again.focus({preventScroll:true});
  }
  show();
}
