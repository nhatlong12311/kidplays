// ENGINE=webkit TEST_URL=http://127.0.0.1:3000/ node tests/listen.cjs
const assert = require('node:assert/strict');
const {chromium,webkit} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function run(browser) {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{ if (r.status()>=400) errors.push(r.status()+' '+r.url()); });
  page.setDefaultTimeout(15000);
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const $=selector=>page.locator(selector);
  const tap=selector=>$(selector).tap();
  const words=selector=>$(selector).evaluateAll(nodes=>nodes.map(n=>n.dataset.word));
  await page.evaluate(async ()=>{
    await document.fonts.ready;
    await Promise.all(preparing.values());
    window.historyOfClips=[];
    // Record the highlighted card at playback, before the app advances its queue.
    for (const event of ['playing','ended']) player.addEventListener(event,()=>{
      const src=[...clips].find(([,url])=>player.currentSrc===new URL(url,location.href).href)?.[0];
      const current=document.querySelector('#listen-first .listen-card.current')?.dataset.word;
      historyOfClips.push({event,src,current});
    },{capture:true});
  });
  const totals=async (picked,heard)=>{
    await tap('.settings');
    assert.deepEqual((await $('#picked-total').textContent()).match(/\d+/g),[String(picked),String(heard)]);
    assert.equal(await $('#heard-total').textContent(),String(heard));
    await tap('dialog .close');
  };
  const burst=async ids=>{
    // Precompute the centers to avoid locator stability checks between taps.
    const centers=await page.evaluate(words=>words.map(id=>{
      const {x,y,width,height}=document.querySelector('.card[data-word="'+id+'"]').getBoundingClientRect();
      return [x+width/2,y+height/2];
    }),ids);
    for(const xy of centers) await page.touchscreen.tap(...xy);
    await page.waitForFunction(id=>historyOfClips.some(c=>c.event==='ended' && c.src==='audio/'+id+'.mp3'),ids.at(-1));
    assert.deepEqual(await words('#picked-words .pick'),ids);
    assert.deepEqual(await words('#picked-words .pick.complete'),[ids.at(-1)]);
  };
  const pets=['cat','dog','rabbit'];
  await burst(pets);
  await totals(3,1);
  await tap('#play-set');
  await $('#listen-first').waitFor();
  assert.deepEqual(await words('.listen-card'),pets.slice(0,2));
  await $('.find-pack').waitFor();
  assert.deepEqual(await page.evaluate(()=>historyOfClips.filter(c=>c.event==='ended' && c.current)
    .map(c=>[c.current,c.src])),[['cat','audio/cat.mp3'],['dog','audio/dog.mp3']]);
  assert.deepEqual((await words('.find-pack button')).sort(),pets);
  await tap('#game-back');
  await $('#lessons').waitFor();
  assert.deepEqual(await words('#picked-words .pick.complete'),pets);
  await totals(3,3);

  await tap('.topic[data-topic=fruits]');
  await page.evaluate(()=>Promise.all(preparing.values()));
  await burst(['apple','banana','orange']);
  await tap('#play-set');
  await tap('#skip-listen');
  await $('.find-pack').waitFor();
  await tap('#game-back');
  await $('#lessons').waitFor();
  assert.deepEqual(await words('#picked-words .pick.complete'),['orange']);
  await tap('#play-set');
  await $('#listen-first .listen-card.current').first().waitFor();
  await page.evaluate(()=>history.back());
  await $('#lessons').waitFor();
  // An interrupted clip must never grant credit or reopen the quiz later.
  await page.waitForTimeout(1200);
  assert(await $('#play-game').isHidden());
  assert.equal(await $('#game-stage > *').count(),0);
  assert(await page.evaluate(()=>player.paused));
  await totals(6,4);
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS: rapid selections, completed audio, interrupted-word preview, skip and Back');
}
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { await run(browser); } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
