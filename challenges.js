// Short, untimed rounds. The difficulty is shared with the lesson settings.
const challenges={
  memory:['Lật thẻ','Lật hai thẻ để tìm hai hình giống nhau nhé!'],
  pattern:['Tìm quy luật','Hình nào tiếp theo nhỉ?'],
  odd:['Khác nhóm','Hình nào khác nhóm với các hình còn lại?'],
  missing:['Biến mất','Con nhớ các hình này nhé! Khi sẵn sàng, hãy chạm vào mắt.'],
  shadow:['Tìm bóng','Bóng này là của bạn nào nhỉ?'],
  sequence:['Nhớ thứ tự','Hãy nhìn và nghe, rồi chạm theo đúng thứ tự nhé!'],
  count:['Bé đếm','Chạm vào từng hình để đếm, rồi chọn số đúng nhé!'],
  collect:['Hái táo','Chạm vào táo để bỏ vào giỏ cho đủ số nhé!'],
  compare:['So sánh'], sums:['Cộng trừ']
};

function challengeMenu(ui,group) {
  const {body,make,button,listen,tell,cue,open}=ui;
  const thinking=group==='think';
  const menu=make('div','challenge-menu');
  const art={
    memory:['animals','Cat','Cat'],pattern:['shapes','Circle','Triangle','Circle','?'],
    odd:['fruits','Apple','Pear','Duck'],missing:['animals','Dog','?','Panda'],
    shadow:['animals','Elephant','Elephant'],sequence:['shapes','Star','Heart','Diamond'],
    count:['animals','Duck','Duck','Duck'],collect:['things','Basket','Apple'],
    compare:['fruits','Strawberry','Strawberry','Strawberry'],sums:['numbers','2','+','1']
  };
  for (const id of thinking?['memory','pattern','odd','missing','shadow','sequence']:['count','collect','compare','sums']) {
    const [name]=challenges[id];
    const card=button('challenge-card',name,()=>open(id,name,next=>playChallenge(next,id)));
    card.dataset.mode=id;
    const preview=make('span','example');
    preview.setAttribute('aria-hidden','true');
    const [topic,...items]=art[id];
    for (const item of items) {
      const illustration=topic==='numbers'||item==='?'?make('b','digit',item):
        gamePicture(item==='Duck'?'animals':item==='Apple'?'fruits':topic,item);
      preview.append(illustration);
    }
    card.append(preview,make('span','mode-name',name));
    menu.append(card);
  }
  body.append(menu);
  const text=thinking?'Con muốn thử tài trí nhớ hay tìm quy luật nào?':'Mình cùng chơi với các con số nhé!';
  listen(()=>tell(cue(group,text)));
}

