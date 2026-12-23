// node tests/world.cjs [TEST_URL, ENGINE=webkit|chromium, ORIENTATION=portrait|landscape, PLACE=...]
const {webkit,chromium,devices}=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const base=process.env.TEST_URL||'http://127.0.0.1:3000/';
const engines=process.env.ENGINE?[process.env.ENGINE]:['webkit','chromium'];
const views=process.env.ORIENTATION?[process.env.ORIENTATION]:['portrait','landscape'];
const counts={farm:12,ocean:10,home:11,city:10,dinosaurs:10,supermarket:11};
const loops={farm:'outdoors-loop',ocean:'ocean-loop',dinosaurs:'seaside-loop'};
const cast={
  farm:['cow','horse','goat','pig','rooster','sheep'],
  ocean:['turtle','fish','dolphin','octopus','jellyfish','crab','starfish'],
  home:['kitten'],
  dinosaurs:['pterodactyl','dinosaur','long-neck','stegosaurus','triceratops']
};
const samples={
  farm:['cow','talk/cow','sounds/cow'],
  ocean:['dolphin','talk/dolphin','sounds/dolphin'],
  home:['kitten','audio/cat','effects/cat'],
  city:['bird','talk/bird','sounds/bird'],
  dinosaurs:['dinosaur','talk/dinosaur','sounds/leaf-steps'],
  supermarket:['apple','audio/apple','sounds/basket','talk/one']
};
const names=new Map();
for(const dir of ['sounds','talk','audio','effects','voice']){
  const root=path.resolve(__dirname,'..',dir);
  for(const file of fs.readdirSync(root).filter(x=>x.endsWith('.mp3')))
    names.set(fs.readFileSync(path.join(root,file)).toString('base64'),dir+'/'+file.slice(0,-4));
}
function observe(){
  const players=new Set(), cache=new Map(), events=[], issues=[];
  const active=loop=>[...players].filter(p=>!p.paused&&!p.ended&&(loop===undefined||p.loop===loop));
  async function file(src){
    if(src.startsWith('data:'))return window.nameOf(src.slice(src.indexOf(',')+1));
    if(!src.startsWith('blob:'))return new URL(src,location.href).pathname.split('/').slice(-2).join('/').slice(0,-4);
    const bytes=new Uint8Array(await(await fetch(src)).arrayBuffer());
    let raw='';
    for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return window.nameOf(btoa(raw));
  }
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){
    if(!players.has(this)){
      players.add(this);
      for(const kind of ['error','playing','ended'])this.addEventListener(kind,()=>{
        const src=this.currentSrc||this.src;
        if(!cache.has(src))cache.set(src,file(src));
        const event={kind,loop:this.loop,time:performance.now(),duration:this.duration};
        events.push(event);
        cache.get(src).then(name=>{event.name=name;if(!name)issues.push('unidentified audio');});
        if(kind==='error')issues.push('audio error '+this.error?.message);
        if(kind==='playing'&&active(this.loop).length>1)issues.push('overlapping '+(this.loop?'bed':'voice'));
      });
    }
    return play.apply(this,args);
  };
  window.qa={events,issues,active};
}

