// All positions refer to the same illustrated 3:2 page. A location can be
// revisited freely, with no quiz, countdown or penalty for exploring it.
const littlePlaces = {
  farm: {title:'Nông trại',cover:['cow','rooster'],things:[
    ['sun',58,13,11,'shine'], ['windmill',83,22,23], ['butterfly',33,20,9,'fly'],
    ['tractor',50,39,20], ['horse',70,50,20,'walk'], ['goat',90,54,16,'walk'],
    ['cow',17,51,27,'walk'], ['hay',35,58,12], ['pig',52,75,18,'walk'],
    ['rooster',12,81,16,'walk'], ['eggs',29,84,15], ['sheep',80,81,19,'walk']
  ]},
  ocean: {title:'Đại dương',cover:['dolphin','fish'],things:[
    ['turtle',17,26,22,'swim'], ['fish',45,20,15,'swim'], ['dolphin',74,20,24,'swim'],
    ['octopus',24,59,24,'swim'], ['bubbles',50,48,12,'float'], ['jellyfish',89,48,13,'float'],
    ['treasure',66,59,18,'shine'], ['starfish',11,86,12,'shine'], ['crab',41,82,18,'walk'],
    ['seashell',82,84,16,'shine']
  ]},
  home: {title:'Ngôi nhà',cover:['kitten','ball'],things:[
    ['window',50,24,28], ['clock',88,15,18], ['refrigerator',12.5,48,31], ['door',88,49,29],
    ['lamp',29,52,16], ['piano',49,53,24], ['fan',70,54,20],
    ['train',16,81,21], ['kitten',37,81,18,'walk'], ['ball',56,84,13],
    ['teddy-bear',77,83,17]
  ]},
  city: {title:'Thành phố',cover:['bus','balloon'],things:[
    ['airplane',19,15,23,'fly'], ['balloon',50,19,19,'float'], ['helicopter',81,15,21,'fly'],
    ['bird',27,37,11,'fly'], ['traffic-light',91.5,48,23],
    ['bus',16,58,25,'drive'], ['car',43,61,18,'drive'], ['bicycle',69,57,16,'drive'],
    ['fire-truck',29,83,24,'drive'], ['police-car',66,84,23,'drive']
  ]},
  dinosaurs: {title:'Xứ khủng long',cover:['dinosaur','baby-dinosaur'],things:[
    ['volcano',23,20,20], ['pterodactyl',48,19,23,'fly'], ['butterfly',84,23,10,'fly'],
    ['dinosaur',18,56,28,'walk'], ['leaves',37,56,12], ['long-neck',76,48,29,'walk'],
    ['egg',52,56,15], ['fossil',15,87,14],
    ['stegosaurus',38,83,25,'walk'], ['triceratops',76,81,22,'walk']
  ]},
  supermarket: {title:'Siêu thị',cover:['basket','apple'],things:[
    ...'apple banana grapes bread carrot milk orange watermelon pear strawberry'.split(' ').map((n,i)=>
      [n,13+i%5*18.4,i<5?30:60,14,'product']),
    ['basket',51,85,18]
  ]}
};

// Keep each language’s discoveries while moving between places in this session.
const worldDiscoveries = new Map();
const marketFruits = new Map(lessonBank.fruits.map(name=>[wordSlug(name),name]));

const worldMissions={
  farm:'Cho bò ăn', ocean:'Tìm kho báu', home:'Dọn đồ chơi', city:'Đèn xanh', dinosaurs:'Đón khủng long con'
};
const collectibleAnimals=new Set(lessonBank.animals.map(wordSlug));

function shoppingWords(words=[]) {
  if(!Array.isArray(words)) return [];
  const ids=words.filter(name=>typeof name==='string').map(wordSlug);
  return [...new Set(ids.filter(id=>marketFruits.has(id)))].slice(0,3);
}

