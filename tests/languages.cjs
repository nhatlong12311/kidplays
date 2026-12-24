// Prove that words, Sao, clips, saved reviews and stories follow independent controls.
const assert = require('node:assert/strict');
const {chromium,webkit} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const portable = process.env.TEST_HTML;
let base = portable ? require('node:url').pathToFileURL(portable).href :
  process.env.TEST_URL || 'http://127.0.0.1:3000/';
const languages = {en:'Cat',vi:'con mèo',zh:'猫',ja:'ねこ',ko:'고양이',fr:'le chat',es:'el gato'};
const ipad = {hasTouch:true,isMobile:true,viewport:{width:810,height:1080},serviceWorkers:'block'};

async function run(browser) {
  const page=await browser.newPage(ipad);
  const errors=[];
  if (portable) {
    // Exercise WebKit from disk. On managed Chromium supply only the one HTML
    // document, even when file URLs are blocked by browser policy.
    await page.route(/^https?:/,route=>{
      if (route.request().url()===base) return route.continue();
      errors.push('Unexpected network request '+route.request().url().slice(0,120));
      return route.abort('internetdisconnected');
    });
  }
  page.setDefaultTimeout(24000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const choose=code=>$('#learn-language').selectOption(code);
  const listen=async(selector,file,event='ended')=>{
    await page.evaluate(()=>{window.testHeard=[];});
    await tap(selector);
    await page.waitForFunction(([event,file])=>testHeard.includes(event+':'+file),[event,file])
      .catch(async e=>{throw Error(file+' '+event+' missing, got '+JSON.stringify(await page.evaluate(()=>testHeard)),{cause:e});});
  };
  await page.addInitScript(()=>{
    if (!localStorage.getItem('tinytalk.progress.v1')) {
      localStorage.setItem('tinytalk.progress.v1',JSON.stringify({heard:['animals/Dog'],rounds:4}));
      localStorage.setItem('tinytalk.learn-language','unsupported');
      // Earlier versions offered English on shelves missing study-language audio.
      localStorage.setItem('tinytalk.stories.v1',JSON.stringify({modes:{zh:'en'}}));
    }
    document.addEventListener('DOMContentLoaded',()=>{
      window.testHeard=[];
      for (const event of ['playing','ended']) player.addEventListener(event,()=>{
        const url=player.currentSrc||player.src;
        const file=[...clips].find(([path,src])=>src===url||new URL(path,location.href).href===url)?.[0];
        if (file) testHeard.push(event+':'+file);
      },{capture:true});
    });
  });
  await page.goto(base,{timeout:90000});
  assert.deepEqual(errors,[]);
  await tap('.settings');
  assert.equal(await $('#learn-language').inputValue(),'en');
  assert.equal(await $('#guide-language').inputValue(),'vi');
  assert.equal(await $('#heard-total').textContent(),'1');
  assert.equal(await $('#round-total').textContent(),'4');
  assert.deepEqual(await $('#learn-language option').evaluateAll(nodes=>nodes.map(n=>n.value)),Object.keys(languages));

  if (portable) {
    assert.equal(await page.evaluate(()=>Object.keys(embeddedStudyPacks).length),7);
  } else {
    // Delay the first pack so a tap arrives before the MP3s have loaded.
    let release;
    const pending=new Promise(resolve=>release=resolve);
    const request=page.waitForRequest('**/packs/ja.bin');
    await page.route('**/packs/ja.bin',async route=>{await pending; await route.continue();},{times:1});
    await choose('ja');
    await request;
    await tap('#learn-sample');
    assert.equal(await $('#learn-sample').getAttribute('aria-pressed'),'true');
    release();
    await page.waitForFunction(()=>testHeard.includes('ended:packs/ja/cat.mp3'));
    assert.equal(await $('#learn-sample').getAttribute('aria-pressed'),'false');
  }

  for (const [code,cat] of Object.entries(languages)) {
    await choose(code);
    const variant=await page.evaluate(()=>study.variant);
    assert.equal(variant,code);
    assert.equal(await $('#learn-sample strong').textContent(),cat);
    assert.equal(await $('#learn-sample strong').getAttribute('lang'),code);
    if (!['en','vi'].includes(code)) {
      const {snail,tortoise}=await page.evaluate(()=>({
        snail:study.bookWord('snail'),tortoise:study.bookWord('tortoise')
      }));
      const pondSnail={zh:'田螺',ja:'たにし',ko:'우렁이',fr:'l’escargot',es:'el caracol'};
      assert.equal(snail.text,pondSnail[code]);
      assert.equal(snail.src,'packs/'+code+'/story-word-snail.mp3');
      assert.equal(tortoise.src,'packs/'+code+'/story-word-tortoise.mp3');
    }
    const sample=code==='en'?'audio/cat.mp3':'packs/'+code+'/cat.mp3';
    for (const guide of ['vi','en']) {
      await $('#guide-language').selectOption(guide);
      assert.equal(await $('#learn-language').inputValue(),code);
      const info=await page.evaluate(()=>({
        word:study.word('animals','Cat'), intro:parkLine('hello'), locale:study.locale,
        fruit:study.label('fruits','Orange'), paint:study.label('colors','Orange')
      }));
      assert.equal(info.word.src,sample);
      assert.equal(info.word.text,cat);
      assert.equal(info.word.lang,info.locale);
      assert.equal(info.intro.lang,guide==='vi'?'vi-VN':'en-US');
      if (code!=='en') assert.notEqual(info.fruit,info.paint);
    }
    await listen('#learn-sample',sample);
    assert.equal(await $('#heard-total').textContent(),code==='en'?'1':'0','Sample counted as a lesson');
    assert(await $('#learn-status').isHidden());
  }
  await choose('vi');
  await $('#vi-voice').selectOption('north');
  await listen('#learn-sample','packs/vi-north/cat.mp3');
  await listen('#guide-sample','voice/park-hello-en.mp3','playing');
  await choose('fr');
  assert.equal(await $('#guide-sample').getAttribute('aria-pressed'),'false');
  await $('#guide-language').selectOption('vi');
  await listen('#guide-sample','voice/park-hello-north.mp3');
  await $('#guide-language').selectOption('en');
  await tap('dialog .close');
  await page.reload();
  assert.equal(await $('#guide-language').inputValue(),'en');
  assert.equal(await $('#learn-language').inputValue(),'fr');
  await tap('#park-learn');
  const catCard='.card[data-word=cat]';
  assert.equal(await $(catCard).getAttribute('aria-label'),'le chat');
  await listen(catCard,'packs/fr/cat.mp3');
  async function visitHome(code,expected,discover=false) {
    await tap('#open-games');
    await tap('[data-game=world]');
    await tap('[data-place=home]');
    assert.equal(await $('#discoveries').textContent(),expected+' / 11');
    assert.equal(await $('[data-thing=kitten]').getAttribute('aria-label'),languages[code]);
    if (discover) {
      await listen('[data-thing=kitten]','packs/'+code+'/cat.mp3');
      assert.equal(await $('#discoveries').textContent(),'1 / 11');
      assert.equal(await $('#world-word').textContent(),languages[code]);
    }
    await tap('.world-back');
    await $('.place-list').waitFor();
    await tap('.world-back');
    await tap('#games-home');
  }
  await visitHome('fr',0,true);
  const hand=await $('.card').evaluateAll(nodes=>nodes.map(n=>n.dataset.item));
  assert.equal(await page.evaluate(()=>lessonPlan().targets.some(x=>x.word==='Cat')),true);
  await tap('.settings');
  assert.equal(await $('#heard-total').textContent(),'1');
  await choose('ko');
  assert.equal(await $('#heard-total').textContent(),'0');
  assert.equal(await $('.card.heard').count(),0);
  assert.deepEqual(await $('.card').evaluateAll(nodes=>nodes.map(n=>n.dataset.item)),hand);
  await choose('fr');
  assert.equal(await $('.card.heard').getAttribute('data-word'),'cat');
  await tap('dialog .close');
  await visitHome('fr',1);
  await tap('.settings');
  await choose('en');
  assert.equal(await $('#round-total').textContent(),'4');
  await choose('ko');
  await tap('dialog .close');
  await visitHome('ko',0);
  await listen(catCard,'packs/ko/cat.mp3');
  await listen('#lesson-guide','voice/sao-hello-en.mp3','playing');
  await tap('#play-set');
  await $('#play-game[data-answer]').waitFor();
  const key=await $('#play-game').getAttribute('data-answer');
  assert.equal(await $('#game-line').getAttribute('lang'),'ko');
  assert.equal(await $('#game-line').textContent(),await page.evaluate(key=>study.text('find-'+key),key));
  await page.waitForFunction(key=>testHeard.includes('playing:packs/ko/find-'+key+'.mp3'),key);
  await tap('#game-back');
  await tap('#open-drawing');
  await listen('.pen[data-ink-name=Orange]','packs/ko/color-orange.mp3');
  await tap('#close-drawing');
  await tap('#lesson-home');
  await tap('#park-math');
  await tap('[data-mode=count]');
  await listen('.count-item:first-of-type','packs/ko/one.mp3');
  await tap('#activity-back');
  await $('.challenge-menu').waitFor();
  await tap('#activity-back');
  await tap('#park-books');
  await tap('[data-lang=both]');
  await listen('.book-cover[data-book=rabbit]','packs/ko/story-rabbit-0.mp3','playing');
  assert.equal(await $('.book-text [lang=vi]').count(),2);
  assert.equal(await $('.book-text [lang=ko]').count(),2);
  assert.equal(await $('.book-text [lang=en]').count(),0);
  await listen('.story-spot','packs/ko/basket.mp3');
  assert.equal(await $('.story-term').textContent(),'바구니');
  await tap('.book-actions .primary');
  await $('.reader [data-page="1"]').waitFor();
  await tap('#activity-back');
  await $('.library').waitFor();
  await tap('#activity-back');
  await tap('.settings');
  await choose('zh');
  await tap('dialog .close');
  await tap('#park-books');
  assert.equal(await $('[data-lang=both]').getAttribute('aria-pressed'),'true');
  assert.equal(await $('[data-lang=en]').count(),0);
  await listen('.book-cover[data-book=rabbit]','packs/zh/story-rabbit-1.mp3','playing');
  assert.equal(await $('.story-line[lang=zh]').textContent(),'一只黄蝴蝶给小兔子带路。');
  await tap('#activity-back');
  await tap('[data-shelf=fables]');
  await listen('.book-cover[data-book=lion]','voice/park-lion-0-vi-north.mp3','playing');
  assert.equal(await $('.book-text button[lang=zh]').count(),2);
  await listen('.task-line[lang=zh]','packs/zh/story-lion-0-ask.mp3');
  await listen('.story-spot','packs/zh/story-word-mouse.mp3');
  assert.equal(await $('.story-term').textContent(),'小老鼠');
  await $('.book-actions .primary').tap();
  await $('button.story-line[lang=vi]').waitFor();
  assert(await $('.story-term').isHidden());
  await tap('#activity-back');
  await tap('.book-cover[data-book=race]');
  await listen('.story-spot','packs/zh/story-word-tortoise.mp3');
  assert.equal(await $('.story-term').textContent(),'乌龟');
  await tap('#activity-back');
  await tap('[data-shelf=folklore]');
  await tap('.book-cover[data-book=snail]');
  await listen('.reader [data-lang=zh]','packs/zh/story-snail-0.mp3','playing');
  assert.equal(await $('.book-text [lang=vi]').count(),0);
  await listen('.story-spot','packs/zh/story-word-snail.mp3');
  assert.equal(await $('.story-term').textContent(),'田螺');
  await page.reload();
  assert.equal(await $('#learn-language').inputValue(),'zh');
  assert.equal(await $('#guide-language').inputValue(),'en');
  await tap('#park-books');
  assert.equal(await $('[data-lang=zh]').getAttribute('aria-pressed'),'true');
  await listen('.book-cover[data-book=snail]','packs/zh/story-snail-0.mp3','playing');
  assert.equal(await $('.story-spot').getAttribute('aria-pressed'),'true');
  for (let i=1;i<4;i++) {
    await tap('.book-actions .primary');
    await $('.reader [data-page="'+i+'"]').waitFor();
    await tap('.story-spot');
  }
  await listen('.book-actions .primary','packs/zh/story-end.mp3','playing');
  await listen('.talk-about button[lang=zh]','packs/zh/story-snail-question.mp3');
  assert.equal(await $('.talk-about button').count(),1);
  const saved=await page.evaluate(()=>Object.fromEntries(['en','fr','ko','zh'].map(code=>
    [code,JSON.parse(localStorage.getItem('tinytalk.progress.v1'+(code==='en'?'':'.'+code)))?.heard || []])));
  assert.deepEqual(saved,{en:['animals/Dog'],fr:['animals/Cat'],ko:['animals/Cat'],zh:[]});
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(engine,portable?'standalone HTML without external requests':'web with delayed first tap','PASS 14 language pairs, saved progress, real speech, games, math, drawing, stories');
}

// A parent can switch again before a large pack arrives, or use Safari with
// storage disabled. Neither case may start a clip from the old selection.
async function verifySwitching(browser) {
  const page=await browser.newPage(ipad);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(20000);
  await page.addInitScript(()=>{
    for (const op of ['getItem','setItem']) Storage.prototype[op]=()=>{throw new DOMException('Denied','SecurityError');};
    document.addEventListener('DOMContentLoaded',()=>{
      window.samples=[];
      player.addEventListener('playing',()=>{
        const path=[...clips].find(([,url])=>player.currentSrc===url)?.[0];
        if (path) samples.push(path);
      });
    });
  });
  let finish;
  const waitForSwitch=new Promise(resolve=>finish=resolve);
  await page.route('**/packs/fr.bin',async route=>{
    await waitForSwitch;
    await route.continue().catch(()=>{}); // The previous request may already be aborted.
  },{times:1});
  await page.goto(base,{timeout:90000});
  assert.deepEqual(errors,[]);
  await page.tap('.settings');
  const choose=code=>page.selectOption('#learn-language',code);
  const waitForPack=code=>page.waitForFunction(code=>clips.has('packs/'+code+'/cat.mp3'),code);
  const sample='#learn-sample';
  const requested=page.waitForRequest('**/packs/fr.bin');
  await choose('fr');
  await requested;
  await page.tap(sample);
  await choose('es');
  finish();
  assert.equal(await page.getAttribute(sample,'aria-pressed'),'false');
  await waitForPack('es');
  await page.tap(sample);
  await page.waitForFunction(()=>samples.includes('packs/es/cat.mp3'));
  await page.tap(sample);
  assert.deepEqual(await page.evaluate(()=>samples),['packs/es/cat.mp3']);
  const old=await page.evaluate(()=>clips.get('packs/es/cat.mp3'));
  await choose('zh');
  await waitForPack('zh');
  assert.equal(await page.evaluate(url=>fetch(url).then(()=>true,()=>false),old),false,'Stale clip URL survived a switch');
  assert(await page.evaluate(()=>[...clips.keys(),...preparing.keys()].every(path=>!path.startsWith('packs/')||path.startsWith('packs/zh/'))));

  // A failed request should allow retrying without a reload or lost settings.
  await page.route('**/packs/ko.bin',route=>route.abort(),{times:1});
  await choose('ko');
  await page.locator('#learn-status').filter({hasText:'Chưa tải được'}).waitFor();
  await page.tap(sample);
  await page.waitForFunction(()=>samples.includes('packs/ko/cat.mp3'));
  assert(await page.locator('#learn-status').isHidden());
  const bytes=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','packs','ja.bin'));
  await page.route('**/packs/ja.bin',route=>route.fulfill({body:bytes.subarray(0,bytes.length-10)}),{times:1});
  await choose('ja');
  await page.locator('#learn-status').filter({hasText:'Chưa tải được'}).waitFor();
  assert.equal(await page.evaluate(()=>clips.has('packs/ja/cat.mp3')),false,'Accepted a partial voice pack');
  await page.tap(sample);
  await page.waitForFunction(()=>samples.includes('packs/ja/cat.mp3'));
  await choose('ko');
  await waitForPack('ko');
  await page.selectOption('#guide-language','en');
  await page.tap('dialog .close');
  await page.tap('#park-learn');
  assert.equal(await page.getAttribute('.card[data-word=cat]','aria-label'),'고양이');
  assert.equal(await page.inputValue('#guide-language'),'en');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(engine,'PASS rapid changes, released clips, failed and truncated download retries, storage denied');
}

(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  let server;
  try {
    if (portable && engine==='chromium') {
      // Stream the document directly, outside the test protocol's message limit.
      const fs=require('node:fs');
      const bytes=fs.statSync(portable).size;
      server=require('node:http').createServer((request,response)=>{
        if (request.url!=='/TinyTalk.html') return response.writeHead(404).end();
        response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':bytes});
        fs.createReadStream(portable).pipe(response);
      });
      server.listen(0,'127.0.0.1');
      await require('node:events').once(server,'listening');
      base='http://127.0.0.1:'+server.address().port+'/TinyTalk.html';
    }
    if (!portable) await verifySwitching(browser);
    await run(browser);
  } finally {
    await browser.close();
    server?.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
