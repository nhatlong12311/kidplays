// ENGINE=webkit ORIENTATION=portrait node tests/continuous.cjs
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';
const views = process.env.ORIENTATION ? [process.env.ORIENTATION] : ['portrait','landscape'];
const targets = {feed:'food', hide:'hide', paint:'paint', care:'care', move:null, match:'slot'};

async function run(browser, view) {
  const device = devices['iPad (gen 7)'+(view==='landscape'?' landscape':'')];
  const page = await browser.newPage({...device,deviceScaleFactor:1,serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(15000);
  await page.goto(base);
  await page.evaluate(()=>{
    window.prompts = [];
    player.addEventListener('playing',()=>{
      const game = document.querySelector('#play-game:not([hidden]):not(.success)');
      if (game && document.querySelector('#replay.speaking')) {
        prompts.push([game.dataset.mode,game.dataset.step,game.dataset.answer].join('/'));
      }
    });
  });
  const tap = selector=>page.locator(selector).tap();
  const game = page.locator('#play-game');
  const stars = page.locator('#prizes .earned');
  await tap('#open-games');
  for (const [mode,attr] of Object.entries(targets)) {
    await tap('.game-list [data-game='+mode+']');
    let firstBook;
    for (const turn of [0,1,2,3]) {
      const step = turn%3;
      await page.locator('#play-game[data-mode='+mode+'][data-step="'+step+'"] #replay:enabled').waitFor();
      assert.equal(await stars.count(),step,mode+' stars before turn '+turn);
      assert.equal(await page.locator('#game-finish:visible').count(),0);
      const answer = await game.getAttribute('data-answer');
      await page.waitForFunction(key=>prompts.includes(key),[mode,step,answer].join('/'));
      const target = attr ? '[data-'+attr+'="'+answer+'"]' : '#did-it';
      if (mode==='paint') {
        const book = await game.locator('[data-paint]').evaluateAll(areas=>areas.map(a=>a.dataset.paint));
        if (!turn) firstBook = book;
        if (turn<3) assert.deepEqual(book,firstBook);
        else assert.notDeepEqual(book,firstBook,'Expected a new coloring page');
        assert.equal(await game.locator('[data-paint].filled').count(),step);
        const ink = await game.getAttribute('data-ink');
        await tap('.paints [data-color="'+ink+'"]');
      }
      await tap('#game-stage '+target);
      await stars.nth(step).waitFor();
      assert.equal(await stars.count(),step+1);
      if (mode==='paint' && step===2) assert.equal(await game.locator('.book-scene.complete .filled').count(),3);
    }
    // Leave during the fourth reward. Pending feedback must not start a new round.
    await tap('#game-back');
    await page.locator('.game-list').waitFor();
    assert(await game.isHidden());
    assert.equal(await page.locator('#game-stage > *').count(),0);
    console.log(engine,view,mode,'PASS: automatic fourth turn and menu exit');
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async ()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { for (const view of views) await run(browser,view); }
  finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