function openTinyWorld({world, tell, hush, motionOn, exit, onVisit, backToMap,
                        shoppingList, onShoppingDone=exit, missionPlace}) {
  const groceries=shoppingWords(shoppingList);
  const shopping=groceries.length===3;
  const names=Object.keys(littlePlaces);
  const discoveryKey=id=>study.code+'/'+id;
  const select=s=>world.querySelector(s);
  const canonical=s=>s.charAt(0).toUpperCase()+s.slice(1).replaceAll('-',' ');
  const label=id=>study.text(id,canonical(id));
  const talk=(id,text=canonical(id))=>study.cue(id,'talk/'+id+'.mp3',text);
  const word=id=>study.cue(id,'audio/'+id+'.mp3',canonical(id));
  const prompt=(key,text)=>study.cue(key,'voice/'+key+'.mp3',text);
  const sound=id=>({src:'sounds/'+id+'.mp3'});
  const effect=id=>({src:'effects/'+id+'.mp3'});
  const common='car bus bicycle airplane helicopter train cat'.split(' ');
  const spoken=id=>common.includes(id)||marketFruits.has(id)?word(id):talk(id);
  const aliases={'traffic-light':'light'};
  const beds={farm:'outdoors-loop',ocean:'ocean-loop',dinosaurs:'seaside-loop'};
  const ambienceTrack=id=>sound(beds[id]||'bed-'+id).src;
  const voiceName=id=>id==='kitten'?'cat':id;
  // The map can be revisited without losing a turn. Butterflies in the two
  // different places, and their counterparts in lessons, all have separate cycles.
  const turns=new Map();
  let sign=0, eggStage=0;
  let endReaction;
  function stopReaction() {
    endReaction?.();
    endReaction=null;
  }
  const variants={};
  const fxFor=(id,type,button)=>{
    const takes=animalRecordings[id];
    let cue;
    if (takes) {
      const n=variants[id]||0;
      cue=sound(takes[n%takes.length]);
      if(button) variants[id]=n+1;
    } else cue=type==='product'?sound('basket'):id==='teddy-bear'?sound('hug'):
      common.includes(voiceName(id))?effect(voiceName(id)):sound(aliases[id]||id);
    if (button && recordingLevels[cue.src]) {
      cue.onPlay=media=>life?.voice(button,media,recordingLevels[cue.src]);
    }
    return cue;
  };
  const icon=(name)=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const art=(i)=>'--bx:'+(i%2?100:0)+'%;--by:'+Math.floor(i/2)*50+'%';
  const countWords='zero one two three four five six seven eight nine ten'.split(' ');
  const ambience=new Audio();
  ambience.loop=true;
  let music=effects.checked, index=-1, board, seen, phrase, hintTimer, total, life;
  const tasks=new Set();
  const later=(fn,ms)=>{
    const t=setTimeout(()=>{tasks.delete(t);fn();},ms);
    tasks.add(t);
    return t;
  };
  let missionTap, highlightTimer;
  function reset() {
    missionTap=null;
    delete world.dataset.mission;
    world.classList.remove('mission-complete');
    stopReaction();
    life?.close();
    life=null;
    for (const t of tasks) clearTimeout(t);
    tasks.clear();
    hush();
    pauseMedia(ambience);
    world.replaceChildren();
    world.classList.toggle('no-motion',!motionOn());
    world.classList.toggle('no-words',!labels.checked);
  }
  function listen(...cues) {
    phrase=cues;
    select('#world-word').textContent=cues.find(cue=>cue.text)?.text||'';
    tell(...cues);
  }
  const backButton=label=>'<button type="button" class="art-btn world-back" aria-label="'+label+'">'+icon('go-back')+'<span>'+label+'</span></button>';
  function map() {
    reset();
    index=-1;
    world.classList.remove('exploring');
    world.innerHTML='<div class="play-top">'+backButton('Bé chơi')+'<h2>Thế giới tí hon</h2></div><div class="place-list"></div>';
    select('.world-back').onclick=exit;
    const grid=select('.place-list');
    names.forEach((id,i)=>{
      const scene=littlePlaces[id];
      const b=document.createElement('button');
      b.dataset.place=id;
      b.className='postcard';
      b.style.cssText=art(i);
      b.innerHTML=toyArt(scene.cover[0])+toyArt(scene.cover[1])+'<span class="post-title">'+scene.title+'</span>';
      const count=worldDiscoveries.get(discoveryKey(id))?.size;
      if(count) b.insertAdjacentHTML('beforeend','<span class="post-progress">'+count+' / '+scene.things.length+'</span>');
      b.onclick=()=>{visit(i); onVisit?.();};
      grid.append(b);
      warmUp(talk(id).src);
      if (effects.checked) warmUp(ambienceTrack(id));
    });
    tell(effect('game-pop'));
    select('.world-back').focus({preventScroll:true});
  }
  function bed() {
    const button=select('#world-audio');
    button.setAttribute('aria-pressed',String(music));
    button.setAttribute('aria-label',music?'Tắt âm thanh nền':'Bật âm thanh nền');
    if(!music) return pauseMedia(ambience);
    const path=ambienceTrack(names[index]);
    startMedia(ambience, () => {
      if (!music || !button.isConnected || document.hidden) return;
      // Reuse the loaded track after switching apps or entering a mission.
      if (ambience.getAttribute('src')!==(clips.get(path)||path)) ambience.src=clips.get(path)||path;
      ambience.play().catch(()=>{
        if (!document.hidden && ambience.paused && button.isConnected && music) {
          music=false;
          bed();
        }
      });
    });
  }
  // Use the lesson painting on the shelf, on the list and in the basket.
  function sceneArt(name) {
    if(!shopping || !marketFruits.has(name)) return toyArt(name);
    const fruit=document.createElement('span');
    fruit.className='play-picture';
    fruit.dataset.topic='fruits';
    fruit.setAttribute('aria-hidden','true');
    fruit.innerHTML='<span class="picture"><span class="toy"></span></span>';
    drawLessonCard(fruit,'fruits',marketFruits.get(name),0);
    return fruit.outerHTML;
  }
  function shoppingShelf() {
    const stock=shuffleLesson([...groceries,'carrot','bread','milk']);
    return [...stock.map((n,i)=>[n,20+i%3*30,i<3?25:55,18,'product']),['basket',51,85,18]];
  }
  // Let the child hear the entire request before counting quiet time.
  // A pause invites replay. Only two wrong choices or the hint button
  // reveal the answer, and leaving the scene cancels all pending cues.
  async function askTask(feedback, reveal) {
    clearTimeout(hintTimer);
    const repeat=select('#world-repeat');
    repeat.classList.remove('invite');
    const played=await tell(...feedback,...phrase);
    if(!played || !repeat.isConnected || world.classList.contains('mission-complete')) return;
    if(reveal) reveal();
    hintTimer=later(()=>{
      repeat.classList.add('invite');
      hintTimer=later(()=>repeat.classList.remove('invite'),2800);
    },6000);
  }
  let shoppingMisses=0;
  function shoppingPrompt(...feedback) {
    const id=groceries[total];
    phrase=[prompt('basket-'+id,'Put the '+id.replaceAll('-',' ')+' in the basket.')];
    select('#world-word').textContent=label(id);
    select('[data-fruit="'+id+'"]').setAttribute('aria-current','step');
    askTask(feedback,shoppingMisses>=2?hint:null);
  }
  function buy(button,name) {
    const basket=select('[data-thing=basket]');
    if(name==='basket') return select('#world-repeat').click();
    if(total===groceries.length) return tell(spoken(name));
    if(name!==groceries[total]){
      shoppingMisses++;
      return shoppingPrompt(spoken(name));
    }
    shoppingMisses=0;
    const icon=select('[data-fruit="'+name+'"]');
    icon.removeAttribute('aria-current');
    icon.classList.add('bought');
    icon.setAttribute('aria-label','Đã mua '+label(name));
    send(button,basket,name);
    addToBasket(basket,name);
    const feedback=[spoken(name),sound('basket'),talk(countWords[total])];
    if(total<groceries.length) return shoppingPrompt(...feedback);
    select('#world-repeat').classList.remove('invite');
    shower(basket,'star',14);
    select('#world-hint').hidden=true;
    select('.shopping-title').hidden=true;
    select('#shopping-done').hidden=false;
    phrase=[talk('shopping-done','All done!')];
    select('#world-word').textContent=phrase[0].text;
    tell(...feedback,sound('checkout'),...phrase);
  }
  // A mission borrows the painted scene. Its three tasks have their own
  // progress, so a replay or detour never consumes a free-play animation.
  function startMission(place) {
    const find=id=>({id,cue:prompt('find-'+id,'Where is the '+id.replaceAll('-',' ')+'?')});
    const task=(id,text,clip=id)=>({id,cue:prompt('mission-'+clip,text)});
    const steps={
      farm:[find('horse'),find('cow'),task('hay','Give the cow some hay!')],
      ocean:[find('dolphin'),find('turtle'),task('treasure','Open the treasure chest!')],
      home:[task('train','Put the train away!'),task('ball','Put the ball away!'),task('teddy-bear','Put the teddy bear away!')],
      city:[find('fire-truck'),task('traffic-light','Tap the traffic light!','signal'),task('traffic-light','Tap again for green!','green')],
      dinosaurs:[task('dinosaur','Find the green dinosaur!'),task('egg','Help the egg hatch!'),task('leaves','Give the baby some leaves!')]
    }[place];
    const repeat=select('#world-repeat');
    const thing=name=>board.querySelector('[data-thing="'+name+'"]');
    world.dataset.mission=place;
    const shelf=select('.place-stepper');
    shelf.className='mission-controls';
    shelf.innerHTML='<div class="mission-pockets" role="group"></div>'+
      '<button class="art-btn" type="button" id="mission-free">'+icon('gamepad')+'Chơi tự do</button>';
    const pockets=select('.mission-pockets');
    for(const {cue} of steps){
      warmUp(cue.src);
      pockets.insertAdjacentHTML('beforeend','<button type="button" disabled aria-label="Chưa tìm được">'+icon('glow')+'</button>');
    }
    const finished=prompt('all-done','You did it!');
    warmUp(finished.src);
    let step=0, attempts=0;
    function marker() {
      if(!steps[step]) return;
      highlight(thing(steps[step].id));
    }
    function update() {
      const current=steps[step];
      pockets.setAttribute('aria-label','Đã xong '+step+' trên '+steps.length+' nhiệm vụ');
      [...pockets.children].forEach((b,i)=>{
        if(i===step) b.setAttribute('aria-current','step');
        else b.removeAttribute('aria-current');
      });
      if(!current){
        world.classList.add('mission-complete');
        select('#world-hint').hidden=true;
        select('#mission-free').classList.add('primary');
      }
      phrase=[current?.cue||finished];
      select('#world-word').textContent=phrase[0].text;
    }
    function ask(...feedback) {
      return askTask(feedback,attempts>=2?marker:null);
    }
    function respond(button,id) {
      const answer=spoken(button.classList.contains('hatched')?'baby-dinosaur':voiceName(id));
      if(!steps[step]) return tell(answer);
      for(const b of board.querySelectorAll('.look')) b.classList.remove('look');
      if(steps[step].id!==id){
        attempts++;
        animate(button.firstElementChild,nod,500);
        return ask(answer,prompt('again','Try again!'));
      }
      seen.add(id);
      const prize=pockets.children[step];
      let badge=id, review=answer;
      const feedback=[answer];
      if(place==='home'){
        // The three pockets under this scene are the toy chest.
        prize.innerHTML=toyArt(id);
        if(motionOn()){
          const a=button.getBoundingClientRect(), b=prize.getBoundingClientRect();
          prize.firstElementChild.animate([
            {transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale(1.4)'},
            {transform:'translateY(-9px) scale(1.1)'},{transform:'none'}
          ],{duration:620,easing:'ease-out'});
        }
        button.hidden=true;
      } else if(id==='traffic-light'||id==='fire-truck'){
        const signal=[talk('red-stop','Red, stop!'),talk('yellow-wait','Yellow, wait!'),talk('green-go','Green, go!')][step];
        thing('traffic-light').dataset.signal=board.dataset.signal=prize.dataset.signal=step;
        if(step===0) animate(button.firstElementChild,nod,460);
        else review=signal;
        if(step===2) {
          feedback.length=0;
          drive(thing('fire-truck'));
        }
        feedback.push(signal);
      } else if(id==='egg'){
        badge='baby-dinosaur';
        showEgg(button,2);
        life.mount(button,badge);
        shower(button,'hearts',8);
        feedback.push(sound('crack'),spoken(badge));
        review=spoken(badge);
      } else if(id==='hay'||id==='leaves'){
        const pet=thing(id==='hay'?'cow':'egg');
        send(button,pet,id);
        later(()=>{life.respond(pet,true);shower(pet,'hearts',6);},460);
        feedback.push(sound('graze'));
      } else {
        if(!life.respond(button)) animate(button.firstElementChild,rocking);
        if(id==='treasure') shower(button,'coin',14);
        else shower(button,'star',6);
      }
      if(place!=='home') prize.innerHTML=toyArt(badge);
      prize.setAttribute('aria-label','Nghe lại '+review.text);
      prize.disabled=false;
      prize.onclick=()=>steps[step]?ask(review):listen(review);
      step++;
      attempts=0;
      update();
      if(!steps[step]) feedback.push(effect('game-win'));
      ask(...feedback);
    }
    select('#mission-free').onclick=()=>visit(index);
    select('#world-hint').onclick=()=>{marker();ask();};
    board.onclick=e=>{if(e.target===board&&steps[step]) marker();};
    repeat.onclick=()=>ask();
    missionTap=respond;
    update();
    repeat.focus({preventScroll:true});
    ask();
  }
  // These two sequences are also part of the scene itself. Restore the egg
  // and signal when returning, even if the child explored without animation.
  function showEgg(button,stage=eggStage) {
    const name=stage===2 ? 'baby-dinosaur' : 'egg';
    button.classList.toggle('cracked',stage>0);
    button.classList.toggle('hatched',stage===2);
    button.setAttribute('aria-label',label(name));
    button.innerHTML=toyArt(name);
    return name;
  }
  function visit(i,guided=false) {
    reset();
    index=(i+names.length)%names.length;
    total=0;
    const id=names[index], scene=littlePlaces[id];
    if(!shopping){
      const key=discoveryKey(id);
      if(!worldDiscoveries.has(key)) worldDiscoveries.set(key,new Set());
      seen=worldDiscoveries.get(key);
    }
    world.classList.add('exploring');
    world.innerHTML='<div class="world-top">'+backButton(shopping||missionPlace?'Quay lại':'Bản đồ')+
      '<button id="world-repeat" aria-label="Nghe lại">'+icon('speaker')+'<span lang="'+study.code+'" id="world-word" aria-live="polite"></span></button>'+
      '<div class="world-controls"><button class="circle" id="world-audio" type="button"><svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><circle cx="7" cy="23" r="5"/><circle cx="23" cy="20" r="5"/><path d="M9 23V7L26 3V20H23V10L12 13V23Z"/><path class="slash" d="M4 3 29 29" stroke="#ea6563" stroke-width="4" stroke-linecap="round"/></svg></button>'+
      '<button class="circle" id="world-hint" aria-label="Gợi ý">'+icon('glow')+'</button></div></div>'+
      '<div class="field-wrap"><div class="field" data-scene="'+id+'" style="'+art(index)+'"></div></div>';
    board=select('.field');
    if(shopping){
      world.insertAdjacentHTML('beforeend','<div class="shopping-list"><span class="shopping-title">Đi chợ</span>'+
        groceries.map(name=>'<span role="img" lang="'+study.code+'" data-fruit="'+name+'" aria-label="'+label(name)+'">'+sceneArt(name)+'</span>').join('')+
        '<button type="button" class="art-btn" id="shopping-done" hidden>✓ Xong</button></div>');
      select('.world-back').onclick=exit;
      select('#shopping-done').onclick=onShoppingDone;
      for(const name of groceries) warmUp(prompt('basket-'+name).src);
    } else {
      world.insertAdjacentHTML('beforeend','<div class="place-stepper"><button type="button" class="circle prev-place" aria-label="Cảnh trước">'+icon('go-back')+'</button>'+
        '<button class="place-name" type="button"><span>'+scene.title+'</span><span class="found-count">Đã tìm <span id="discoveries"></span></span></button>'+
        '<button type="button" class="circle next-place" aria-label="Cảnh tiếp theo">'+icon('go-back')+'</button></div>');
      select('.world-back').onclick=missionPlace?exit:backToMap || map;
      if(!guided && worldMissions[id]){
        const nav=select('.place-stepper');
        const start=document.createElement('button');
        start.type='button';
        start.id='mission-start';
        start.className='art-btn primary';
        start.setAttribute('aria-label','Nhiệm vụ · '+worldMissions[id]);
        start.innerHTML=worldMissions[id]+'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="white"/><path d="M12 8L24 16L12 24Z" fill="#07856c"/></svg>';
        start.prepend(document.querySelector('#lesson-guide img').cloneNode());
        start.onclick=()=>visit(index,true);
        const footer=document.createElement('div');
        footer.className='world-footer';
        nav.replaceWith(footer);
        footer.append(nav,start);
      }
      select('.prev-place').onclick=()=>visit(index-1);
      select('.next-place').onclick=()=>visit(index+1);
      select('.place-name').onclick=backToMap || map;
    }
    select('#world-hint').onclick=hint;
    select('#world-audio').onclick=()=>{ music=!music; bed(); };
    select('#world-audio').hidden=!effects.checked;
    select('#world-repeat').onclick=()=>shopping&&total<groceries.length?shoppingPrompt():tell(...phrase);
    if (id==='supermarket') board.innerHTML='<div class="plank top-shelf"></div><div class="plank"></div>'+
      '<span class="basket-label">Giỏ <output class="items-count" aria-label="Số món trong giỏ">0</output></span>';
    if (id==='ocean') {
      for(let k=0;k<16;k++){
        const bubble=document.createElement('b');
        bubble.className='ocean-air';
        bubble.style.cssText='left:'+(4+k*23%91)+'%;width:'+(0.7+k%4*.45)+'%;animation-duration:'+(5+k%4)+'s;animation-delay:-'+k*.62+'s';
        board.append(bubble);
      }
    }
    if (id==='farm' || id==='dinosaurs') board.insertAdjacentHTML('beforeend','<div class="pollen"></div>');
    for (const [name,x,y,w,type=''] of shopping?shoppingShelf():scene.things) {
      const button=document.createElement('button');
      button.type='button';
      button.className='thing '+type;
      button.dataset.thing=name;
      button.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;--phase:-'+(x%7)*.63+'s';
      button.lang=study.code;
      button.setAttribute('aria-label',label(voiceName(name)));
      if(name==='egg') showEgg(button,guided?0:eggStage);
      else button.innerHTML=sceneArt(name);
      button.onclick=()=>activate(button,name,type);
      if(name==='traffic-light') button.dataset.signal=board.dataset.signal=guided?0:sign;
      board.append(button);
      warmUp(spoken(voiceName(name)).src);
      if(effects.checked){
        warmUp(fxFor(name,type).src);
        for (const take of animalRecordings[name]||[]) warmUp(sound(take).src);
      }
    }
    // Sample the applied preference in the animation loop. Reading the media
    // query there can consume a change before its event reaches syncMotion.
    life=livingWorld(board,()=>!world.classList.contains('no-motion'));
    life.sync();
    if(id==='farm') for(const n of ['chick','chick-2']) warmUp(sound(n).src);
    if (id==='supermarket') for (const n of countWords.slice(1,shopping?4:11)) warmUp(talk(n).src);
    if (id==='home') for(const n of ['moon','sun','open','close','light-on','light-off']) warmUp(talk(n).src);
    board.onclick=e=>{if(e.target===board) hint();};
    bed();
    if(shopping) return shoppingPrompt();
    if(guided) return startMission(id);
    refresh();
    listen(talk(id));
    hintTimer=later(hint,4400);
  }
  function refresh() {
    select('#discoveries').textContent=seen.size+' / '+littlePlaces[names[index]].things.length;
  }
  // A second tap should restart the full hint, even on the same item.
  function highlight(button) {
    clearTimeout(highlightTimer);
    tasks.delete(highlightTimer);
    for(const item of board.querySelectorAll('.look')) item.classList.remove('look');
    button.classList.add('look');
    highlightTimer=later(()=>button.classList.remove('look'),2500);
  }
  function hint(){
    if(!shopping) {
      clearTimeout(hintTimer);
      tasks.delete(hintTimer);
    }
    const options=Array.from(board.querySelectorAll('.thing'));
    const remaining=options.filter(b=>shopping?b.dataset.thing===groceries[total]:!seen.has(b.dataset.thing));
    if(shopping && !remaining.length) return;
    const list=remaining.length?remaining:options;
    if(list.length) highlight(list[Math.floor(Math.random()*list.length)]);
  }
  function animate(node, poses, ms=1250, extra={}) {
    if (!motionOn() || !node) return;
    for (const animation of node.getAnimations?.()||[]) if (!animation.animationName) animation.cancel();
    node.animate(poses.map(transform=>({transform})),{duration:ms,easing:'ease-in-out',...extra});
  }
  const rocking=['rotate(0)','rotate(-12deg)','rotate(9deg)','rotate(-6deg)','rotate(0)'];
  const hop=['translateY(0)','translateY(-27%) rotate(4deg)','translateY(0)','translateY(-12%) rotate(-3deg)','translateY(0)'];
  const nod=['rotate(0)','rotate(7deg)','rotate(0)','rotate(7deg)','rotate(0)'];
  const swim=['translate(0)','translate(23%,-10%) rotate(-9deg)','translate(39%,3%) rotate(8deg)','translate(17%,8%)','translate(0)'];
  function shower(b,kind='star',count=9) {
    if(!motionOn()) return;
    const box=b.getBoundingClientRect(), frame=board.getBoundingClientRect();
    for (let k=0;k<count;k++) {
      const part=document.createElement('i');
      part.className='speck '+kind;
      const angle=2*Math.PI*k/count, reach=(.045+.1*Math.random())*frame.width;
      const vx=Math.cos(angle)*reach, vy=Math.sin(angle)*reach;
      const x=(box.left-frame.left+box.width*.5);
      let y=box.top-frame.top+box.height*.38;
      if(kind==='lava') y=.15*frame.height;
      part.style.left=x+'px';part.style.top=y+'px';
      if(kind==='music') part.textContent=k%2?'♪':'♫';
      if(kind==='hearts') part.textContent='♥';
      board.append(part);
      const ballistic=kind==='lava' || kind==='coin' || kind==='soil';
      const frames=Array.from({length:12},(_,j)=>{
        const t=j/11;
        const h=ballistic ? frame.height*(-.39*t+.53*t*t) : -frame.height*.17*t;
        return {transform:'translate('+vx*t+'px,'+(h+vy*t*.65)+'px) rotate('+(vy*t*1.6)+'deg) scale('+(1.15-.47*t)+')',opacity:Math.min(1,t*7,(1-t)*4)};
      });
      part.animate(frames,{duration:900+k*43, delay:k*36,fill:'both',easing:'ease-out'}).onfinish=()=>part.remove();
    }
  }
  function send(from,target,art) {
    if(!motionOn()) return;
    const a=from.getBoundingClientRect(), b=target.getBoundingClientRect(), f=board.getBoundingClientRect();
    const clone=document.createElement('div');
    clone.className='parcel';
    clone.innerHTML=sceneArt(art);
    clone.style.cssText='top:'+(a.top-f.top)+'px;left:'+(a.left-f.left)+'px;width:'+a.width+'px';
    board.append(clone);
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height*.48-a.top-a.height/2;
    clone.animate(Array.from({length:14},(_,i)=>{
      const t=i/13;
      return {transform:'translate('+dx*t+'px,'+(dy*t-f.height*.67*t*(1-t))+'px) rotate('+t*21+'deg) scale('+(1-.83*t)+')'};
    }),{duration:700,easing:'ease-in-out'}).onfinish=()=>clone.remove();
  }
  function emptyBasket(basket) {
    total=0;
    select('.items-count').textContent='0';
    basket.querySelectorAll('.groceries').forEach(el=>el.remove());
  }
  function addToBasket(basket,name) {
    if (total===10) emptyBasket(basket);
    // Build the pile from the middle out, behind the rim of the basket.
    const item=document.createElement('span');
    item.className='groceries';
    item.style.cssText='left:'+[34,16,53,3,66,25,45,8,62,35][total]+'%;top:'+
      [11,13,12,16,16,5,3,3,6,-4][total]+'%;rotate:'+(total%2?-12:14)+'deg';
    item.innerHTML=sceneArt(name);
    basket.append(item);
    select('.items-count').textContent=++total;
    later(()=>animate(basket.firstElementChild,nod,500),600);
  }
  function activate(button,name,type) {
    clearTimeout(hintTimer);
    stopReaction();
    for(const t of board.querySelectorAll('.look,.selected')) t.classList.remove('look','selected');
    button.classList.add('selected');
    button.classList.remove('acting');
    void button.offsetWidth;
    button.classList.add('acting');
    clearTimeout(button.rest);
    button.rest=later(()=>button.classList.remove('acting'),2250);
    if(shopping) return buy(button,name);
    const slug=voiceName(name);
    if(collectibleAnimals.has(slug)) learningProgress.collect?.(slug);
    if(missionTap) return missionTap(button,name);
    const place=names[index], key=place+'/'+name;
    const animateTap=motionOn();
    const turn=animateTap ? turns.get(key)||0 : 0;
    if(animateTap) turns.set(key,(turn+1)%3);
    button.dataset.turn=turn;
    const reaction=turn ? worldReaction(place,name,canonical(voiceName(name)),turn) : null;
    // A burst from the previous tap must not cover the next face or prop.
    for (const part of board.querySelectorAll('.speck')) part.remove();
    const first=!seen.has(name);
    seen.add(name);
    refresh();
    const thing=n=>board.querySelector('[data-thing="'+n+'"]');
    const nameVoice=spoken(voiceName(name));
    const cue=reaction?.sound ? {src:reaction.sound} : fxFor(name,type,button);
    const cues=[nameVoice,cue];
    let animation=type==='walk'?hop:type==='drive'?null:type==='swim'?swim:rocking;
    const child=button.firstElementChild;
    if (type==='product') {
      const basket=thing('basket');
      send(button,basket,name);
      addToBasket(basket,name);
      cues.push(talk(countWords[total]));
      if (total===10) {
        shower(basket,'coin',14);
        cues.push(sound('checkout'),talk('shopping-done','All done!'));
      }
      animation=nod;
    } else if(type==='drive') {
      if (reaction) {
        // Keep a car in view during the new trick, even after a green light.
        for(const a of button.getAnimations()) a.cancel();
        if(sign===0) cues.push(talk('red-stop','Red, stop!'));
      } else if(sign!==2){
        const distance=sign===0?10:4;
        const pose='translateX('+distance+'%)';
        animate(child,['none',pose,'translateX(-3%)','none'],650);
        if(sign===0) cues.push(talk('red-stop','Red, stop!'));
      } else drive(button);
      if(!reaction && ['fire-truck','police-car'].includes(name)) shower(button,'star',6);
    }
    switch(name) {
      case 'traffic-light': {
        sign=(sign+1)%3;
        button.dataset.signal=sign;
        board.dataset.signal=sign;
        cues.splice(1,0,[talk('red-stop','Red, stop!'),talk('yellow-wait','Yellow, wait!'),talk('green-go','Green, go!')][sign]);
        if(sign===2) board.querySelectorAll('.drive').forEach(drive);
        else board.querySelectorAll('.drive').forEach(b=>b.getAnimations().forEach(a=>a.cancel()));
        animation=null;
        break;
      }
      case 'egg':
        eggStage=(eggStage+1)%3;
        life.mount(button,showEgg(button));
        if (eggStage===1) cues.push(talk('crack',"It's hatching!"));
        if (eggStage===2) {
          cues.splice(0,cues.length,sound('crack'),talk('baby-dinosaur'));
          shower(button,'hearts');
        }
        break;
      case 'volcano':if(!reaction) shower(button,'lava',16);break;
      case 'fossil':
        button.classList.toggle('dug');
        shower(button,'soil',11);
        if(button.classList.contains('dug')) cues.push(talk('found','You found it!'));
        break;
      case 'leaves': case 'hay': {
        const animal=thing(name==='hay'?'cow':'dinosaur');
        send(button,animal,name);
        later(()=>{life.respond(animal,true);shower(animal,'hearts',4);},340);
        cues.splice(1,0,talk(name==='hay'?'feed-cow':'dinosaur-eat',name==='hay'?'Feed the cow!':'Eat the leaves!'),sound('graze'));
        break;
      }
      case 'eggs':
        button.classList.toggle('hatched');
        if (button.classList.contains('hatched')){
          button.innerHTML=toyArt('chick');
          button.setAttribute('aria-label','Chick');
          life.mount(button,'chick');
          learningProgress.collect?.('chick');
          cues.push(talk('chick'),fxFor('chick','',button));
        } else {
          button.innerHTML=toyArt('eggs');
          life.mount(button,'eggs');
          button.setAttribute('aria-label','Eggs');
        }
        break;
      case 'lamp':case 'refrigerator':case 'clock':case 'fan':case 'door':case 'window':
        animation=null;
        button.classList.toggle('on');
        if(name==='lamp'){
          board.classList.toggle('lit');
          cues.push(board.classList.contains('lit')?talk('light-on','Light on!'):talk('light-off','Light off!'));
        } else if(name==='window'){
          const night=board.classList.toggle('night');
          button.innerHTML=night?toyArt('moon'):toyArt('sun');
          cues.push(talk(night?'moon':'sun'));
        } else if(['refrigerator','door'].includes(name)) {
          cues.push(talk(button.classList.contains('on')?'open':'close'));
        }
        break;
      case 'train': animation=['none','translateX(80%)','none'];break;
      case 'ball': animation=['none','translateY(-77%) rotate(72deg)','none','translateY(-33%) rotate(32deg)','none'];break;
      case 'teddy-bear':if(!reaction) shower(button,'hearts',6);break;
      case 'piano':animation=null;if(!reaction) shower(button,'music',6);break;
      case 'dolphin':case 'fish':case 'turtle':case 'octopus':case 'jellyfish':if(!reaction) shower(button,'foam',4);break;
      case 'bubbles':shower(button,'foam',reaction?4:16);cues.push(talk('pop'));animation=['scale(1)','scale(.02)','scale(.05)','scale(1)'];break;
      case 'crab':animation=['none','translateX(-45%)','translateX(45%)','none'];break;
      case 'starfish':if(!reaction) shower(button,'foam',3);break;
      case 'treasure':shower(button,'coin',reaction?4:18);break;
      case 'seashell':case 'sun':if(!reaction) shower(button);break;
      case 'windmill':button.classList.toggle('fast');animation=null;break;
      case 'tractor':animation=['none','translateX(22%)','none'];break;
      case 'bird':case 'butterfly':
        if(reaction) break;
        animation=null;
        animate(child,['none','translate(12%,-28%) rotate(-12deg)','translate(45%,-35%) rotate(4deg)',
          'translate(70%,-18%) scaleX(-1)','translate(32%,-4%) scaleX(-1)','translate(0,4%) scaleX(-1)','none'],2200);
        break;
      case 'helicopter':case 'airplane':case 'pterodactyl':case 'balloon':
        animation=['none','translate(-46%,13%) rotate(-14deg)','translate(29%,6%) rotate(16deg)','none'];
        break;
      case 'basket':
        if(total>0) cues.push(talk(countWords[total]));
        cues.push(sound('checkout'),talk('shopping-done','All done!'));
        emptyBasket(button);
        if(!reaction) shower(button,'coin');
        break;
    }
    if (reaction) endReaction=playWorldReaction(button,reaction,life,stopReaction);
    else if (!life.respond(button) && animation && child?.isConnected) animate(child,animation);
    if (first && seen.size===littlePlaces[names[index]].things.length) {
      shower(button,'star',16);
      cues.push(effect('game-win'));
    }
    listen(...cues);
  }
  function drive(button) {
    const extent=board.clientWidth, x=button.offsetLeft;
    const distance=extent*1.32;
    if(!motionOn())return;
    for(const anim of button.getAnimations())anim.cancel();
    const vehicle=button.firstElementChild;
    const mid=(extent*1.16-x)/distance;
    button.animate([
      {marginLeft:'0px'}, {marginLeft:(distance*mid)+'px',offset:mid},
      {marginLeft:(distance*(mid-1))+'px',offset:mid+.001},{marginLeft:'0px'}
    ],{duration:3450,easing:'linear'});
    animate(vehicle,['translateY(0)','translateY(-2.5%)','translateY(0)'],235,{iterations:14});
  }
  function pause(){pauseMedia(ambience);}
  function syncMotion(){
    if (!motionOn()) {
      stopReaction();
      for (const part of world.querySelectorAll('.speck,.parcel')) part.remove();
      for (const animation of world.getAnimations({subtree:true})) {
        if (!animation.animationName) animation.cancel();
      }
    }
    world.classList.toggle('no-motion',!motionOn());
    life?.sync();
  }
  function visibility(){
    if(document.hidden) pause();
    else if (index>=0 && music && ambience.paused) bed();
  }
  function back(){ if(!shopping && index>=0)map();else exit(); }
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',syncMotion);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',visibility);
  if(shopping) visit(names.indexOf('supermarket'));
  else if(Object.keys(worldMissions).includes(missionPlace))visit(names.indexOf(missionPlace),true);
  else map();
  return {back,close(){
    reset();
    document.removeEventListener('visibilitychange',visibility);
    reduced.removeEventListener('change',syncMotion);
    window.removeEventListener('pagehide',pause);
    window.removeEventListener('pageshow',visibility);
  }};
}
