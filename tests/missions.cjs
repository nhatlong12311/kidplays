// Play each guided story using real touch and recorded speech.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.env.ENGINE||'chromium';
const language=process.env.STUDY_LANGUAGE||'en';
const url=process.env.TEST_URL||'http://127.0.0.1:3000/';
const stories={
  farm:[['horse','find-horse'],['cow','find-cow'],['hay','mission-hay']],
  ocean:[['dolphin','find-dolphin'],['turtle','find-turtle'],['treasure','mission-treasure']],
  home:[['train','mission-train'],['ball','mission-ball'],['teddy-bear','mission-teddy-bear']],
  city:[['fire-truck','find-fire-truck'],['traffic-light','mission-signal'],['traffic-light','mission-green']],
  dinosaurs:[['dinosaur','mission-dinosaur'],['egg','mission-egg'],['leaves','mission-leaves']]
};
async function run(browser){
  const page=await browser.newPage({
    isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'
  });
  const issues=[];
  page.setDefaultTimeout(14000);
  page.on('pageerror',e=>issues.push(e.message));
  page.on('response',r=>{ if(r.status()>=400)issues.push(r.url()); });
  await page.addInitScript(lang=>localStorage.setItem('tinytalk.learn-language',lang),language);
  await page.goto(url);
  assert.equal(await page.inputValue('#learn-language'),language);
  await page.locator('#park-learn').tap();
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const item=id=>'[data-thing="'+id+'"]';
  const wins=$('.mission-pockets button:enabled');
  await page.evaluate(()=>{
    window.spoken=[];
    player.addEventListener('playing',()=>{
      const file=[...clips].find(([,src])=>new URL(src,location.href).href===player.currentSrc);
      if(file)window.spoken.push(file[0]);
    });
  });
  const hear=(name,n=1)=>page.waitForFunction(([id,count])=>
    spoken.filter(file=>file===id+'.mp3').length>=count,
    [language==='en'?name:'packs/'+language+'/'+name.split('/').pop(),n]);
  await tap('#open-games');
  await tap('[data-game=world]');
  for(const [place,steps] of Object.entries(stories)){
    await tap('[data-place='+place+']');
    if(place==='city') await tap(item('traffic-light'));
    if(place==='dinosaurs') await tap(item('egg'));
    await tap('#mission-start');
    for(const [i,[target,file]] of steps.entries()){
      await hear('voice/'+file);
      assert.equal(await $('#world-word').getAttribute('lang'),language);
      if(language!=='en')assert.equal(await $('#world-word').textContent(),await page.evaluate(id=>study.text(id),file));
      assert.equal(await wins.count(),i);
      if(!i&&place==='farm'){
        await tap('#world-repeat');
        await hear('voice/'+file,2);
        await tap(item('pig'));
        await hear('talk/pig');
        await hear('voice/'+file,3);
        assert.equal(await wins.count(),0);
        await tap('#world-hint');
        assert(await $(item(target)+'.look').isVisible());
      }
      await tap(item(target));
      assert.equal(await wins.count(),i+1);
      if(place==='home') assert(await $(item(target)).isHidden());
      if(place==='city')assert.equal(await $('.field').getAttribute('data-signal'),String(i));
      if(place==='dinosaurs'&&i===1)assert(await $(item('egg')+'.hatched').isVisible());
    }
    await hear('voice/all-done');
    await page.evaluate(()=>spoken.length=0);
    await wins.first().tap();
    await hear(place==='home'?'audio/train':'talk/'+steps[0][0]);
    await tap('#mission-free');
    assert(await $('#mission-start').isVisible());
    if(place==='city') assert.equal(await $('.field').getAttribute('data-signal'),'1');
    if(place==='dinosaurs')assert(await $(item('egg')+'.cracked:not(.hatched)').isVisible());
    await tap('.world-back');
    await $('.place-list').waitFor();
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await tap('[data-place=dinosaurs]');
  const sizes=[[320,568],[568,320],[390,844],[844,390],[768,1024],[1024,768]];
  for(const mode of ['free','guided']){
    if(mode==='guided') await tap('#mission-start');
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      const visible=await $('#little-world button:not(.thing)').evaluateAll(list=>list.every(b=>{
        const r=b.getBoundingClientRect();
        return !r.width || (r.left>=-1 && r.right<=innerWidth+1 && r.top>=-1 && r.bottom<=innerHeight+1 &&
          b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)));
      }));
      assert(visible,mode+' controls at '+width);
    }
  }
  await page.evaluate(()=>history.back());
  await $('.place-list').waitFor();
  assert.equal(await $('.mission-controls,.field').count(),0);
  assert.deepEqual(issues,[]);
  console.log(engine,language,'PASS: five missions, audio, retry, rewards, free play, screen rotation and Back');
}
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {await run(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
