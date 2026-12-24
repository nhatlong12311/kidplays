// The games share the lessons' audio player, voice speed, art and preferences.
(() => {
  const el = selector => document.querySelector(selector);
  const lessons = el('#lessons'), menu = el('#game-menu'), play = el('#play-game');
  const stage = el('#game-stage'), line = el('#game-line'), replay = el('#replay');
  const prizes = el('#prizes'), sparks = el('#game-sparks');
  const guide = el('#game-guide');
  const finish = el('#game-finish'), pictures = el('.review-pictures'), shop = el('#go-shopping');
  // Food, animal, bite point (% of illustration), spoken request and original tile.
  const meals = {
    carrot: ['Rabbit',78,39,'a carrot',0], banana: ['Monkey',62,33,'a banana',1],
    bamboo: ['Panda',47,46,'some bamboo',2], apple: ['Elephant',22,39,'an apple',3],
    fish: ['Cat',60,19,'a fish',4], bone: ['Dog',50,30,'a bone',5],
    mango: ['Elephant',22,39,'a mango'], blueberries: ['Bear',74,46,'some blueberries'],
    pear: ['Horse',90,25,'a pear'], leaves: ['Giraffe',62,20,'some leaves'],
    peach: ['Pig',10,26,'a peach'], strawberry: ['Goat',80,23,'a strawberry']
  };
  const food = Object.keys(meals);
  const books = [
    {apple: 'Red', sun: 'Yellow', leaf: 'Green'},
    {boat: 'Blue', flag: 'Red', fish: 'Orange'},
    {flower: 'Pink', butterfly: 'Purple', snail: 'Brown'}
  ];
  const praise = {great:'Great job!', yay:'Well done!', beauty:'Wow! Beautiful!', yummy:'Yummy! Thank you!'};
  const cap = word => word[0].toUpperCase() + word.slice(1);
  const shuffled = list => shuffleLesson(list.slice());
  const motionOn = () => motion.checked && !reduced.matches;
  function preferences() {
    play.classList.toggle('no-words', !labels.checked);
    for (const section of [play,menu]) section.classList.toggle('no-motion', !motionOn());
  }
  reduced.addEventListener('change', preferences);

  const voice = (name,text) => study.cue(name,'voice/'+name+'.mp3',text);
  const sound = name => ({src:'effects/'+name+'.mp3'});
  const fx = name => sound('game-'+name);
  const colorVoice = name => study.word('colors',name);
  const talk = (id,text) => study.cue(id.replace(/^match-/,'find-'),'talk/'+id+'.mp3',text);
  const noise = id => ({src:'sounds/'+id+'.mp3'});
  const world = el('#little-world');
  warmUp(fx('pop').src);
  let sequence, round, game, dragging, teachingTimer, ongoingAction, exploring;
  const decks = {};

  // An interrupted utterance must never start the rest of its old queue.
  function hush() {
    if (!sequence) return;
    const previous = sequence;
    sequence = null;
    player.onplaying = null;
    replay.classList.remove('speaking');
    player.onended = player.onerror = null;
    pauseMedia(player);
    if (previous.speech) window.speechSynthesis.cancel();
    previous.cancel?.();
  }
  async function tell(...clipsToPlay) {
    hush();
    const turn = sequence = {};
    for (const cue of clipsToPlay) {
      if (sequence !== turn || document.hidden) break;
      if (!cue.text && !effects.checked) continue;
      const pending = warmUp(cue.src);
      // A new Safari session needs play() in the tap itself, before an await.
      if (pending && playerStarted) {
        await Promise.race([pending, wait(2100)]);
        if (sequence !== turn || document.hidden) break;
      }
      replay.classList.toggle('speaking', !!cue.text);
      await new Promise(resolve => {
        let done = false, started = false, timeout;
        function startClip() {
          if (done || turn!==sequence || started) return;
          started = true;
          cue.onPlay?.(player);
          clearTimeout(timeout);
          timeout = setTimeout(end,turn.speech ? 12500 : playbackLimit());
        }
        const end = () => {
          if (done) return;
          done = true;
          clearTimeout(timeout);
          if (turn === sequence) {
            player.onplaying = null;
            player.onended = player.onerror = null;
            pauseMedia(player);
            if (turn.speech) {
              turn.speech = null;
              window.speechSynthesis.cancel();
            }
          }
          resolve();
        };
        turn.cancel = end;
        const backup = () => {
          if (done || turn !== sequence || turn.speech) return;
          if (!cue.text || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return end();
          player.onplaying = player.onended = player.onerror = null;
          const speech = turn.speech = new SpeechSynthesisUtterance(cue.text);
          speech.lang = cue.lang || 'en-US';
          speech.rate = .86 * speed;
          speech.onstart = startClip;
          speech.onend = finishClip;
          speech.onerror = end;
          window.speechSynthesis.speak(speech);
        };
        function finishClip() {
          if (!done && turn===sequence) cue.onComplete?.();
          end();
        }
        startMedia(player, () => {
          if (done || sequence !== turn) return;
          player.onplaying = startClip;
          player.onended = () => { if (player.ended) finishClip(); };
          timeout = setTimeout(end, cue.text ? 8500 : 5900);
          playRecording(cue.src, cue.text ? speed : 1, backup);
        });
      });
    }
    if (sequence !== turn) return false;
    sequence = null;
    replay.classList.remove('speaking');
    return true;
  }

  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  function clearStage() {
    hush();
    stopReminder();
    if (dragging) releaseDrag();
    ongoingAction?.();
    ongoingAction = null;
    round = null;
    play.classList.remove('finished','warming-up');
    stage.hidden = false;
    finish.hidden = true;
    pictures.replaceChildren();
    stage.replaceChildren();
    sparks.replaceChildren();
  }
  function menuPage() {
    exploring?.close();
    exploring=null;
    world.hidden=true;
    clearStage();
    game = null;
    stopAudio();
    preferences();
    document.body.classList.remove('meadow');
    message.hidden = play.hidden = lessons.hidden = true;
    menu.hidden = false;
    el('#games-home').focus({preventScroll:true});
    // Preload short instructions, including the first tap on a new iPad session.
    prepareFind();
    for (const name of food) warmUp(voice('feed-'+name).src);
    for (const name of ['apple','boat','flower']) warmUp(voice('paint-'+name).src);
    warmUp(voice('hiding').src);
    for (const id of ['hungry','thirsty','sleepy','dirty','cold','sad','clap','nose-action','stomp','up','jump','wave']) warmUp(talk(id).src);
    for (const id of Object.keys(pairings)) warmUp(talk('match-'+id).src);
    for (const name of ['crunch','munch','rustle','peek','splash','pick','star','win','fly','pop']) warmUp(fx(name).src);
    for (const name of ['again','great','yay','beauty','yummy','all-done']) warmUp(voice(name).src);
    tell(fx('pop'));
  }
  function home() {
    clearStage();
    game = null;
    play.hidden = true;
    document.body.classList.remove('meadow');
    menu.hidden = true;
    lessons.hidden = false;
    el('#open-games').focus({preventScroll:true});
  }
  function playLesson(plan) {
    stopAudio();
    message.hidden = lessons.hidden = true;
    const fromPark=startView.enter(home);
    start('find',plan);
    if (fromPark) {
      const back=el('#game-back');
      back.querySelector('span').textContent='Trang chủ';
      back.setAttribute('aria-label','Trang chủ');
    }
  }
  attachPlayground({tell,hush});
  attachToday({tell,hush,playDaily(plan,returnToPlan) {
    screens.enter(()=>{
      clearStage();
      game=null;
      play.hidden=true;
      returnToPlan();
    });
    start('find',plan);
    const back=el('#game-back');
    back.querySelector('span').textContent='Hôm nay';
    back.setAttribute('aria-label','Quay lại bài hôm nay');
  }});
  el('#practice-again').onclick = () => {
    const plan=learningProgress.plan();
    if (!plan) return;
    dialog.close();
    playLesson(plan);
  };
  el('#play-set').onclick = () => playLesson(lessonPlan());
  el('#open-games').onclick = () => {
    const fromPark=startView.enter(home);
    const back=el('#games-home');
    back.querySelector('span').textContent=fromPark?'Trang chủ':'Bé học';
    back.setAttribute('aria-label',fromPark?'Trang chủ':'Quay lại học');
    menuPage();
  };
  el('#games-home').onclick = el('#game-back').onclick = () => screens.back();
  menu.querySelectorAll('[data-game]').forEach(button => button.onclick = () => {
    screens.enter(menuPage);
    start(button.dataset.game);
  });
  guide.onclick=()=>{
    if (!round || round.locked) return;
    stopReminder();
    const r=round;
    r.helped=true;
    r.hint?.();
    tell(...r.question).then(done=>{ if (done && r===round && !r.locked) r.afterQuestion?.(); });
  };
  el('#review-guide').onclick=()=>{
    tell(saoLine('review'));
    if (motionOn()) pulse(el('#review-guide'));
  };
  replay.onclick = () => { if (round && !round.locked) ask(); };
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (exploring || !play.hidden || !menu.hidden) screens.back();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopReminder();
      hush();
    } else if (!play.hidden && play.classList.contains('warming-up')) {
      const remaining=game.plan.pending.filter(item=>unfinished.has(item.word));
      if (remaining.length) previewWords(remaining);
      else next();
    } else if (!play.hidden && round && !round.locked) ask();
  });
  window.addEventListener('pagehide',hush);

  // Deal every item once before building a new shuffled deck.
  function deal(key, choices, avoid = []) {
    const deck = decks[key] ||= [];
    if (!deck.length) {
      deck.push(...shuffled(choices));
      if (deck[0] === deck.last) deck.push(deck.shift());
    }
    const index = deck.findIndex(item => !avoid.includes(item));
    return deck.last = deck.splice(Math.max(0, index), 1)[0];
  }
  function start(mode, plan = null) {
    clearStage();
    preferences();
    if (mode==='world') {
      menu.hidden=play.hidden=true;
      world.hidden=false;
      exploring=openTinyWorld({world, tell, hush, motionOn, exit:()=>screens.back(),
        onVisit:()=>screens.enter(()=>exploring.back()), backToMap:()=>screens.back()});
      return;
    }
    game = {mode, step:0, plan, streak:0, reviews:[]};
    const back = el('#game-back');
    back.querySelector('span').textContent = plan ? 'Bé học' : 'Bé chơi';
    back.setAttribute('aria-label',plan ? 'Quay lại học' : 'Quay lại mục Bé chơi');
    menu.hidden = true;
    play.hidden = false;
    play.dataset.mode = mode;
    document.body.classList.toggle('meadow', ['hide','feed'].includes(mode));
    el('#game-title').textContent = menu.querySelector('[data-game="'+mode+'"]').textContent;
    el('#game-back').focus({preventScroll:true});
    if (plan?.pending?.length) return previewWords(plan.pending);
    next();
  }
  // A partial lesson clip is replayed once, in touch order, before the quiz.
  // Back, Skip and a hidden tab all cancel the queue without granting credit.
  async function previewWords(words) {
    const session=game;
    play.classList.add('warming-up');
    replay.disabled=guide.disabled=true;
    delete play.dataset.step;
    delete play.dataset.answer;
    stage.innerHTML='<section id="listen-first"><h3><i aria-hidden="true"></i>Mình nghe lại nhé!</h3>'+
      '<div class="listen-strip"></div><button type="button" class="art-btn primary" id="skip-listen">'+
      '<svg aria-hidden="true"><use href="#gamepad"/></svg>Chơi ngay</button></section>';
    const strip=el('.listen-strip');
    const cards=words.map(({topic,word})=>{
      const tile=document.createElement('div');
      tile.className='listen-card';
      tile.dataset.word=wordSlug(word);
      tile.append(gamePicture(topic,word));
      if (labels.checked) {
        const title=document.createElement('span');
        title.lang=study.code;
        title.textContent=study.label(topic,word);
        tile.append(title);
      }
      strip.append(tile);
      warmUp(lessonAudio(topic,word).voice);
      return tile;
    });
    const begin=()=>{
      if (game!==session || !stage.contains(strip)) return;
      next();
      replay.focus({preventScroll:true});
    };
    el('#skip-listen').onclick=begin;
    if (coach.checked && !await tell(saoLine('listen'))) return;
    for (const [i,item] of words.entries()) {
      if (game!==session || !stage.contains(strip)) return;
      if (document.hidden) break;
      cards[i].classList.add('current');
      const spoken=await tell({...study.word(item.topic,item.word),
        onComplete:()=>completeWord(item)});
      if (!spoken) return;
      cards[i].classList.remove('current');
    }
    begin();
  }
  function next() {
    const keepPainting = game.mode==='paint' && game.step>0;
    if (!keepPainting) clearStage();
    if (game.step===0) {
      prizes.querySelectorAll('i').forEach(s=>s.className='');
      prizes.setAttribute('aria-label','0 / 3 sao');
    }
    round = {locked:false, mistakes:0, helped:false};
    play.dataset.step = game.step;
    play.classList.remove('success');
    guide.disabled = false;
    guide.classList.remove('nudge');
    replay.disabled = false;
    delete play.dataset.ink;
    delete play.dataset.topic;
    ({find:findScene, feed:feedScene, hide:hideScene, paint:paintScene,
      care:careScene, move:moveScene, match:matchScene})[game.mode]();
    play.dataset.answer = String(round.answer);
    ask();
  }
  function stopReminder() {
    clearTimeout(teachingTimer);
    replay.classList.remove('inviting');
  }
  async function ask() {
    const r = round;
    stopReminder();
    line.lang = study.code;
    line.textContent = r.question[0].text;
    r.onReplay?.();
    const finished = await tell(...r.question);
    // Allow time to process even a slow question. An invitation to listen
    // again is never counted as help and never highlights an answer.
    if (!finished || r !== round || r.locked || document.hidden) return;
    r.afterQuestion?.();
    if (!r.hint || dragging) return;
    teachingTimer = setTimeout(() => {
      if (r !== round || r.locked || document.hidden || dragging || sequence) return;
      replay.classList.add('inviting');
      if (!r.reminded && coach.checked) tell(saoLine('replay'));
      r.reminded = true;
    }, level.value === 'start' ? 6000 : 7500);
  }
  function pulse(element, name='nudge') {
    element.classList.remove(name);
    void element.getBoundingClientRect();
    element.classList.add(name);
    if (!motionOn()) setTimeout(()=>element.classList.remove(name),1700);
  }
  async function retry(element, words, text) {
    const r = round;
    r.mistakes++;
    if (game.mode==='find' && r.mistakes===1) learningProgress.missed(r.targetWord);
    pulse(guide);
    if (study.code!=='en') text=words.map(cue=>cue.text).filter(Boolean).join(' · ');
    if (coach.checked && r.mistakes===2) words=[...words,saoLine('again')];
    r.helped = true;
    pulse(element);
    stopReminder();
    line.textContent = text;
    const done = await tell(...words);
    if (done && round === r && !r.locked) {
      ask();
      if (game.mode !== 'find' || r.mistakes >= 2) r.hint?.();
      else if (stage.querySelectorAll('.find-pack button').length > 2) element.classList.add('less-likely');
    }
  }
  function burst(element, count=16, colors=['#ffca18','#ff7997','#fff','#43bdfa','#83d54b']) {
    if (!motionOn()) return;
    const box = element.getBoundingClientRect();
    for (let i=0; i<count; i++) {
      const bit = document.createElement('i');
      sparks.append(bit);
      const a = 2*Math.PI*i/count, r = (40+Math.random()*100) * Math.min(1,innerWidth/700);
      const dx = r*Math.cos(a), dy = r*Math.sin(a)-60;
      bit.style.cssText = 'left:'+(box.left+box.width/2)+'px;top:'+(box.top+box.height/2)+'px;background:'+colors[i%colors.length];
      const anim = bit.animate(Array.from({length:13}, (_,n)=>{
        const t = n/12;
        return {transform:'translate('+dx*t+'px,'+(dy*t + 135*t*t)+'px) rotate('+t*460+'deg) scale('+(1.2-.55*t)+')',opacity:Math.min(1,4*(1-t))};
      }), {duration:740+Math.random()*340,easing:'ease-out'});
      anim.onfinish = () => bit.remove();
    }
  }
  function earn(item) {
    const r = round;
    r.locked = true;
    if (game.mode==='find') learningProgress.answer(r.targetWord,r.mistakes ? 'miss' : r.helped ? 'hint' : 'solo');
    if (game.mode==='hide') learningProgress.collect(wordSlug(r.targetWord.word));
    game.reviews.push(r);
    game.streak = r.helped ? 0 : game.streak + 1;
    replay.disabled = guide.disabled = true;
    stopReminder();
    hush();
    play.classList.add('success');
    for (const hint of stage.querySelectorAll('.hint, .paint-hint, .rustling')) {
      hint.classList.remove('hint','paint-hint','rustling');
    }
    const prize = prizes.children[game.step];
    prize.className = 'earned';
    prizes.setAttribute('aria-label', (game.step+1)+' / 3 sao');
    burst(item);
    burst(prize,9);
    if (game.step===2) burst(prizes,22);
    return r;
  }
  const starSound = () => fx(game.step===2 ? 'win' : 'star');
  async function advance(r, cues, minTime=1600) {
    await Promise.all([tell(...cues), wait(minTime)]);
    if (r !== round) return;
    ongoingAction?.();
    ongoingAction = null;
    if (game.step === 2) return showReview();
    game.step++;
    next();
  }

  // Rebuild only the three illustrations needed here. Retain the finished
  // coloring page itself so each painted object can be tapped again.
  function reviewItem(r) {
    const id = r.answer, word = cap(String(id).replaceAll('-',' '));
    switch (game.mode) {
      case 'find': case 'hide': {
        const {topic, word:title} = r.targetWord;
        return [gamePicture(topic,title),study.word(topic,title)];
      }
      case 'feed': return [foodPicture(id),foodName(id)];
      case 'care': {
        const node=document.createElement('span');
        node.innerHTML=toyArt(id);
        return [node.firstElementChild,talk(id,word)];
      }
      case 'move': {
        const node=document.createElement('span');
        node.className='little-pal';
        node.innerHTML=tinyFriend(id);
        return [node,r.question[0]];
      }
      case 'match': return [gamePicture('shapes',word),study.word('shapes',word)];
    }
  }
  function replayReview(button,cue) {
    const tip=el('.review-tip');
    if (labels.checked) {
      tip.lang=study.code;
      tip.textContent=cue.text;
    }
    for (const old of play.querySelectorAll('.listening')) old.classList.remove('listening');
    button.classList.add('listening');
    tell(cue).then(done=>{ if (done) button.classList.remove('listening'); });
  }
  function showReview() {
    learningProgress.finish();
    const coloring=game.mode==='paint';
    play.classList.add('finished');
    finish.hidden=false;
    stage.hidden=!coloring;
    pictures.hidden=coloring;
    el('.review-tip').lang='vi';
    el('.review-tip').textContent=coloring ? 'Chạm vào tranh để nghe lại nhé!' : 'Chạm hình và nói cùng mình nhé!';
    el('#play-again span').textContent=coloring?'Tô tiếp':'Chơi nữa';
    if (coloring) {
      for (const area of stage.querySelectorAll('[data-paint]')) {
        const name=area.dataset.paint;
        const cue=voice('review-'+name,books[game.index][name]+' '+name);
        warmUp(cue.src);
        area.setAttribute('aria-label',cue.text);
        area.dataset.review=name;
        area.addEventListener('click',()=>replayReview(area,cue));
        area.addEventListener('keydown', e=>{
          if (e.key==='Enter' || e.key===' ') replayReview(area,cue);
        });
      }
    } else {
      stage.replaceChildren();
      for (const r of game.reviews) {
        const [picture,cue]=reviewItem(r);
        const title=cue.text;
        warmUp(cue.src);
        const button=document.createElement('button');
        button.type='button';
        button.dataset.review=r.answer;
        button.lang=study.code;
        button.setAttribute('aria-label',title);
        const art=document.createElement('span');
        art.className='review-art';
        art.append(picture);
        const caption=document.createElement('span');
        caption.className='review-name';
        caption.textContent=title;
        button.append(art,caption);
        button.onclick=()=>replayReview(button,cue);
        pictures.append(button);
      }
    }
    suggestMission();
    shop.hidden=!game.reviews.every(r=>r.targetWord?.topic==='fruits');
    if (coach.checked) tell(saoLine('bravo'));
    el('#finish-title').focus({preventScroll:true});
  }
  // Offer one relevant destination on a completed round. The rest remain
  // available through the normal map, without replacing free exploration.
  const expedition=el('#go-mission');
  const paths={
    dinosaurs:['Dinosaur'], ocean:['Dolphin','Turtle','Fish','Octopus','Crab','Starfish','Jellyfish'],
    farm:['Cow','Horse','Goat','Sheep','Pig','Chick','Butterfly','Rooster','Tractor'],
    home:['Ball','Teddy bear','Train','Lamp','Clock','Book','Refrigerator','Cat'],
    city:['Fire truck','Police car','Bus','Bicycle','Car','Airplane','Helicopter','Truck']
  };
  const destinations={farm:'Nông trại',ocean:'Đại dương',dinosaurs:'Khủng long',home:'Dọn đồ',city:'Đèn xanh'};
  function suggestMission() {
    const words=game.reviews.map(r=>r.targetWord?.word);
    const score=id=>paths[id].filter(w=>words.includes(w)).length;
    const id=Object.keys(paths).sort((a,b)=>score(b)-score(a))[0];
    expedition.hidden=!score(id);
    if (expedition.hidden) return;
    const preview={farm:['animals','Cow'],ocean:['animals','Dolphin'],home:['things','Teddy bear'],
      dinosaurs:['animals','Dinosaur'],city:['vehicles','Fire truck']};
    expedition.dataset.mission=id;
    expedition.setAttribute('aria-label','Nhiệm vụ · '+worldMissions[id]);
    expedition.replaceChildren(gamePicture(...preview[id]),destinations[id]);
  }
  function visitFromReview(button,options) {
    hush();
    screens.enter(()=>{
      exploring.close();
      exploring=null;
      world.hidden=true;
      play.hidden=false;
      button.focus({preventScroll:true});
    });
    play.hidden=true;
    world.hidden=false;
    exploring=openTinyWorld({world,tell,hush,motionOn,...options,exit:()=>screens.back()});
  }
  shop.onclick=()=>visitFromReview(shop,{shoppingList:game.reviews.map(r=>r.targetWord.word)});
  expedition.onclick=()=>visitFromReview(expedition,{missionPlace:expedition.dataset.mission});
  el('#finish-home').onclick=startView.goHome;
  el('#play-again').onclick=()=>{
    if (game.plan) {
      // Let the child revisit tricky words before changing the set.
      const ordered=shuffled(game.reviews).sort((a,b)=>Number(b.helped)-Number(a.helped));
      game.plan.targets=ordered.map(r=>r.targetWord);
    }
    game.step=0;
    game.reviews=[];
    next();
    replay.focus({preventScroll:true});
  };

  function foodPicture(name) {
    const tile = meals[name][4];
    if (tile !== undefined || name === 'leaves') {
      const holder = document.createElement('span');
      holder.innerHTML = name === 'leaves' ? toyArt(name) : item(tile);
      return holder.firstElementChild;
    }
    return gamePicture('fruits', cap(name));
  }
  function item(index) {
    return '<span class="play-item" aria-hidden="true" style="--left:'+(index%3)*50+'%;--top:'+Math.floor(index/3)*50+'%"></span>';
  }
  function options(all, right, count) {
    return shuffled([right,...shuffled(all.filter(n=>n!==right)).slice(0,count-1)]);
  }

  // One shuffled cycle of seven topics, with a separate word deck for each.
  // Avoid both recent topics even when a three-star game crosses a cycle boundary.
  const recentTopics = [];
  let introductoryShapes = true;
  const pluralWords = ['Grapes','Blueberries','Cherries','Shoes','Scissors','Teeth','Toes'];
  let upcoming;
  function prepareFind() {
    if (upcoming) {
      if (upcoming.variant!==study.variant) upcoming=findPrompt(upcoming);
      return;
    }
    const topic = deal('find-topics', Object.keys(lessonBank), recentTopics);
    const word = deal('find-'+topic, lessonBank[topic]);
    upcoming = findPrompt({topic,word});
  }
  function findPrompt({topic,word}) {
    const color = topic === 'colors';
    const question = color ? 'Find the color '+word.toLowerCase()+'!' :
      'Where '+(pluralWords.includes(word) ? 'are' : 'is')+' the '+word.toLowerCase()+'?';
    const cue = findCue(topic,word,question);
    warmUp(cue.src);
    return {topic, word, cue, variant:study.variant};
  }

  // Keep the activity about the spoken word. A single paint swatch among
  // objects would let a child guess by category without knowing its color.
  const similarPictures = [['Bear','Teddy bear'], ['Star','Starfish']];
  function comparable(choices,topic,name) {
    // Two different pictures may have the same name, e.g. 배 (pear or boat).
    const label=study.label(topic,name);
    return !choices.some(card=>card.word===name || study.label(card.topic,card.word)===label ||
      similarPictures.some(pair=>pair.includes(name) && pair.includes(card.word)));
  }
  const concept = topic=>topic==='colors' || topic==='shapes';
  let lastBoard = [];
  function mixedPictures(topic, word, count, nextWord) {
    const choices = [{topic, word}];
    const add=id=>{
      const name=shuffled(lessonBank[id]).find(name=>
        name!==nextWord && !lastBoard.includes(name) && comparable(choices,id,name));
      if (name) choices.push({topic:id,word:name});
    };
    // With two choices both must be plausible. Keep larger rounds varied.
    const related=concept(topic) ? count : Math.min(count, count>=4 ? 3 : 2);
    for(let n=1;n<related;n++) add(topic);
    const others=shuffled(Object.keys(lessonBank).filter(id=>id!==topic));
    for(const id of others) {
      if (choices.length===count) break;
      add(id);
    }
    lastBoard=choices.map(item=>item.word);
    return shuffled(choices);
  }
  function practicePictures(plan,answer,count) {
    const choices=[answer];
    const familiar=[...shuffled(plan.targets),...shuffled(plan.pool)];
    const same=familiar.filter(item=>item.topic===answer.topic);
    const extras=shuffled(lessonBank[answer.topic]).map(word=>({topic:answer.topic,word}));
    // A review may span several topics. Prefer already heard alternatives,
    // but never let a lone shape, color, or animal give the answer away.
    const pool=concept(answer.topic) || same.length<2
      ? [...same,...extras] : [...same,...familiar,...extras];
    for(const item of pool) {
      if (choices.length===count) break;
      if (comparable(choices,item.topic,item.word)) choices.push(item);
    }
    return shuffled(choices);
  }
  function choiceCount() {
    if (level.value === 'challenge') return [3,4,6][game.step];
    if (level.value === 'start') return game.streak < 2 ? 2 : 3;
    return game.streak < 2 ? 3 : game.streak < 4 ? 4 : 6;
  }
  function findScene() {
    const plan = game.plan;
    let target;
    if (plan) {
      target = findPrompt(plan.targets[game.step]);
    } else {
      prepareFind();
      target = upcoming;
      upcoming = null;
      recentTopics.unshift(target.topic);
      recentTopics.length = Math.min(2, recentTopics.length);
      prepareFind();
    }
    const {topic,word,cue} = target;
    play.dataset.topic = topic;
    round.answer = wordSlug(word);
    round.question = [cue];
    round.targetWord = {topic,word};
    const count = choiceCount();
    // Start with the pictures the child touched, then add familiar distractors.
    const choices = plan
      ? practicePictures(plan,plan.targets[game.step],count)
      : mixedPictures(topic,word,count,upcoming.word);
    const pack = document.createElement('div');
    pack.className='find-pack pack-'+choices.length;
    stage.append(pack);
    choices.forEach(({topic:cardTopic,word:choice},index) => {
      const slug = wordSlug(choice);
      const audio = lessonAudio(cardTopic, choice);
      const noun = {src:audio.voice,text:audio.text,lang:audio.lang};
      const option = document.createElement('button');
      option.dataset.topic = cardTopic;
      option.dataset.word = slug;
      option.setAttribute('aria-label',noun.text);
      option.lang = study.code;
      const picture = gamePicture(cardTopic,choice,index);
      option.append(picture);
      pack.append(option);
      const right = cardTopic===topic && choice===word;
      const original = cardTopic==='animals' && topics.animals.includes(choice);
      const retryText = original ? "That's "+(slug==='elephant'?'an ':'a ')+slug+'. Try again!' :
        choice+'. Try again!';
      const wrongCues = original && study.code==='en' ? [voice('try-'+slug,retryText)] : [noun,voice('again','Try again!')];
      if (right) {
        round.hint = () => pulse(option,'hint');
        warmUp(noun.src);
        warmUp(audio.effects[0]);
      } else warmUp(wrongCues[0].src);
      option.onclick = () => {
        if (round.locked) return;
        if (!right) return retry(option,wrongCues,retryText);
        const r = earn(option);
        option.classList.add('found');
        if (original && choice!=='Panda') picture.classList.add('alternate');
        if (motionOn()) ongoingAction = showAction(picture,choice,1250);
        const cheer = game.step % 2 ? 'yay':'great';
        line.textContent = noun.text+'! '+study.text(cheer,praise[cheer]);
        advance(r,[{src:audio.effects[0]},noun,voice(cheer,praise[cheer])]);
      };
    });
  }

  function feedScene() {
    const answer = round.answer = deal('feed',food);
    const [name,x,y,request] = meals[answer];
    round.question = [voice('feed-'+answer,'I want '+request+'!')];
    stage.innerHTML = '<div class="diner"><div id="hungry">'+
      '<span class="bite" style="left:'+x+'%;top:'+y+'%"></span><span class="wish"></span>'+
      '</div></div><div class="dishes"></div>';
    const hungry = stage.querySelector('#hungry');
    hungry.prepend(gamePicture('animals',name,0,['Cat','Rabbit'].includes(name)));
    const wish=hungry.querySelector('.wish');
    wish.append(foodPicture(answer));
    wish.hidden=level.value!=='start';
    const tray = stage.querySelector('.dishes');
    for (const snack of options(food,answer,3)) {
      const dish = document.createElement('button');
      dish.dataset.food=snack;
      dish.lang=study.code;
      dish.setAttribute('aria-label',foodName(snack).text);
      dish.append(foodPicture(snack));
      dish.onpointerdown=grab;
      dish.onpointermove=drag;
      dish.onpointercancel=dish.onlostpointercapture=e=>{
        if (dragging?.id===e.pointerId) releaseDrag();
      };
      dish.onpointerup=drop;
      // Synthesized clicks from touch or mouse are handled on pointerup.
      dish.onclick=e=>{ if (!e.detail && !e.pointerType && !round.locked && !dragging) feed(dish); };
      if (snack===answer) round.hint=()=>{
        wish.hidden=false;
        pulse(dish,'hint');
      };
      tray.append(dish);
    }
  }
  function grab(e) {
    if (round.locked || dragging || e.button!==0 || !e.isPrimary) return;
    e.preventDefault();
    const dish=e.currentTarget;
    const release=holdPointer(e,releaseDrag);
    if (!release) return;
    dragging = {release,id:e.pointerId,dish,x:e.clientX,y:e.clientY,offsetX:0,offsetY:0};
    dish.classList.add('lift');
    stopReminder();
  }
  function drag(e) {
    if (dragging?.id!==e.pointerId) return;
    const d=dragging;
    d.offsetX=e.clientX-d.x;
    d.offsetY=e.clientY-d.y;
    d.dish.firstElementChild.style.transform='translate('+d.offsetX+'px,'+d.offsetY+'px) scale(1.12)';
  }
  function releaseDrag() {
    const {dish,release}=dragging;
    dragging=null;
    release();
    dish.classList.remove('lift');
    dish.firstElementChild.style.removeProperty('transform');
  }
  function drop(e) {
    if (dragging?.id!==e.pointerId) return;
    drag(e);
    const d=dragging;
    const zone=el('#hungry').getBoundingClientRect();
    const near=e.clientX>zone.left-zone.width*.38 && e.clientX<zone.right+zone.width*.38 &&
      e.clientY>zone.top-35 && e.clientY<zone.bottom+38;
    releaseDrag();
    if (near || Math.hypot(d.offsetX,d.offsetY)<32) feed(d.dish,d.offsetX,d.offsetY);
    else ask();
  }
  function foodName(id) {
    const title=cap(id);
    if (id==='bone' || id==='bamboo') return voice('food-'+id,title);
    return lessonBank.fruits.includes(title) ? study.word('fruits',title) : talk(id,title);
  }
  async function feed(dish,dx=0,dy=0) {
    if (dish.dataset.food!==round.answer) {
      const id=dish.dataset.food;
      const title=cap(id);
      const name=foodName(id);
      return retry(dish,[name,voice('again','Try again!')],title+'. Try again!');
    }
    const hungry=el('#hungry'), bite=el('#hungry .bite');
    const r=earn(hungry);
    const snack=dish.firstElementChild;
    const from=snack.getBoundingClientRect(), to=bite.getBoundingClientRect();
    const x=to.left-from.left-from.width/2, y=to.top-from.top-from.height/2;
    dish.classList.add('served');
    if (motionOn()) {
      snack.animate(Array.from({length:13},(_,k)=>{
        const t=k/12;
        return {transform:'translate('+(dx+(x-dx)*t)+'px,'+(dy+(y-dy)*t-155*t*(1-t))+'px) scale('+(1-.48*t)+') rotate('+t*30+'deg)'};
      }),{duration:410,fill:'forwards',easing:'ease-in-out'});
    }
    await Promise.all([tell(fx('fly')), wait(motionOn()?405:100)]);
    if (r!==round) return;
    if (motionOn()) {
      // The food recedes in three steps, timed with the crunches.
      const bites = [0,.08,.19,.36,.47,.65,.77,1].map((offset,i)=>({
        offset, transform:'translate('+x+'px,'+y+'px) rotate(30deg) scale('+[.52,.52,.37,.37,.21,.21,0,0][i]+')'
      }));
      snack.animate(bites,{duration:690,fill:'forwards'});
      for (const ms of [50,250,450]) setTimeout(()=>{
        if (r===round) burst(bite,5,['#ffd053','#fff7e4','#e8a451']);
      },ms);
    } else snack.hidden=true;
    hungry.classList.add('eating');
    if (r.answer==='banana') hungry.querySelector('.play-picture').classList.add('alternate');
    hungry.insertAdjacentHTML('beforeend','<div class="love" aria-hidden="true">'+
      '<svg viewBox="0 0 36 32"><path d="M18 30C-19 7 11 -6 18 8C25 -6 55 7 18 30" stroke="white" stroke-width="2" fill="#ff627c"/></svg>'.repeat(3)+'</div>');
    line.textContent=study.text('yummy',praise.yummy);
    advance(r,[fx(['banana','fish','mango','blueberries','peach','strawberry'].includes(r.answer)?'munch':'crunch'),voice('yummy',praise.yummy),starSound()],1900);
  }

  function hideScene() {
    const word=deal('hide',lessonBank.animals);
    const name=wordSlug(word);
    round.targetWord={topic:'animals',word};
    const call={src:lessonAudio('animals',word).effects[0]};
    warmUp(call.src);
    warmUp(voice('peek-'+name).src);
    const index=round.answer=deal('hide-spots',[0,1,2]);
    stage.innerHTML='<div class="grove"></div>';
    const grove=stage.firstElementChild;
    shuffled([6,7,8]).forEach((prop,i)=>{
      const spot=document.createElement('button');
      spot.dataset.hide=i;
      spot.setAttribute('aria-label',['Bụi hoa','Gốc cây','Giỏ mây'][prop-6]);
      if (i===index) {
        spot.dataset.topic='animals';
        spot.append(gamePicture('animals',word,0,['Cat','Rabbit','Lion','Monkey'].includes(word)));
        round.hint=()=>pulse(spot,'rustling');
      }
      spot.insertAdjacentHTML('beforeend',item(prop));
      spot.onclick=()=>{
        if (round.locked || spot.classList.contains('empty')) return;
        if (i!==index) {
          spot.classList.add('empty');
          burst(spot,7,['#f7d151','#b8eb67','#7bce5b']);
          return retry(spot,[fx('rustle'),voice('again','Try again!')],'Try again!');
        }
        const r=earn(spot);
        spot.classList.add('uncovered');
        if (motionOn()) ongoingAction=showAction(spot.firstElementChild,word,1450);
        const text='Peekaboo! It’s '+(/^[aeiou]/.test(name)?'an ':'a ')+name+'!';
        const peek=voice('peek-'+name,text);
        line.textContent=peek.text;
        advance(r,[fx('peek'),peek,call]);
      };
      grove.append(spot);
    });
    round.question=effects.checked
      ? [voice('hiding','Who’s hiding?'),fx('rustle'),call]
      : [findPrompt(round.targetWord).cue];
  }

  function paintScene() {
    if (game.step===0) game.index=deal('books',[0,1,2]);
    const book=books[game.index];
    const name=round.answer=Object.keys(book)[game.step];
    const color=book[name];
    play.dataset.ink=color.toLowerCase();
    const question='Color the '+name+' '+color.toLowerCase()+'.';
    round.question=[voice('paint-'+name,question)];
    if (!game.step) {
      for (const key of Object.keys(book)) warmUp(voice('paint-'+key).src);
      stage.innerHTML='<div class="color-page">'+gameColorScene(game.index)+'</div><div class="paints"></div>';
      for (const ink of shuffled(Object.values(book))) {
        const button=document.createElement('button');
        button.dataset.color=ink.toLowerCase();
        button.style.setProperty('--ink',paints[ink]);
        button.setAttribute('aria-label',study.label('colors',ink));
        button.setAttribute('aria-pressed','false');
        button.lang=study.code;
        button.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="m31 52 13 13 26-30" stroke="white" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        button.onclick=()=>{
          if (round.locked) return;
          round.chosen=button;
          for (const swatch of stage.querySelectorAll('[data-color]')) swatch.setAttribute('aria-pressed',swatch===button);
          line.textContent=round.question[0].text;
          tell(colorVoice(ink),fx('pick'));
          round.hint();
        };
        warmUp(colorVoice(ink).src);
        stage.querySelector('.paints').append(button);
      }
      for (const area of stage.querySelectorAll('[data-paint]')) {
        area.addEventListener('click',()=>fill(area));
        area.addEventListener('keydown',e=>{
          if (e.key==='Enter' || e.key===' ') { e.preventDefault(); fill(area); }
        });
      }
    }
    for (const swatch of stage.querySelectorAll('[data-color]')) swatch.setAttribute('aria-pressed','false');
    round.target=stage.querySelector('[data-paint="'+name+'"]');
    round.swatch=stage.querySelector('[data-color="'+color.toLowerCase()+'"]');
    round.hint=()=>{
      const selected=round.chosen;
      const target=!selected || selected!==round.swatch ? round.swatch:round.target;
      pulse(target,target===round.swatch?'hint':'paint-hint');
    };
  }
  function fill(area) {
    if (round.locked || area.classList.contains('filled')) return;
    if (!round.chosen) {
      ask();
      round.hint();
      return;
    }
    if (round.chosen!==round.swatch || area!==round.target) {
      round.hint();
      return retry(round.chosen,[voice('again','Try again!')],'Try again!');
    }
    const r=earn(area);
    area.classList.remove('paint-hint');
    area.style.setProperty('--paint',r.swatch.style.getPropertyValue('--ink'));
    area.classList.add('filled');
    if (game.step===2) stage.querySelector('.book-scene').classList.add('complete');
    const cheer=['great','yay','beauty'][game.step];
    line.textContent=study.text(cheer,praise[cheer]);
    advance(r,[fx('splash'),voice(cheer,praise[cheer]),starSound()]);
  }

  // A tap works just like a successful drop for small hands.
  function draggable(piece, onRelease) {
    let drag;
    function cancel() {
      if (!drag) return;
      const {release}=drag;
      drag=null;
      release();
      piece.style.transform='';
      piece.classList.remove('carrying');
    }
    piece.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0 || round.locked || drag) return;
      e.preventDefault();
      const release=holdPointer(e,cancel);
      if (!release) return;
      drag={release,x:e.clientX,y:e.clientY,id:e.pointerId};
      piece.classList.add('carrying');
    };
    piece.onpointermove=e=>{
      if (drag?.id===e.pointerId)
        piece.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px) scale(1.08)';
    };
    piece.onpointerup=piece.onlostpointercapture=piece.onpointercancel=e=>{
      if (drag?.id!==e.pointerId) return;
      const isTap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<25;
      cancel();
      if (e.type==='pointerup' && piece.isConnected && !round.locked) onRelease(isTap ? null:e);
    };
    piece.onclick=e=>{ if (!e.detail && !e.pointerType && !round.locked) onRelease(null); };
  }

  // Emotion, request, prop, response and motion are paired, so the same
  // character reacts to what the child chooses.
  const needs = {
    hungry:["I'm hungry!",'rice','fed',"Yummy! I'm full!",fx('munch')],
    thirsty:["I'm thirsty!",'water','drinking','Water! Thank you!',noise('drink')],
    sleepy:["I'm sleepy!",'blanket','asleep','Good night!',noise('sleep')],
    dirty:["I'm dirty!",'soap','clean','All clean!',noise('wash')],
    cold:["I'm cold!",'coat','warm','I feel warm!',noise('coat')],
    sad:["I'm sad.",'teddy-bear','hug','I love hugs!',noise('hug')]
  };
  const props=Object.values(needs).map(row=>row[1]);
  function careScene() {
    const need=deal('needs',Object.keys(needs));
    const [question,prop,result,response,clip]=needs[need];
    round.answer=prop;
    round.question=[talk(need,question)];
    stage.innerHTML='<div class="little-pal">'+tinyFriend(need)+'</div><div class="care-items"></div>';
    const pal=stage.firstElementChild, tray=stage.lastElementChild;
    for (const id of options(props,prop,3)) {
      const button=document.createElement('button');
      button.lang=study.code;
      button.dataset.care=id;
      const label=study.text(id,cap(id.replace('-',' ')));
      button.setAttribute('aria-label',label);
      button.innerHTML=toyArt(id);
      tray.append(button);
      if (id===prop) round.hint=()=>pulse(button,'hint');
      warmUp(talk(id).src);
      draggable(button,e=>{
        if (e && e.clientY>tray.getBoundingClientRect().top+20) return;
        if (id!==prop) return retry(button,[talk(id,label),voice('again','Try again!')],'Try again!');
        const r=earn(pal);
        button.classList.add('right-choice');
        pal.innerHTML=tinyFriend(result);
        line.textContent=study.text(result,response);
        advance(r,[talk(id,label),clip,talk(result,response)],2350);
      });
    }
    warmUp(clip.src);
    warmUp(talk(result).src);
  }

  const moves={
    clap:'Clap your hands!',nose:'Touch your nose!',stomp:'Stomp your feet!',
    up:'Hands up!',jump:'Jump like a rabbit!',wave:'Wave hello!'
  };
  function moveScene() {
    const name=round.answer=deal('actions',Object.keys(moves));
    round.question=[talk(name==='nose'?'nose-action':name,moves[name]),noise(name)];
    warmUp(noise(name).src);
    stage.innerHTML='<div class="follow"><div class="little-pal"></div></div>'+
      '<button type="button" class="art-btn" id="did-it"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="m5 15 6 6 12-14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>Bé làm được rồi!</button>';
    const pal=stage.querySelector('.little-pal');
    const button=stage.lastElementChild;
    // Let the child hear the action before accepting self-confirmation.
    button.disabled=true;
    round.onReplay=()=>{pal.innerHTML=tinyFriend(name);};
    round.afterQuestion=()=>{button.disabled=false;};
    round.hint=()=>pulse(button,'hint');
    button.onclick=()=>{
      if (round.locked) return;
      const r=earn(pal);
      const cheer=game.step===2 ? voice('all-done','You did it!') : voice('great',praise.great);
      line.textContent=cheer.text;
      advance(r,[cheer,starSound()]);
    };
  }

  const pairings={circle:'ball',triangle:'pizza',rectangle:'book',square:'box',oval:'mirror',star:'star',
    heart:'cookie',diamond:'kite',crescent:'moon',semicircle:'watermelon',pentagon:'house',hexagon:'honeycomb'};
  function matchScene() {
    const shapes=Object.keys(pairings);
    const basic = ['circle','square','triangle'];
    const simple = level.value === 'start' || (level.value === 'auto' && introductoryShapes);
    const shape=round.answer=simple ? deal('starter',basic) : deal('match',shapes);
    if (simple && !decks.starter.length) introductoryShapes = false;
    const item=pairings[shape];
    const term=item==='star' ? study.word('shapes','Star') :
      item==='watermelon' ? study.word('fruits','Watermelon') : talk(item,cap(item));
    const artwork=()=>matchArt(shape) || toyArt(item);
    round.question=[talk('match-'+shape,'Find the '+shape+'!'),term];
    warmUp(term.src);
    warmUp(noise('fit').src);
    stage.innerHTML='<div id="sockets"></div><button id="piece">'+artwork()+'</button>';
    const sockets=stage.firstElementChild, piece=stage.lastElementChild;
    piece.lang=study.code;
    piece.setAttribute('aria-label',study.text(item,item));
    for (const key of options(simple ? basic : shapes,shape,3)) {
      const slot=document.createElement('button');
      slot.dataset.slot=key;
      slot.lang=study.code;
      const shapeName=study.word('shapes',cap(key));
      slot.setAttribute('aria-label',shapeName.text);
      slot.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true">'+cutouts[cap(key)][1]+'</svg>';
      sockets.append(slot);
      if (key===shape) round.hint=()=>pulse(slot,'hint');
      slot.onclick=()=>{
        if (round.locked) return;
        if (key!==shape) return retry(slot,[shapeName,voice('again','Try again!')],'Try again!');
        const r=earn(slot);
        line.textContent=shapeName.text+'!';
        const a=piece.getBoundingClientRect(), b=slot.getBoundingClientRect();
        piece.style.transform='translate('+(b.left-a.left+(b.width-a.width)/2)+'px,'+(b.top-a.top+(b.height-a.height)/2)+'px)';
        slot.classList.add('matched');
        setTimeout(()=>{
          if (r!==round) return;
          slot.insertAdjacentHTML('beforeend',artwork());
          piece.style.visibility='hidden';
        },motionOn()?290:0);
        advance(r,[noise('fit'),shapeName,starSound()]);
      };
    }
    draggable(piece,e=>{
      if (!e) { tell(term); round.hint(); return; }
      const slot=Array.from(sockets.children).find(child=>{
        const b=child.getBoundingClientRect();
        return e.clientX>=b.left-6 && e.clientX<=b.right+6 && e.clientY>=b.top-8 && e.clientY<=b.bottom+8;
      });
      if (slot) slot.click(); else round.hint();
    });
  }
})();
