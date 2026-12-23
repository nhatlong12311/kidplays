const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium';
const base=process.env.TEST_URL||'http://127.0.0.1:3000/';
(async()=>{
 const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
 try {
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'});
  page.setDefaultTimeout(12000);
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const $=sel=>page.locator(sel);
  const tap=sel=>$(sel).tap();
  const issues=[];
  page.on('pageerror',e=>issues.push(e.message));
  await page.evaluate(()=>{
   window.events=[];
   player.addEventListener('playing',()=>{
    events.push([...clips].find(([,url])=>player.currentSrc===new URL(url,location.href).href)?.[0]);
   });
  });
  for(const level of ['challenge','auto','start']){
   await tap('.settings');
   await $('#level').selectOption(level);
   await tap('dialog .close');
   await tap('#open-games');
   await page.evaluate(()=>events.length=0);
   await tap('.game-list [data-game=feed]');
   const answer=await $('#play-game').getAttribute('data-answer');
   await page.waitForFunction(id=>events.includes('voice/feed-'+id+'.mp3'),answer);
   const visible=()=>$('#hungry .wish').isVisible();
   assert.equal(await visible(),level==='start',level+' food preview');
   if(level==='challenge'){
    await tap('#game-guide');
    assert(await visible());
   } else if(level==='auto'){
    await $('.dishes [data-food]:not([data-food="'+answer+'"])').first().tap();
    await $('#hungry .wish').waitFor();
    assert.equal(await $('#prizes .earned').count(),0);
   }
   await tap('[data-food="'+answer+'"]');
   await $('#prizes .earned').waitFor();
   await tap('#game-back');
   await tap('#games-home');
  }
  await tap('.settings');
  await tap('#effects');
  await tap('dialog .close');
  await tap('#open-games');
  await page.evaluate(()=>events.length=0);
  await tap('.game-list [data-game=hide]');
  const animal=await $('.grove .play-picture').getAttribute('data-word');
  await page.waitForFunction(id=>events.includes('voice/find-'+id+'.mp3'),animal);
  console.log(engine,'PASS: food clue visibility and muted effects hide-and-seek');
  assert.deepEqual(issues,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
