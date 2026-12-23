// ENGINE=chromium node tests/shopping.cjs (or ENGINE=webkit)
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.env.ENGINE || 'chromium';
const base=process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function run(browser) {
  const page=await browser.newPage({
    viewport:{width:390,height:844}, hasTouch:true, isMobile:true, serviceWorkers:'block'
  });
  const issues=[];
  page.on('pageerror',e=>issues.push(e.message));
  page.on('response',r=>{if(r.status()>=400) issues.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(15000);
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  // Observe actual recorded audio, including clips played through local blob URLs.
  await page.evaluate(()=>{
    window.heard=[];
    player.addEventListener('playing',()=>{
      for(const [file,url] of clips) if(player.currentSrc===new URL(url,location.href).href) {
        heard.push(file);
        break;
      }
    });
  });
  const hear=(file,count=1)=>page.waitForFunction(([f,n])=>heard.filter(s=>s===f).length>=n,[file,count]);
  const selected=['pineapple','grapes','pear'];
  await tap('.topic[data-topic=fruits]');
  for(const id of selected) await tap('.card[data-word="'+id+'"]');
  await tap('#play-set');
  for(let i=0;i<3;i++){
    await $('#play-game[data-step="'+i+'"] #replay:enabled').waitFor();
    const id=await $('#play-game').getAttribute('data-answer');
    assert(selected.includes(id));
    await tap('.find-pack button[data-word="'+id+'"]');
  }
  await $('#game-finish').waitFor();
  await tap('#go-shopping');
  await $('.field[data-scene=supermarket]').waitFor();
  await page.evaluate(()=>history.back());
  await $('#game-finish').waitFor();
  await page.evaluate(()=>{heard.length=0;});
  await tap('#go-shopping');
  await $('.shopping-list').waitFor();
  const list=await $('.shopping-list [data-fruit]').evaluateAll(els=>els.map(e=>e.dataset.fruit));
  assert.deepEqual([...list].sort(),selected.sort());
  const goods=await $('.thing.product').evaluateAll(els=>els.map(e=>e.dataset.thing));
  assert.equal(new Set(goods).size,goods.length);
  assert(list.every(id=>goods.includes(id)));
  for(const [i,id] of list.entries()){
    const prompt='voice/basket-'+id+'.mp3';
    await hear(prompt);
    assert.equal(await $('.shopping-list [aria-current=step]').getAttribute('data-fruit'),id);
    assert(!await $('#shopping-done').isVisible());
    if(!i){
      await tap('[data-thing=milk]');
      await hear('talk/milk.mp3');
      await hear(prompt,2);
      assert.equal(await $('.items-count').textContent(),'0');
      await tap('#world-hint');
      assert(await $('[data-thing="'+id+'"].look').isVisible());
    }
    await tap('[data-thing="'+id+'"]');
    assert.equal(await $('.items-count').textContent(),String(i+1));
    assert.equal(await $('.shopping-list .bought').count(),i+1);
  }
  await hear('talk/shopping-done.mp3');
  await tap('#shopping-done');
  await $('#game-finish').waitFor();
  assert.equal(await $('#game-finish [data-review]').count(),3);
  assert.equal(await $('#little-world .thing').count(),0);
  await tap('#finish-home');
  await page.locator('#park-learn').tap();
  await $('#lessons').waitFor();
  assert.deepEqual(issues,[]);
  console.log(engine,'PASS: three reviewed fruits, shopping requests, retry, basket and return');
}

(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { await run(browser); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