function playChallenge(ui,id) {
  const {body,make,button,listen,tell,cue,word,effect,number,later,restart}=ui;
  const difficulty={start:0,auto:1,challenge:2}[level.value];
  const sample=list=>shuffleLesson([...list]);
  const random=n=>Math.floor(Math.random()*n);
  const max=[3,5,10][difficulty];
  const pairs=[2,3,6][difficulty];
  const total=id==='memory'?pairs:3;
  const area=make('div','challenge-area');
  const line=make('div','challenge-line');
  const prompt=make('span','question');
  prompt.setAttribute('role','status');
  const score=make('span','challenge-score');
  const stage=make('div','challenge-stage');
  const hint=button('challenge-help','Sao gợi ý',()=>{if (!locked) showHint?.();});
  line.append(hint,prompt,score);
  area.append(line,stage);
  body.append(area);
  let won=0,locked=false,mistakes,showHint,instruction;
  const deck=sample(Array.from({length:max},(_,i)=>i+1));
  function update() {
    score.textContent=won+' / '+total;
    score.setAttribute('aria-label','Đã tìm đúng '+won+' trên '+total);
  }
  function ask(key,text,short=text) {
    instruction=short;
    prompt.textContent=short;
    listen(()=>tell(cue(key,text)));
  }
  function mark(...tiles) {
    for (const tile of tiles) tile.classList.add('clue');
  }
  function wrong(tile) {
    if (locked) return;
    mistakes++;
    tile.classList.add('retry');
    later(()=>tile.classList.remove('retry'),440);
    prompt.textContent='Mình thử lại nhé!';
    if (coach.checked) tell(saoLine('again'));
    if (mistakes>=2) showHint?.();
    later(()=>{if (!locked && tile.isConnected) prompt.textContent=instruction;},1050);
  }
  function finish() {
    const panel=make('div','round-done');
    const stars=make('div','earned-stars');
    for (let i=0;i<total;i++) stars.append(make('i'));
    const again=button('art-btn primary','Chơi nữa',restart);
    again.textContent='Chơi nữa';
    const leave=button('art-btn','Chọn trò khác',()=>screens.back());
    leave.textContent='Chọn trò khác';
    const actions=make('div','round-actions');
    actions.append(leave,again);
    panel.append(stars,petAlbum.cheer(make('h3','','Bé làm được rồi!')),actions);
    body.replaceChildren(panel);
    listen(()=>tell({src:'voice/great.mp3',text:'Great job!'},effect('win')));
    again.focus({preventScroll:true});
  }
  function success(tile,voice) {
    if (locked) return;
    locked=true;
    tile.classList.add('right');
    prompt.textContent='Đúng rồi!';
    won++;
    update();
    const audio=voice?[voice,effect('star')]:[effect('star')];
    tell(...audio);
    later(won===total?finish:next,voice?1500/speed:950);
  }
  function choices(list,answer,paint,say) {
    const rack=make('div','answer-row');
    let correct;
    for (const value of list) {
      const tile=button('answer',String(value),()=>{
        if (value===answer) success(tile,say(value));
        else wrong(tile);
      });
      tile.append(paint(value));
      if (value===answer) correct=tile;
      rack.append(tile);
    }
    showHint=()=>mark(correct);
    stage.append(rack);
  }
  function numbers(answer) {
    const rest=sample(Array.from({length:max},(_,i)=>i+1).filter(n=>n!==answer));
    choices(sample([answer,...rest.slice(0,difficulty+1)]),answer,n=>make('span','digit',n),number);
  }
  function memory() {
    const topic=sample(['animals','fruits','vehicles'])[0];
    const names=sample(topics[topic]).slice(0,pairs);
    const board=make('div','memory-board');
    board.dataset.pairs=pairs;
    let first;
    const cards=sample([...names,...names]).map((name,index)=>{
      const tile=button('memory-tile','Thẻ '+(index+1),()=>flip(tile));
      tile.dataset.face=name;
      tile.append(gamePicture(topic,name));
      warmUp(word(topic,name).src);
      board.append(tile);
      return tile;
    });
    function hide(tile) {
      tile.classList.remove('turned');
      tile.setAttribute('aria-label','Thẻ '+(cards.indexOf(tile)+1));
    }
    function flip(tile) {
      if (locked || tile===first || tile.disabled) return;
      const value=tile.dataset.face;
      tile.classList.add('turned');
      tile.setAttribute('aria-label',value);
      tell(word(topic,value));
      if (!first) {first=tile;return;}
      const other=first;
      first=null;
      locked=true;
      if (other.dataset.face===value) {
        other.disabled=tile.disabled=true;
        other.classList.add('right');
        tile.classList.add('right');
        prompt.textContent='Đúng một cặp rồi!';
        won++;
        update();
        later(()=>{
          if (won===total) return finish();
          locked=false;
          prompt.textContent=instruction;
        },950);
      } else {
        later(()=>{
          hide(other);
          hide(tile);
          locked=false;
          prompt.textContent=instruction;
        },1200);
      }
    }
    showHint=()=>{
      const a=first || cards.find(c=>!c.disabled);
      if (!a) return;
      const b=cards.find(c=>c!==a && !c.disabled && c.dataset.face===a.dataset.face);
      if (!b) return;
      mark(a,b);
      later(()=>[a,b].forEach(c=>c.classList.remove('clue')),1500);
    };
    stage.append(board);
    ask(id,challenges[id][1],'Tìm hai hình giống nhau');
  }
  function pattern() {
    const names=sample(['Circle','Square','Star','Heart','Triangle','Diamond']);
    // Repeat a short motif and leave the last position for the child.
    const motifs=[[[0,1],[0,1],[0,1]],[[0,1],[0,1],[0,0,1]],[[0,1,2],[0,1,1],[0,1,2]]];
    const motif=motifs[difficulty][won];
    const length=[[4,5,4],[4,5,5],[5,5,6]][difficulty][won];
    const series=Array.from({length},(_,i)=>motif[i%motif.length]);
    const answer=names[motif[length%motif.length]];
    const row=make('div','pattern-row');
    for (const key of series) row.append(gamePicture('shapes',names[key]));
    row.append(make('span','blank','?'));
    stage.append(row);
    const options=sample(names.slice(0,2+difficulty));
    choices(options,answer,n=>gamePicture('shapes',n),n=>word('shapes',n));
  }
  function odd() {
    const [same,different]=sample(['animals','vehicles','fruits']);
    const names=sample(topics[same]).slice(0,2+difficulty);
    const answer=sample(topics[different])[0];
    choices(sample([...names,answer]),answer,n=>gamePicture(n===answer?different:same,n),n=>word(different,n));
  }
  function missing() {
    const topic=['animals','fruits','vehicles'][won];
    const pool=sample(topics[topic]);
    const group=pool.slice(0,2+difficulty);
    const index=random(group.length);
    const row=make('div','pattern-row');
    for (const name of group) row.append(gamePicture(topic,name));
    const ready=button('art-btn primary','Đã nhớ rồi',()=>{
      ready.remove();
      row.children[index].replaceWith(make('span','blank','?'));
      const answer=group[index];
      choices(sample([answer,...pool.slice(group.length,group.length+1+difficulty)]),
        answer,n=>gamePicture(topic,n),n=>word(topic,n));
      ask('lost','Hình nào vừa biến mất nhỉ?');
    });
    ready.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M1 16Q16 -4 31 16Q16 36 1 16" fill="white"/><circle cx="16" cy="16" r="7" fill="#1d7691"/></svg>Đã nhớ rồi';
    stage.append(row,ready);
    showHint=()=>mark(ready);
    ask(id,challenges[id][1],'Nhớ các hình này nhé!');
  }
  function shadow() {
    const names=sample(topics.animals).slice(0,difficulty+2);
    const target=names[0];
    const silhouette=gamePicture('animals',target);
    silhouette.classList.add('shadow-animal');
    stage.append(silhouette);
    choices(sample(names),target,n=>gamePicture('animals',n),n=>word('animals',n));
  }
  function sequence() {
    const shapes=sample(['Star','Heart','Triangle','Circle','Diamond']).slice(0,difficulty+2);
    const order=[];
    for (let i=0;i<2+difficulty+Number(won===2);i++) {
      order.push(sample(shapes.filter(n=>n!==order.at(-1)))[0]);
    }
    const slots=make('div','pattern-row');
    const row=make('div','answer-row');
    const tiles=new Map();
    let cursor=0,run=0;
    for (const name of shapes) {
      const tile=button('answer',name,()=>{
        if (locked) return;
        if (name!==order[cursor]) return wrong(tile);
        tile.classList.remove('clue');
        slots.children[cursor].replaceWith(gamePicture('shapes',name));
        cursor++;
        if (cursor===order.length) success(tile,word('shapes',name));
        else tell(word('shapes',name));
      });
      tile.append(gamePicture('shapes',name));
      tiles.set(name,tile);
      row.append(tile);
    }
    stage.append(slots,row);
    showHint=()=>mark(tiles.get(order[cursor]));
    async function demonstrate() {
      if (!row.isConnected || row.querySelector('.right')) return;
      const token=++run;
      cursor=0;
      locked=true;
      slots.replaceChildren(...order.map(()=>make('span','blank','?')));
      for (const tile of tiles.values()) tile.classList.remove('lit','clue');
      instruction='Nhìn và nhớ thứ tự nhé!';
      prompt.textContent=instruction;
      if (coach.checked && !await tell(cue(id,challenges[id][1]))) return;
      for (const name of order) {
        if (token!==run || !row.isConnected) return;
        const tile=tiles.get(name);
        tile.classList.add('lit');
        if (!await tell(word('shapes',name)) || token!==run) return;
        tile.classList.remove('lit');
      }
      locked=false;
      instruction='Đến lượt con rồi!';
      prompt.textContent=instruction;
      if (coach.checked) tell(cue('your-turn',instruction));
    }
    const resume=()=>{if (!document.hidden && locked && row.isConnected) demonstrate();};
    document.addEventListener('visibilitychange',resume);
    ui.onClose(()=>document.removeEventListener('visibilitychange',resume));
    listen(demonstrate,true);
  }
  function countable(name,n,flock,subtract=0) {
    let count=0;
    for (let i=0;i<n;i++) {
      if (i>=n-subtract) {
        const gone=gamePicture('animals',name);
        gone.classList.add('left');
        flock.append(gone);
        continue;
      }
      const tile=button('count-item',name+' '+(i+1),()=>{
        if (locked) return;
        if (!tile.dataset.count) {
          tile.dataset.count=++count;
          tile.setAttribute('aria-label',name+' '+count);
        }
        tell(number(+tile.dataset.count));
      });
      tile.append(gamePicture('animals',name));
      flock.append(tile);
    }
  }
  function count() {
    const n=deck[won];
    const flock=make('div','count-group');
    countable(['Duck','Cat','Rabbit'][won],n,flock);
    stage.append(flock);
    numbers(n);
    ask(id,challenges[id][1],'Có bao nhiêu bạn?');
  }
  function collect() {
    const target=deck[won];
    const orchard=make('div','apple-row');
    const basket=make('div','apple-row picked-apples');
    const summary=make('div','apple-total');
    const counter=make('span','digit');
    const check=button('art-btn primary','Kiểm tra',()=>{
      if (basket.childElementCount===target) success(check,number(target));
      else wrong(check);
    });
    check.textContent='✓ Xong';
    summary.append(gamePicture('things','Basket'),counter,check);
    function refresh() {
      counter.textContent=basket.childElementCount+' / '+target;
      for (const apple of stage.querySelectorAll('.clue')) apple.classList.remove('clue');
      prompt.textContent=instruction;
    }
    // A tap and a drag to the opposite row both move exactly one apple.
    let drag;
    function release() {
      if (!drag) return;
      const {tile,pointer}=drag;
      drag=null;
      if (tile.hasPointerCapture(pointer)) tile.releasePointerCapture(pointer);
      tile.style.removeProperty('transform');
      tile.classList.remove('lifting');
    }
    ui.onClose(release);
    for (let i=0;i<max;i++) {
      const apple=button('pick-apple','Hái táo',e=>{
        if (!e.detail) moveApple();
      });
      function moveApple() {
        if (locked) return;
        const picking=apple.parentElement===orchard;
        (picking?basket:orchard).append(apple);
        apple.setAttribute('aria-label',picking?'Trả táo':'Hái táo');
        refresh();
        tell(basket.childElementCount?number(basket.childElementCount):effect('pick'));
      }
      apple.onpointerdown=e=>{
        if (locked || drag || !e.isPrimary || e.button!==0) return;
        e.preventDefault();
        drag={tile:apple,pointer:e.pointerId,x:e.clientX,y:e.clientY};
        apple.setPointerCapture(e.pointerId);
        apple.classList.add('lifting');
      };
      apple.onpointermove=e=>{
        if (drag?.pointer!==e.pointerId) return;
        apple.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px)';
      };
      apple.onpointerup=e=>{
        if (drag?.pointer!==e.pointerId) return;
        const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<24;
        const toBasket=apple.parentElement===orchard;
        const zone=(toBasket?basket:orchard).getBoundingClientRect();
        const hit=e.clientX>=zone.left && e.clientX<=zone.right &&
          e.clientY>=(toBasket?summary.getBoundingClientRect().top:zone.top) && e.clientY<=zone.bottom;
        release();
        if (tap || hit) moveApple();
      };
      apple.onpointercancel=apple.onlostpointercapture=e=>{if (drag?.pointer===e.pointerId) release();};
      apple.append(gamePicture('fruits','Apple'));
      orchard.append(apple);
    }
    stage.append(orchard,summary,basket);
    showHint=()=>{
      const count=basket.childElementCount;
      mark(count===target?check:(count>target?basket:orchard).firstElementChild);
    };
    instruction='Hái '+target+' quả táo vào giỏ';
    listen(()=>tell(cue(id,challenges[id][1]),number(target),cue('check','Đủ rồi thì con chạm vào dấu tích nhé!')));
    refresh();
  }
  function cluster(topic,name,n) {
    const group=make('span','group-items');
    for (let i=0;i<n;i++) group.append(gamePicture(topic,name));
    return group;
  }
  function compare() {
    const more=won!==1;
    const name=['Strawberry','Apple','Pear'][won];
    const a=deck[won], b=deck[(won+1)%3];
    const question=more?'Bên nào có nhiều quả hơn?':'Bên nào có ít quả hơn?';
    ask(more?'more':'less',question);
    choices([a,b],more?Math.max(a,b):Math.min(a,b),n=>cluster('fruits',name,n),number);
  }
  function sums() {
    const plus=won!==1;
    const n=2+random(max-1);
    const delta=1+random(n-1);
    const row=make('div','sum-row');
    const name=['Duck','Dog','Panda'][won];
    const group=make('div','group-items');
    countable(name,n,group,plus?0:delta);
    if (plus) for (let i=n-delta;i<n;i++) group.children[i].classList.add('arrived');
    const caption=make('span','equation',(plus?n-delta:n)+(plus?' + ':' − ')+delta+' = ?');
    row.append(group,caption);
    stage.append(row);
    ask(plus?'plus':'minus',plus?'Có tất cả bao nhiêu bạn?':'Còn lại bao nhiêu bạn?');
    numbers(plus?n:n-delta);
  }
  function next() {
    stage.replaceChildren();
    locked=false;
    mistakes=0;
    update();
    if (['pattern','odd','shadow'].includes(id)) ask(id,challenges[id][1]);
    ({memory,pattern,odd,missing,shadow,sequence,count,collect,compare,sums})[id]();
  }
  next();
}
