// Each friend keeps a separate outfit and favourite place. No clock or unmet needs.
const petAlbum=(()=>{
  const species={
    Dog:['Cún Bông','#ffe6a3','#ed9e41','#a9542d','#fff5d9'],
    Cat:['Mèo Mít','#ffdb86','#ff9947','#c76228','#fff2db'],
    Rabbit:['Thỏ Mây','#fffefb','#e5d8ee','#9b7899','#fff8fb'],
    Panda:['Gấu Trúc','#ffffff','#e4e7ee','#383349','#fffdfa'],
    Dinosaur:['Khủng Long Đậu','#c8f283','#54bf91','#27807c','#fff1ae']
  };
  const key='tinytalk.companions.v1';
  let state={};
  try { state=JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  let current=Object.keys(species).includes(state.selected)?state.selected:null;
  const friends={};
  for (const id of Object.keys(species)) {
    const data=state[id];
    friends[id]={
      hat:[1,2,3].includes(data?.hat)?data.hat:0,
      place:[1,2].includes(data?.place)?data.place:0,
      asleep:data?.asleep===true
    };
  }
  function save(id) {
    current=id;
    portrait();
    try { localStorage.setItem(key,JSON.stringify({...friends,selected:id})); } catch {}
  }
  let serial=0;
  function art(id,action='') {
    const {asleep,hat}=friends[id];
    const [,light,shade,dark,cream]=species[id];
    const dog=id==='Dog',cat=id==='Cat',rabbit=id==='Rabbit',panda=id==='Panda',dino=id==='Dinosaur';
    const uid='fur-'+(++serial);
    const fur='url(#'+uid+')',ink='#3b2940';
    const happy=['eat','wash','heart','wake','brush'].includes(action);
    const mirror=part=>'<g>'+part+'</g><g transform="scale(-1 1)">'+part+'</g>';
    const ear=dog?'<path fill="'+dark+'" d="M46 93Q95 62 107 134Q115 185 78 167Q62 153 46 93Z"/>':
      rabbit?'<ellipse cx="37" cy="58" rx="22" ry="49" transform="rotate(14 37 58)"/><ellipse cx="37" cy="58" rx="12" ry="36" transform="rotate(14 37 58)" fill="#ffa4b5" stroke="none"/>':
      panda?'<circle cx="56" cy="96" r="28" fill="'+dark+'"/>':
      cat?'<path d="M21 95Q71 38 74 63L72 130Z"/><path d="M36 93 65 69 65 112Z" stroke="none" fill="#ff99a0"/>':'';
    const head=dino?'M-80 151Q-81 73-14 73Q73 62 70 138Q100 176 66 193Q23 213-33 201Q-81 193-80 151Z':
      'M-78 141C-78 93-46 77-15 77Q-3 67 10 71L6 76Q27 69 32 81C66 88 77 112 78 143C97 204 27 206 0 206C-33 206-95 200-78 141Z';
    const eye=asleep?'<path d="M16 146Q31 160 46 144" stroke-width="5" fill="none"/>':
      happy?'<path d="M16 147Q30 127 45 146" stroke-width="5" fill="none"/>':
      '<g class="pet-blink"><ellipse cx="31" cy="142" rx="15" ry="18" fill="white" stroke="none"/><ellipse cx="29" cy="143" rx="12" ry="16" fill="#734339" stroke="'+ink+'"/><ellipse cx="29" cy="140" rx="11" ry="13" fill="'+ink+'" stroke="none"/><circle cx="25" cy="134" r="5" fill="#fff" stroke="none"/><circle cx="34" cy="145" r="2" fill="white" stroke="none"/></g>';
    const hats=[
      '',
      '<g transform="translate(0 72) rotate(-7)" stroke="#2367b5"><path d="M-41 15Q-37-29 3-26Q40-24 42 14Z" fill="#49a9ff"/><ellipse cy="11" rx="55" ry="9" fill="#308cee"/><circle cy="-25" r="6" fill="#ffda34"/></g>',
      '<g transform="translate(35 88) rotate(19)" fill="#ff647d" stroke="#bc3157"><path d="M0 0Q-36-37-24 17Q-19 22 0 0Q27 19 27 6Q29-32 0 0Z"/><circle r="9" fill="#ffd0d7"/></g>',
      '<g transform="translate(-4 81)" fill="#ffdc44" stroke="#d18123"><path d="M-31 4-40-33-16-18 0-43 16-18 40-33 31 4Z"/><circle cy="-13" r="7" fill="#ff7082"/></g>'
    ];
    return `<svg viewBox="-120 0 240 285" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="${uid}" cx=".42" cy=".28" r=".74"><stop stop-color="${light}"/><stop offset="1" stop-color="${shade}"/></radialGradient></defs>
      <ellipse cy="264" rx="86" ry="12" fill="#582544" opacity=".16"/>
      <g fill="${fur}" stroke="${dark}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      ${!panda?'<g class="pet-tail">'+(rabbit?'<circle cx="60" cy="235" r="21"/>':
        '<path d="M40 222Q69 223 79 199C100 154 120 202 100 231Q82 252 45 251Z"/>')+'</g>':''}
      <path d="M-60 233Q-56 166 0 160Q54 167 60 232Q65 266 0 264Q-65 266-60 233Z"/>
      <ellipse cy="230" rx="36" ry="30" fill="${cream}" stroke="none"/>
      ${mirror('<ellipse cx="48" cy="248" rx="23" ry="21" fill="'+(panda?dark:fur)+'"/><ellipse cx="48" cy="249" rx="12" ry="11" stroke="none" fill="'+(dino?cream:'#feadac')+'"/><g class="pet-arm"><path d="M36 190C56 200 58 235 32 232Q13 226 18 198Z" fill="'+(panda?dark:fur)+'"/></g>')}
      <path fill="#fc625e" stroke="#bd3f50" d="M-45 183L-9 218Q0 226 9 218L45 183Z"/>
      <g class="pet-head">
        ${mirror(ear)}
        ${dino?'<path fill="#ff9e52" d="M-76 148Q-110 111-72 110Q-84 72-44 84Q-51 47-19 70Q1 36 13 81Z"/>':''}
        <path d="${head}"/>
        ${cat?'<path d="M-19 83L-15 105M0 81V110M19 84 15 104" stroke-width="7" stroke="#e78531"/>':''}
        ${panda?mirror('<ellipse cx="33" cy="142" rx="27" ry="33" fill="'+dark+'" transform="rotate(-30 33 142)"/>'):''}
        ${mirror('<g stroke="'+(panda&&(asleep||happy)?'#fff':ink)+'">'+eye+'</g><ellipse cx="55" cy="165" rx="15" ry="9" fill="#ff8194" opacity=".55" stroke="none"/>')}
        <ellipse cy="179" rx="${dino?55:36}" ry="23" fill="${cream}" stroke="none"/>
        ${cat?mirror('<path d="M49 174L90 167M51 180 87 187" stroke-width="2"/>'):''}
        ${dino?mirror('<ellipse cx="15" cy="167" rx="3" ry="4" fill="'+ink+'" stroke="none"/>'):
           '<path d="M-10 164Q0 158 10 164Q11 169 0 174Q-11 169-10 164Z" fill="'+(rabbit||cat?'#fc8095':ink)+'" stroke="none"/>'}
        <g stroke="${ink}" fill="none">
          ${asleep?'<path d="M-7 182Q0 186 7 182"/>':action==='brush'?'<rect x="-19" y="175" width="38" height="15" rx="7" fill="white"/>':
          '<path d="M-13 178Q0 183 13 178Q10 192 0 193Q-11 192-13 178Z" fill="#f97983"/>'}
        </g>
        ${hats[hat]}
      </g>
      </g>
    </svg>`;
  }
  function portrait() {
    if (!current) return;
    const tile=document.querySelector('#park-pet');
    const badge=tile.querySelector('.pet-portrait') || document.createElement('i');
    badge.className='pet-portrait';
    badge.innerHTML=art(current);
    tile.append(badge);
  }
  function cheer(title) {
    if (!current || document.querySelector('#park-pet').hidden) return title;
    const buddy=document.createElement('span');
    buddy.className='pet-cheer';
    buddy.innerHTML=art(current,'heart');
    title.prepend(buddy);
    return title;
  }
  portrait();
  return {species,friends,art,save,cheer,selected:()=>current};
})();

function companionRoom(ui) {
  const {body,make,button,listen,tell,word,effect,later}=ui;
  const {species,friends,art,save,selected}=petAlbum;
  const actions={
    eat:['Cho ăn','fruits','Apple','An apple! Yum, yum!',effect('crunch')],
    wash:['Tắm','things','Soap',"Bubbles! Now I'm clean!",{src:'sounds/bubbles.mp3'}],
    brush:['Đánh răng','things','Toothbrush',"Let's brush our teeth!",{src:'sounds/wash.mp3'}],
    play:['Chơi bóng','things','Ball','Catch the ball!',{src:'sounds/ball.mp3'}],
    wear:['Đổi đồ','things','Hat','I like my new hat!',effect('pick')],
    rest:['Đi ngủ','shapes','Crescent','Good night. Sweet dreams!',{src:'sounds/sleep.mp3'}],
    wake:['Thức dậy','shapes','Star','Good morning, sunshine!',{src:'sounds/bird.mp3'}],
    heart:['Vuốt ve','shapes','Heart','I love you!',{src:'sounds/hug.mp3'}]
  };
  let turn=0;
  function choose() {
    turn++;
    const chooser=make('div','pet-picker');
    for (const [id,[name]] of Object.entries(species)) {
      const tile=button('companion-choice',name,()=>{
        save(id);
        visit(id,true);
      });
      tile.dataset.friend=id;
      tile.setAttribute('aria-pressed',String(id===selected()));
      tile.innerHTML=art(id);
      tile.append(make('span','mode-name',name));
      chooser.append(tile);
    }
    body.replaceChildren(chooser);
    listen(()=>tell(parkLine('pet')));
  }
  function visit(id,greet) {
    const pet=friends[id],name=species[id][0];
    const view=make('div','pet-view');
    const room=make('div','pet-room');
    const info=make('span','pet-speech',name);
    info.setAttribute('role','status');
    const animal=button('pet-animal','Vuốt ve '+name,()=>act(pet.asleep?'wake':'heart'));
    const change=button('pet-switch','Đổi bạn',choose);
    change.append(gamePicture('animals',id),make('span','','Đổi bạn'));
    const place=button('pet-place','Đổi cảnh',()=>{
      pet.asleep=false;
      pet.place=(pet.place+1)%3;
      save(id);
      draw();
      const names=['Ngôi nhà','Khu vườn','Bãi biển'];
      info.textContent=names[pet.place];
      info.hidden=false;
      info.lang='vi';
      const placeName=['room','garden','beach'][pet.place];
      listen(()=>tell(parkLine(placeName+'-place'),
        {src:'sounds/'+['door','bird','shore'][pet.place]+'.mp3'}),true);
    });
    place.innerHTML='<svg viewBox="0 0 48 44" aria-hidden="true"><rect x="1" y="1" width="46" height="42" fill="#9adfff" rx="10"/><circle cx="32" cy="12" r="7" fill="#ffca26"/><path d="M2 31 16 10 38 42H10Q2 40 2 31Z" fill="#14b894"/><path d="M18 42 35 20 46 32Q46 42 37 42Z" fill="#63b443"/></svg><span>Đổi cảnh</span>';
    const tray=make('div','pet-tray');
    room.append(change,animal,info,place);
    view.append(room,tray);
    body.replaceChildren(view);
    function draw(action) {
      const token=++turn;
      room.dataset.place=pet.asleep?'night':['room','garden','beach'][pet.place];
      animal.innerHTML=art(id,action);
      animal.dataset.action=pet.asleep?'rest':action||'';
      animal.setAttribute('aria-label',(pet.asleep?'Đánh thức ':'Vuốt ve ')+name);
      if (pet.asleep) animal.append(make('span','sleep-symbol','Zzz'));
      if (action && ['eat','wash','brush','play','heart'].includes(action)) {
        const [,topic,item]=actions[action];
        const prop=gamePicture(topic,item);
        prop.classList.add('pet-prop');
        animal.append(prop);
        if (action==='wash') {
          for (let i=0;i<10;i++) {
            const bubble=make('i','bath-foam');
            bubble.style.cssText='left:'+(5+(i*29)%86)+'%;bottom:'+(12+(i*17)%53)+'%;animation-delay:-'+i/7+'s';
            animal.append(bubble);
          }
        }
      }
      if (action && !pet.asleep) later(()=>{
        if (token===turn) {
          animal.dataset.action='';
          animal.innerHTML=art(id);
        }
      },2400);
      const items=['eat','wash','brush','play','wear',pet.asleep?'wake':'rest'];
      if (tray.lastChild?.dataset.care===items[items.length-1]) return;
      tray.replaceChildren(...items.map(key=>{
        const [label,group,thing]=actions[key];
        const tile=button('pet-item',label,()=>act(key));
        tile.dataset.care=key;
        tile.append(gamePicture(group,thing),make('span','',label));
        return tile;
      }));
    }
    function act(key) {
      pet.asleep=key==='rest';
      if (key==='wear') pet.hat=(pet.hat+1)%4;
      save(id);
      draw(key);
      let [,,,text,sound]=actions[key];
      if (key==='wear' && pet.hat!==1) {
        text=['All done!','','A pink bow!','A golden crown!'][pet.hat];
        key='wear-'+pet.hat;
      }
      const cue=study.cue('pet-'+key,'voice/park-'+key+'.mp3',text);
      info.textContent=cue.text;
      info.lang=study.code;
      info.hidden=!labels.checked;
      listen(()=>tell(cue,sound),true);
    }
    draw();
    listen(()=>tell(word('animals',id),...coach.checked?[parkLine('room')]:[]),greet||coach.checked);
  }
  if (selected()) visit(selected(),false);
  else choose();
}
