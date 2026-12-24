// This screen shares the same audio element, lesson illustrations and Back stack.
function attachToday({tell,hush,playDaily}) {
  const get=id=>document.getElementById(id);
  const lessons=get('lessons'), today=get('today'), title=get('today-title');
  const planView=get('today-plan'), album=get('animal-album');
  const message=get('today-message'), opener=get('open-today');
  const albumSize=lessonBank.animals.length;
  let daily, animals, page, playback=0;
  const pageSize=6;
  function cancel() {
    playback++;
    stopPreview();
    hush();
    for(const tile of today.querySelectorAll('.reciting')) tile.classList.remove('reciting');
  }
  function note() {
    message.textContent=daily.reviewCount ? 'Cùng ôn lại nhé!' : 'Chạm vào hình để nghe nhé!';
  }
  async function speakAlong(items,tiles,invitation) {
    cancel();
    const turn=playback;
    if (!planView.hidden) note();
    if (invitation && coach.checked && !await tell(saoLine('together'))) return;
    for(const [i,item] of items.entries()) {
      if (turn!==playback || document.hidden) return;
      const tile=tiles[i];
      tile.classList.add('reciting');
      previewPicture(tile.querySelector('.play-picture'));
      const inPlan=!planView.hidden;
      if (inPlan) learningProgress.pick(item);
      const done=await tell({...study.word(item.topic,item.word),onComplete(){
        if (inPlan) {
          learningProgress.listen(item);
          get('album-count').textContent=learningProgress.animals().length+' / '+albumSize;
        }
      }});
      if (!done || turn!==playback) return;
      if (inPlan) {
        message.textContent='Đến lượt con!';
        await new Promise(resolve=>setTimeout(resolve,invitation ? 2000 : 950));
        if (turn!==playback) return;
        note();
      }
      tile.classList.remove('reciting');
    }
  }
  function card(item) {
    const tile=document.createElement('button');
    tile.type='button';
    tile.lang=study.code;
    const label=study.label(item.topic,item.word);
    tile.dataset.topic=item.topic;
    tile.dataset.word=wordSlug(item.word);
    tile.setAttribute('aria-label',label);
    tile.append(gamePicture(item.topic,item.word));
    if (labels.checked) {
      const caption=document.createElement('span');
      caption.className='today-name';
      caption.textContent=label;
      tile.append(caption);
    }
    warmUp(lessonAudio(item.topic,item.word).voice);
    tile.onclick=()=>speakAlong([item],[tile],false);
    return tile;
  }
  function showPlan() {
    cancel();
    today.hidden=planView.hidden=false;
    album.hidden=true;
    title.textContent='Hôm nay học gì?';
    note();
    get('today-cards').replaceChildren(...daily.targets.map(card));
    get('album-count').textContent=learningProgress.animals().length+' / '+albumSize;
    title.focus({preventScroll:true});
  }
  function showFriends() {
    cancel();
    const start=page*pageSize;
    const section=animals.slice(start,start+pageSize);
    get('album-note').textContent=animals.length
      ? 'Đã gặp '+animals.length+' / '+albumSize+' bạn · Trang '+(page+1)+' / '+Math.ceil(animals.length/pageSize)
      : 'Nghe tên con vật để thêm bạn vào bộ sưu tập!';
    const shelf=get('album-cards');
    shelf.replaceChildren(...section.map(card));
    if (!section.length) {
      const sample=gamePicture('animals','Rabbit',0,true);
      sample.classList.add('album-empty');
      shelf.append(sample);
    }
    const complete=animals.length===albumSize;
    get('more-label').textContent=complete?'Chơi với bạn':'Tìm bạn mới';
    get('album-prev').hidden=get('album-next').hidden=animals.length<=pageSize;
    get('album-prev').disabled=page===0;
    get('album-next').disabled=start+pageSize>=animals.length;
  }
  function openDaily() {
    stopAudio();
    daily=learningProgress.plan(true);
    lessons.hidden=true;
    startView.enter(()=>{
      cancel();
      today.hidden=true;
      lessons.hidden=false;
      opener.focus({preventScroll:true});
    });
    showPlan();
    if (coach.checked) tell(saoLine(daily.reviewCount?'today':'review'));
  }
  opener.onclick=openDaily;
  get('parent-today').onclick=()=>{dialog.close();openDaily();};
  get('today-back').onclick=()=>screens.back();
  get('today-play').onclick=()=>{
    cancel();
    today.hidden=true;
    playDaily({...daily,targets:shuffleLesson([...daily.targets])},showPlan);
  };
  get('say-together').onclick=()=>speakAlong(daily.targets,get('today-cards').children,true);
  get('open-album').onclick=()=>{
    screens.enter(showPlan);
    planView.hidden=true;
    album.hidden=false;
    animals=learningProgress.animals();
    page=0;
    title.textContent='Bộ sưu tập';
    showFriends();
    title.focus({preventScroll:true});
  };
  get('album-prev').onclick=()=>{page--;showFriends();};
  get('album-next').onclick=()=>{page++;showFriends();};
  get('more-animals').onclick=()=>{
    const button=document.querySelector('.topic[data-topic=animals]');
    chooseTopic(button);
    // A new friend should be reachable even if all eight starter cards were heard.
    const known=new Set(animals.map(item=>wordSlug(item.word)));
    for (let i=0; i<10 && known.size<albumSize; i++) {
      if ([...grid.children].some(tile=>!known.has(tile.dataset.word))) break;
      chooseTopic(button,'next');
    }
    screens.home(startView.learn);
  };
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !today.hidden) screens.back();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && !today.hidden) { cancel(); note(); }
  });
}