async function run(browser,tag,orientation){
  const page=await browser.newPage({...devices[orientation==='portrait'?'iPad (gen 7)':'iPad (gen 7) landscape'],deviceScaleFactor:1});
  page.setDefaultTimeout(6500);
  const errors=[];
  const trace=(...msg)=>{if(process.env.TRACE)console.log(tag,phase,...msg)};
  const expect=(ok,...args)=>{if(!ok){errors.push([phase,...args]);console.error(tag,phase,...args)}};
  page.on('pageerror',e=>errors.push('page error '+e.message));
  page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Animal illustration:'))errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(0,140)]);});
  if(base.startsWith('file:'))page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('unexpected network '+r.url());});
  await page.exposeFunction('nameOf',b=>names.get(b)||'');
  await page.addInitScript(observe);
  const $=s=>page.locator(s);
  const wait=(f,d,timeout=7000)=>page.waitForFunction(f,d,{timeout});
  const mark=()=>page.evaluate(()=>qa.events.length);
  const toggle=$('#world-audio'), field=$('.field'), word=$('#world-word');
  let phase='start', activations=0, normal=0, scene='',seen=new Set();
  async function sound(since,name,kind='ended'){
    trace(kind,name);
    try{
      await wait(([n,s,k])=>qa.events.slice(n).some(e=>e.kind===k&&e.name===s),[since,name,kind]);
    }catch(e){
      expect(false,'missing '+kind+' '+name,await page.evaluate(n=>qa.events.slice(n),since));
    }
  }
  async function living(hatch='',checkMotion=true){
    trace('mounting',hatch);
    const expected=[...(cast[scene]||[]),...(hatch?[hatch]:[])].sort();
    const selector='.field .thing.living > .puppet canvas';
    try{
      await wait(([s,n])=>document.querySelectorAll(s).length===n,[selector,expected.length]);
    }catch{
      expect(false,'living count mismatch',expected,await $(selector).count());
      return;
    }
    const sample=()=>$(selector).evaluateAll(nodes=>{
      const probe=document.createElement('canvas');
      probe.width=probe.height=64;
      const ctx=probe.getContext('2d',{willReadFrequently:true});
      return nodes.map(canvas=>{
        const button=canvas.closest('.thing'), box=canvas.getBoundingClientRect();
        const name=button.dataset.thing;
        if(!box.width||!box.height||getComputedStyle(canvas).visibility==='hidden')return [name,0,0];
        ctx.clearRect(0,0,64,64);
        ctx.drawImage(canvas,0,0,64,64);
        const pixels=ctx.getImageData(0,0,64,64).data;
        let filled=0,hash=0;
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i+3]>32)filled++;
          hash=(Math.imul(hash,31)+pixels[i]+pixels[i+1]+pixels[i+2]+pixels[i+3])|0;
        }
        return [name,filled,hash];
      });
    });
    const a=await sample();
    expect(a.map(x=>x[0]).sort().join()===expected.join(),'wrong living buttons',expected,a);
    expect(a.every(x=>x[1]>20),'empty living canvas',a);
    if(checkMotion&&a.length){
      // Busy software renderers can miss a wall-clock frame sampling window.
      // Wait for actual repaints and tolerate a joint being at its turning point.
      let still=a;
      for(let round=0;round<3&&still.length;round++){
        await page.evaluate(()=>new Promise(resolve=>{
          const start=performance.now();
          const timeout=setTimeout(resolve,1800);
          const step=t=>{
            if(t-start<130&&performance.now()-start<1800)return requestAnimationFrame(step);
            clearTimeout(timeout);
            resolve();
          };
          requestAnimationFrame(()=>requestAnimationFrame(step));
        }));
        const b=await sample();
        still=still.filter(([id,,hash])=>!b.some(([n,,h])=>n===id&&hash!==h));
      }
      expect(!still.length,'still living canvas',still);
    }
  }
  async function room(){
    const geometry=await page.evaluate(()=>{
      const result=[];
      const root=document.scrollingElement;
      if(root.scrollWidth>innerWidth+2||root.scrollHeight>innerHeight+2||scrollX||scrollY)
        result.push([innerWidth,innerHeight,root.scrollWidth,root.scrollHeight,scrollX,scrollY]);
      for(const el of document.querySelectorAll('#little-world button:not(.thing),.field')){
        const r=el.getBoundingClientRect();
        if(r.width&&r.height&&(r.left<-2||r.right>innerWidth+2||r.top<-2||r.bottom>innerHeight+2))
          result.push([el.id||el.className,r.toJSON()]);
      }
      return result;
    });
    expect(!geometry.length,'clipped controls',geometry);
  }
  async function tap(id,expected,repeat=false){
    trace('tapping',id);
    const el=$('.thing[data-thing="'+id+'"]');
    const point=await el.evaluate(b=>{
      const r=b.getBoundingClientRect(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2);
      const top=document.elementFromPoint(x,y);
      return {x,y,hit:top?.closest('.thing')?.dataset.thing||top?.id||top?.tagName};
    });
    expect(point.hit===id,'center hit mismatch',id,point);
    await page.touchscreen.tap(point.x,point.y);
    ++activations;
    if(!repeat)++normal;
    seen.add(id);
    const data=await page.evaluate(()=>{
      const current=document.querySelectorAll('.thing.selected');
      return {selected:[...current].map(el=>el.dataset.thing),
        name:document.querySelector('#world-word')?.textContent,
        found:document.querySelector('#discoveries')?.textContent,
        live:qa.active(true).length,items:document.querySelector('.items-count')?.textContent};
    });
    const name=id==='kitten'?'cat':id;
    expected=expected||name.charAt(0).toUpperCase()+name.slice(1).replaceAll('-',' ');
    expect(data.selected.length===1&&data.selected[0]===id,'incorrect selection',id,data);
    expect(data.name===expected,'speaker label',expected,data.name);
    expect(data.found===seen.size+' / '+counts[scene],'progress mismatch',seen.size,data.found);
    expect(data.live===1,'ambience not active',id);
    if(scene==='supermarket'&&!repeat)expect(+data.items===(id==='basket'?0:seen.size),'shopping count',data.items,seen.size);
  }
  async function mapIdle(){
    await $('.place-list').waitFor({state:'visible'});
    await wait(()=>!qa.active().length&&qa.events.at(-1)?.kind==='ended'&&qa.events.at(-1)?.name==='effects/game-pop');
    expect(await $('.thing,.speck,.parcel,.field,#world-repeat,#little-world canvas').count()===0,'scene remnants on map');
    expect(await $('[data-place]').count()===6,'missing postcard');
    await room();
  }
  try{
    await page.goto(base,{waitUntil:'networkidle',timeout:30000});
    await page.locator('#park-learn').tap();
    await page.evaluate(()=>document.fonts.ready);
    await $('#open-games').tap();
    await $('[data-game=world]').tap();
    await mapIdle();
    for(const id of (process.env.PLACE?[process.env.PLACE]:Object.keys(counts))){
      scene=id;seen=new Set();phase=id+' opening';
      const start=await mark();
      await $('[data-place="'+id+'"]').tap();
      await $('.field[data-scene="'+id+'"]').waitFor();
      const background='sounds/'+(loops[id]||'bed-'+id);
      await sound(start,background,'playing');
      await sound(start,'talk/'+id);
      await living();
      await room();
      expect((await word.innerText()).toLowerCase()===id,'scene label',await word.innerText());
      expect(await toggle.getAttribute('aria-pressed')==='true','ambience disabled');
      await toggle.tap();
      await wait(()=>qa.active(true).length===0);
      expect(await toggle.getAttribute('aria-pressed')==='false','ambience toggle');
      const resume=await mark();
      await toggle.tap();
      await sound(resume,background,'playing');
      await $('#world-hint').tap();
      expect(await $('.thing.look').count()>0,'hint did not activate');
      const things=await $('.thing').evaluateAll(bs=>bs.map(b=>b.dataset.thing));
      expect(new Set(things).size===counts[id]&&things.length===counts[id],'thing count',things);
      const [first,...files]=samples[id];
      phase=id+' audio';
      const sampleStart=await mark();
      await tap(first);
      await sound(sampleStart,files.at(-1));
      const playback=await page.evaluate(n=>qa.events.slice(n).filter(e=>e.kind==='ended'&&!e.loop).map(e=>e.name),sampleStart);
      expect(JSON.stringify(playback)===JSON.stringify(files),'wrong word/sound order',playback,files);
      const replay=await mark();
      await $('#world-repeat').tap();
      await sound(replay,files[0],'playing');
      if(id==='farm'){
        phase='farm alternate cow recording';
        await sound(replay,'sounds/cow','playing');
        const again=await mark();
        await tap('cow',null,true);
        await sound(again,'sounds/cow-2');
        const order=await page.evaluate(n=>qa.events.slice(n).filter(e=>!e.loop&&e.kind==='playing').map(e=>e.name),again);
        expect(order.join()==='talk/cow,sounds/cow-2','wrong second cow recording',order);
      }
      phase=id+' center taps';
      for(const key of things){
        if(key===first)continue;
        await tap(key);
      }
      expect((await $('#discoveries').innerText())===counts[id]+' / '+counts[id],'did not finish all discoveries');
      phase=id+' repeated actions';
      const repeat=(key,label)=>tap(key,label,true);
      const has=(key,cls)=>$('.thing[data-thing="'+key+'"]').evaluate((el,c)=>el.classList.contains(c),cls);
      if(id==='farm'){
        expect(await has('eggs','hatched'),'no chick');await living('eggs');
        await repeat('eggs');
        expect(!await has('eggs','hatched'),'eggs did not reset');await living('',false);
        const hatch=await mark();
        await repeat('eggs');
        expect(await has('eggs','hatched'),'no second chick');
        await living('eggs',false);
        await sound(hatch,'sounds/chick-2','playing');
        await repeat('windmill');expect(!await has('windmill','fast'),'windmill did not reset');
      }else if(id==='ocean'){
        await repeat('treasure');expect(await $('.speck.coin').count()>0,'no treasure coins');
        await repeat('bubbles');expect(await $('.speck.foam').count()>0,'no bubbles');
      }else if(id==='home'){
        for(const key of ['window','clock','refrigerator','door','lamp','fan']){
          expect(await has(key,'on'),'not on',key);await repeat(key);expect(!await has(key,'on'),'still on',key);
        }
        expect(!await $('.field.night,.field.lit').count(),'night/light state not reset');
      }else if(id==='city'){
        expect(await field.getAttribute('data-signal')==='1','expected yellow');
        await repeat('traffic-light');expect(await field.getAttribute('data-signal')==='2','expected green');
        expect(await $('.drive').first().evaluate(b=>b.getAnimations().length>0),'cars not moving');
        await repeat('traffic-light');expect(await field.getAttribute('data-signal')==='0','expected red');
      }else if(id==='dinosaurs'){
        expect(await has('egg','cracked'),'no crack');
        const hatch=await mark();await repeat('egg','Baby dinosaur');
        expect(await has('egg','hatched'),'no baby');await living('egg');await sound(hatch,'talk/baby-dinosaur');
        await repeat('egg');expect(!await has('egg','hatched')&&!await has('egg','cracked'),'egg not reset');
        await living('',false);
        await repeat('fossil');expect(!await has('fossil','dug'),'dig not reset');
      }else if(id==='supermarket'){
        await repeat('apple');expect(await $('.items-count').innerText()==='1','basket restart');
        await repeat('basket');expect(await $('.items-count').innerText()==='0','basket checkout');
      }
      phase=id+' map cleanup';
      await $('.world-back').tap();
      await mapIdle();
      console.log(tag,id,seen.size,'center taps, sample playback, toggles, return to map, cumulative issues',errors.length);
    }
    phase='stepper and exit';
    await $('[data-place=farm]').tap();
    await $('.prev-place').tap();
    await $('.field[data-scene=supermarket]').waitFor();
    await $('.next-place').tap();
    await $('.field[data-scene=farm]').waitFor();
    await $('.place-name').tap();
    await mapIdle();
    await $('.world-back').tap();
    await $('#game-menu').waitFor({state:'visible'});
    await $('#games-home').tap();
    await $('#lessons').waitFor({state:'visible'});
    await page.waitForTimeout(720);
    const final=await page.evaluate(()=>({issues:qa.issues,active:qa.active().length,children:document.querySelector('#little-world').childElementCount}));
    expect(!final.active&&!final.issues.length&&!final.children,'dirty exit',final);
    if(errors.length)throw Error(tag+' '+errors.length+' issues: '+JSON.stringify(errors.slice(0,6)));
    console.log(tag,'PASS',normal,'objects',activations,'total taps');
  }catch(e){
    console.error(tag,phase,JSON.stringify(errors.slice(0,5)),await page.evaluate(()=>qa.events.slice(-4)).catch(()=>null));throw e;
  }finally{await page.close();}
}
(async()=>{
  await Promise.all(engines.map(async engine=>{
    const wk=engine==='webkit';
    const browser=await (wk?webkit:chromium).launch({executablePath:wk?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH});
    try{
      const results=await Promise.allSettled(views.map(view=>run(browser,engine+'/'+view,view)));
      for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1;}
    }finally{await browser.close();}
  }));
})().catch(e=>{console.error(e);process.exitCode=1});
