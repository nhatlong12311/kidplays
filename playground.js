// Keep the original lesson deck, canvas, settings and Back stack alive between visits.
const startView = (() => {
  const park=document.querySelector('#playground');
  const lessons=document.querySelector('#lessons');
  const gear=document.querySelector('.settings');
  const direct=document.querySelector('#start-lessons');
  try { direct.checked=localStorage.getItem('tinytalk.startLessons')==='true'; } catch {}
  direct.onchange=()=>{
    try { localStorage.setItem('tinytalk.startLessons',direct.checked); } catch {}
  };
  // Keep Bé học and the gear available even with all the shortcuts hidden.
  const choices=document.querySelector('#park-choices');
  const optional=[...park.querySelectorAll('.park-grid button:not(#park-learn)')];
  let hidden;
  try { hidden=JSON.parse(localStorage.getItem('tinytalk.hiddenTiles')); } catch {}
  for (const tile of optional) {
    const label=document.createElement('label');
    label.className='option';
    const input=document.createElement('input');
    input.type='checkbox';
    input.setAttribute('role','switch');
    input.checked=!(Array.isArray(hidden) && hidden.includes(tile.id));
    tile.hidden=!input.checked;
    input.onchange=()=>{
      tile.hidden=!input.checked;
      const ids=optional.filter(item=>item.hidden).map(item=>item.id);
      try { localStorage.setItem('tinytalk.hiddenTiles',JSON.stringify(ids)); } catch {}
    };
    label.append(tile.textContent,input);
    choices.append(label);
  }
  function show(inPark,focus) {
    stopAudio();
    message.hidden=true;
    park.hidden=!inPark;
    lessons.hidden=inPark;
    document.querySelector(inPark?'#park-tools':'#lessons header').append(gear);
    focus?.focus({preventScroll:true});
  }
  function enter(leave) {
    const fromPark=!park.hidden;
    const origin=park.querySelector('.park-grid .chosen') || gear;
    park.hidden=true;
    screens.enter(()=>{
      leave();
      if (fromPark) show(true,origin);
    });
    return fromPark;
  }
  function learn() {
    if (park.hidden) return;
    enter(stopAudio);
    show(false,document.querySelector('#lesson-home'));
  }
  function goHome() {
    screens.home(()=>show(true,document.querySelector('#park-learn')));
  }
  document.querySelector('#lesson-home').onclick=goHome;
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !lessons.hidden && !dialog.open) goHome();
  });
  show(!direct.checked);
  return {enter,learn,goHome};
})();

// Each activity owns its content and pending work until a Back or a new view.
function attachPlayground({tell,hush}) {
  const get=id=>document.getElementById(id);
  const park=get('playground'), activity=get('activity'), body=get('activity-body');
  const title=get('activity-title'), speaker=get('activity-sound');
  const back=get('activity-back');
  const make=(tag,cls,text)=>{
    const el=document.createElement(tag);
    if (cls) el.className=cls;
    if (text!=null) el.textContent=text;
    return el;
  };
  function button(cls,label,fn) {
    const el=make('button',cls);
    el.type='button';
    el.setAttribute('aria-label',label);
    el.onclick=fn;
    return el;
  }
  const cue=(id,text,lang='vi-VN')=>({src:'voice/park-'+id+'.mp3',text,lang});
  const effect=id=>({src:'effects/game-'+id+'.mp3'});
  const word=(topic,name)=>({src:lessonAudio(topic,name).voice,text:name});
  const numbers=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
  const number=n=>({src:'talk/'+numbers[n]+'.mp3',text:numbers[n]});
  let dispose, replay;
  const guide=get('park-guide');
  const introduction=cue('hello','Chào con! Chọn một hình để cùng chơi với Sao nhé!');
  warmUp(introduction.src);
  let touring=false;
  function stopTour() {
    touring=false;
    hush();
    park.querySelector('.introduced')?.classList.remove('introduced');
    guide.setAttribute('aria-pressed','false');
  }
  guide.onclick=async()=>{
    if (touring) return stopTour();
    touring=true;
    guide.setAttribute('aria-pressed','true');
    const names=['learn','games','draw','today','mind','numbers','friend','tales'];
    const tiles=[...park.querySelectorAll('.park-grid button')];
    const tour=tiles.filter(tile=>!tile.hidden).map(tile=>({
      ...cue(names[tiles.indexOf(tile)],tile.textContent),
      onPlay:()=>tile.classList.add('introduced'),
      onComplete:()=>tile.classList.remove('introduced')
    }));
    if (await tell(introduction,...tour)) stopTour();
  };
  document.addEventListener('visibilitychange',()=>{if (document.hidden && touring) stopTour();});
  get('park-tools').addEventListener('click',stopTour);
  const close=()=>{
    hush();
    dispose?.();
    dispose=replay=null;
    body.replaceChildren();
    activity.hidden=true;
  };
  function render(name,heading,build) {
    close();
    activity.hidden=false;
    activity.dataset.section=name;
    title.textContent=heading;
    title.focus({preventScroll:true});
    const timers=new Set();
    const cleanups=[];
    const later=(fn,ms)=>{
      const timer=setTimeout(()=>{timers.delete(timer);fn();},ms);
      timers.add(timer);
    };
    dispose=()=>{
      timers.forEach(clearTimeout);
      cleanups.forEach(fn=>fn());
    };
    speaker.hidden=true;
    function listen(fn,automatic=coach.checked) {
      replay=fn;
      speaker.hidden=!fn;
      if (fn && automatic) fn();
    }
    function open(child,childTitle,buildChild) {
      screens.enter(()=>render(name,heading,build));
      render(child,childTitle,buildChild);
    }
    build({body,make,button,listen,tell,hush,cue,effect,word,number,later,open,
      onClose:fn=>cleanups.push(fn),restart:()=>render(name,heading,build)});
  }
  const areas={
    think:['Tư duy',ui=>challengeMenu(ui,'think')],
    math:['Bé học toán',ui=>challengeMenu(ui,'math')],
    pet:['Bạn nhỏ',companionRoom],
    books:['Kể chuyện',storyShelf]
  };
  const shortcuts={games:'open-games',draw:'open-drawing',today:'open-today'};
  for (const tile of park.querySelectorAll('.park-grid button')) {
    const name=tile.id.slice(5);
    tile.onclick=()=>{
      stopTour();
      park.querySelector('.chosen')?.classList.remove('chosen');
      tile.classList.add('chosen');
      if (name==='learn') return startView.learn();
      if (shortcuts[name]) return get(shortcuts[name]).click();
      startView.enter(close);
      render(name,...areas[name]);
    };
  }
  back.onclick=()=>screens.back();
  speaker.onclick=()=>replay?.();
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !activity.hidden) screens.back();
  });
}
