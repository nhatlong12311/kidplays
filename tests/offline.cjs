// node tests/offline.cjs [ENGINE=chromium|webkit, TEST_URL, CHROMIUM_PATH, WEBKIT_PATH]
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {once} = require('node:events');
const {createHash} = require('node:crypto');
const {chromium, webkit, devices} = require('playwright');
const root = path.resolve(__dirname, '..');
const engine = process.env.ENGINE || 'chromium';
const mime = {
  html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript', json:'application/json',
  webmanifest:'application/manifest+json', mp3:'audio/mpeg', woff2:'font/woff2',
  svg:'image/svg+xml', webp:'image/webp', png:'image/png', txt:'text/plain', bin:'application/octet-stream'
};

// Use a project subpath and forbid HTTP caching so only the worker can serve a cold start.
let release='previous';
function serve(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const file = url.pathname.slice('/kidplays/'.length) || 'index.html';
  const type = mime[path.extname(file).slice(1)];
  if (!url.pathname.startsWith('/kidplays/') || !/^[\w-][\w./-]*$/.test(file) || !type)
    return res.writeHead(404).end();
  if (release==='interrupted' && file==='books.js') return res.writeHead(503).end();
  fs.readFile(path.join(root,file), (error,bytes) => {
    if (error) return res.writeHead(404).end();
    // Serve a distinct first worker and cache without keeping an old build in git.
    if (release==='previous') {
      if (file==='sw.js') bytes='// previous release\n'+bytes;
      if (file==='offline-assets.js') bytes=bytes.toString().replace(/"version": "[^"]+"/,'"version": "previous"');
    }
    res.writeHead(200, {'Content-Type':type, 'Cache-Control':'no-store'}).end(bytes);
  });
}

async function retryUpgrade(page) {
  const previous='tinytalk:/kidplays/:previous';
  const states = state => page.locator('#offline-state[data-state='+state+']').waitFor({state:'attached',timeout:120000});
  const saved = () => page.evaluate(()=>caches.keys());
  assert((await saved()).includes(previous));
  release='interrupted';
  await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
  await states('update-failed');
  assert((await saved()).includes(previous));
  assert(await page.evaluate(async()=>(await fetch('books.js')).ok),'Previous worker stopped serving stories');
  release='current';
  await page.evaluate(()=>{qa.previous=navigator.serviceWorker.controller;});
  await page.tap('.settings');
  await page.tap('#offline-retry');
  await states('ready');
  // The new worker sends "ready" just before cleaning up the previous cache.
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==qa.previous &&
    navigator.serviceWorker.controller?.state==='activated');
  const cachesAfter=await saved();
  assert(!cachesAfter.includes(previous));
  assert.equal(cachesAfter.length,1);
  console.log(engine,'interrupted upgrade and retry PASS');
}

// Observe decoded media, including blob URLs. A speech-synthesis fallback cannot pass.
function observe() {
  const digest = async url => {
    const response = await fetch(url);
    if (!response.ok) throw Error(url+' HTTP '+response.status);
    const bytes = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
    return btoa(String.fromCharCode(...new Uint8Array(bytes)));
  };
  const seen = new WeakSet(), play = HTMLMediaElement.prototype.play;
  window.qa = {digest, playing:[], ended:[]};
  HTMLMediaElement.prototype.play = function(...args) {
    if (!seen.has(this)) {
      seen.add(this);
      for (const kind of ['playing','ended']) this.addEventListener(kind, async () => {
        qa[kind].push(await digest(this.currentSrc || this.src));
      }, {capture:true}); // Read the old source before the app queues the next clip.
    }
    return play.apply(this,args);
  };
}

const assets = {};
function include(file) {
  assets[file] = createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('base64');
}
include('index.html');
include('effects/credits.txt');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
for (const [,file] of html.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css|webmanifest))"/g)) include(file);
for (const dir of ['audio','effects','voice','talk','sounds','art','fonts','packs']) {
  for (const name of fs.readdirSync(path.join(root,dir))) {
    if (/\.(mp3|webp|svg|png|woff2|bin)$/.test(name)) include(dir+'/'+name);
  }
}
const audioCount = Object.keys(assets).filter(f=>f.endsWith('.mp3')).length;
assert(audioCount >= 347, 'Missing original audio in the checkout');

async function exercise(page) {
  const tap = selector => page.locator(selector).tap();
  async function hear(file,kind='ended') {
    assert(assets[file], 'Missing '+file);
    await page.waitForFunction(([event,hash])=>qa[event].includes(hash), [kind,assets[file]])
      .catch(error=>{ throw Error(file+' never reached '+kind, {cause:error}); });
  }
  // No visit to these activities before the server was stopped.
  await tap('#park-think');
  await tap('[data-mode=memory]');
  await hear('voice/park-memory.mp3');
  await tap('#activity-back');
  await page.locator('.challenge-menu').waitFor();
  await tap('#activity-back');
  await tap('#park-math');
  await tap('[data-mode=count]');
  await page.locator('.count-item').first().tap();
  await hear('talk/one.mp3');
  await tap('#activity-back');
  await page.locator('.challenge-menu').waitFor();
  await tap('#activity-back');
  await tap('#park-pet');
  await tap('[data-friend=Panda]');
  await tap('[data-care=brush]');
  await hear('voice/park-brush.mp3');
  await tap('#activity-back');
  await tap('#park-books');
  await tap('.book-cover[data-book=rabbit]');
  await hear('voice/park-rabbit-0-vi.mp3');
  await hear('voice/park-rabbit-0-en.mp3');
  await tap('.story-spot');
  await tap('.book-actions .primary');
  await page.locator('[data-page="1"]').waitFor();
  await tap('#activity-back');
  await page.locator('.library').waitFor();
  await tap('#activity-back');

  // The new guide language and alternate Vietnamese voice must also work
  // from a cold installation, even though neither has ever been selected.
  await tap('.settings');
  await page.selectOption('#guide-language','en');
  await page.selectOption('#vi-voice','north');
  await tap('#guide-sample');
  await hear('voice/park-hello-en.mp3');
  await tap('dialog .close');
  await tap('#park-books');
  await hear('voice/park-books-en.mp3');
  await tap('[data-shelf=fables]');
  await tap('.book-cover[data-book=race]');
  await hear('voice/park-race-0-vi-north.mp3');
  await hear('voice/park-race-0-en.mp3');
  await tap('#activity-back');
  await page.locator('.library').waitFor();
  await tap('#activity-back');
  await tap('#park-learn');
  await tap('.topic[data-topic=vehicles]');
  const car = '.card[aria-label="Car"]';
  for (let i=0; i<2 && !await page.locator(car).count(); i++) await tap('#change-set');
  assert.match(await page.locator(car+' .toy').evaluate(el=>getComputedStyle(el).backgroundImage), /transport\.webp/);
  await tap(car);
  await hear('audio/car.mp3');
  await hear('effects/car.mp3');
  await tap(car); // Traffic signal
  await tap(car); // Car wash
  await hear('sounds/wash.mp3');

  await tap('#open-drawing');
  await tap('.pen[aria-label="Blue"]');
  await hear('audio/blue.mp3');
  const ink = () => page.locator('#paper').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);
  await tap('#paper');
  assert(await ink(), 'No ink on the drawing canvas');
  await tap('#undo');
  assert.equal(await ink(),0);
  await tap('#close-drawing');

  await tap('.settings');
  await page.locator('#level').selectOption('challenge');
  await tap('dialog .close');
  await tap('#open-games');
  await tap('[data-game=find]');
  // Review the completed set and explicitly start another one while offline.
  for (const step of [0,1,2,0]) {
    const board = page.locator('#play-game[data-step="'+step+'"] .find-pack');
    await board.waitFor();
    const choices = await board.locator('button').evaluateAll(items=>items.map(b=>[b.dataset.word,b.dataset.topic]));
    assert.equal(choices.length,[3,4,6][step]);
    assert.equal(new Set(choices.map(([word])=>word)).size,choices.length);
    const answer = await page.locator('#play-game').getAttribute('data-answer');
    const topic = await page.locator('#play-game').getAttribute('data-topic');
    if (topic==='colors' || topic==='shapes') assert(choices.every(([,id])=>id===topic));
    await hear('voice/find-'+(topic==='colors'?'color-':'')+answer+'.mp3');
    await tap('.find-pack button[data-word="'+answer+'"]');
    assert.equal(await page.locator('#prizes .earned').count(),step+1);
    if (step===2) {
      await page.locator('#game-finish').waitFor();
      assert.equal(await page.locator('#game-finish [data-review]').count(),3);
      await tap('#play-again');
    }
  }
  await tap('#game-back');
  for (const game of ['feed','hide','paint','care','move','match']) {
    await tap('[data-game='+game+']');
    await page.locator('#play-game[data-mode='+game+'] #game-stage > *').first().waitFor({state:'attached'});
    assert((await page.locator('#game-line').textContent()).trim(), 'Missing prompt for '+game);
    await tap('#game-back');
  }
  await tap('[data-game=world]');
  await tap('[data-place=farm]');
  await hear('sounds/outdoors-loop.mp3','playing');
  const cow = '[data-thing=cow]';
  const canvas = page.locator(cow+'.living canvas');
  await canvas.waitFor();
  await tap(cow);
  assert.equal(await page.locator('#world-word').textContent(),'Cow');
  const frame = () => canvas.evaluate(c=>c.toDataURL());
  const before = await frame();
  await hear('talk/cow.mp3');
  assert((await frame()) !== before, 'Cow canvas stayed still');
  await hear('sounds/cow.mp3');
  for (const turn of [1,2]) {
    await tap(cow);
    assert.equal(await page.locator(cow).getAttribute('data-turn'),String(turn));
    assert.equal(await page.locator(cow+' > canvas.world-action').count(),1);
  }
  await page.locator(cow+' > canvas.world-action').waitFor({state:'detached'});
  assert.equal(await page.locator('#discoveries').textContent(),'1 / 12');
}

// A cached page without actual speech bytes is not a usable offline lesson.
async function coldLanguages(page) {
  const heard=async (variant,id)=>{
    const pack=fs.readFileSync(path.join(root,'packs',variant+'.bin'));
    const start=4+pack.readUInt32LE(0);
    const [at,length]=JSON.parse(pack.subarray(4,start)).index[id];
    const hash=createHash('sha256').update(pack.subarray(start+at,start+at+length)).digest('base64');
    await page.waitForFunction(hash=>qa.ended.includes(hash),hash);
  };
  // Visit unfamiliar shelves after disconnecting. Verify the actual MP3s
  // for a page, its prompt and a tap on the picture, not just the labels.
  for (const [lang,shelf,book,term] of [
    ['vi'],
    ['zh','folklore','snail','story-word-snail'],
    ['ko','fables','lion','story-word-mouse'],
    ['es','classics','ella','story-word-broom'],
    ['fr','fables','crow','story-word-jug'],
    ['ja','originals','kite','star']
  ]) {
    await page.tap('.settings');
    await page.selectOption('#learn-language',lang);
    await page.tap('#learn-sample');
    await heard(lang==='vi'?'vi-north':lang,'cat');
    assert.equal(await page.inputValue('#guide-language'),'en');
    await page.tap('dialog .close');
    if (!book) continue;
    await page.tap('#park-books');
    await page.tap('[data-shelf='+shelf+']');
    await page.tap('[data-lang='+lang+']');
    await page.tap('.book-cover[data-book='+book+']');
    await heard(lang,'story-'+book+'-0');
    await heard(lang,'story-'+book+'-0-ask');
    await page.tap('.story-spot');
    await heard(lang,term);
    await page.tap('#activity-back');
    await page.locator('.library').waitFor();
    await page.tap('#activity-back');
  }
}

async function main() {
  const server = process.env.TEST_URL ? null : http.createServer(serve);
  let browser;
  try {
    if (server) {
      server.listen(0,'127.0.0.1');
      await once(server,'listening');
    }
    const base = new URL(process.env.TEST_URL || 'http://127.0.0.1:'+server.address().port+'/kidplays/');
    base.pathname = base.pathname.replace(/\/?(?:index\.html)?$/, '/');
    base.search = base.hash = '';
    browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
    const context = await browser.newContext({...devices['iPad (gen 7)'],deviceScaleFactor:1});
    context.setDefaultTimeout(10000);
    const errors = [];
    context.on('weberror',event=>errors.push(event.error().message));
    await context.addInitScript(observe);
    const first = await context.newPage();
    await first.goto(base.href);
    await first.locator('#offline-state[data-state=ready]').waitFor({state:'attached',timeout:120000});
    if (server) await retryUpgrade(first);
    await first.close(); // No games or drawings have been opened yet.
    // WPE intercepts offline navigation before dispatching a service worker fetch.
    // Shut the HTTP server down for both engines and also disable Chromium networking.
    if (engine==='chromium') await context.setOffline(true);
    if (server) {
      server.close();
      server.closeAllConnections?.();
    } else await context.route('**/*',route=>route.abort('internetdisconnected'));

    for (const suffix of ['', 'index.html?offline=1']) {
      const page = await context.newPage();
      const response = await page.goto(new URL(suffix,base).href);
      await page.locator('#park-learn').waitFor();
      assert(response?.ok(), 'Offline navigation failed for '+suffix);
      if (engine==='chromium') assert(response.fromServiceWorker(),'Navigation did not use service worker');
      assert(await page.evaluate(()=>!!navigator.serviceWorker.controller));
      if (engine==='chromium') assert(await page.evaluate(()=>!navigator.onLine));
      if (!suffix) await exercise(page);
      else {
        // Safari can probe the first two bytes before requesting the full clip.
        const probe = await page.evaluate(async ()=>{
          const r = await fetch('sounds/cow.mp3',{headers:{Range:'bytes=0-1'}});
          return [r.status,r.headers.get('content-range'),(await r.arrayBuffer()).byteLength];
        });
        assert.deepEqual(probe,[206,'bytes 0-1/'+fs.statSync(path.join(root,'sounds/cow.mp3')).size,2]);
        const failed = await page.evaluate(async entries=>{
          const failures = [];
          for (let i=0;i<entries.length;i+=12) await Promise.all(entries.slice(i,i+12).map(async ([file,hash])=>{
            try { if (await qa.digest(file)!==hash) failures.push(file+' differs'); }
            catch { failures.push(file+' unavailable'); }
          }));
          return failures;
        },Object.entries(assets));
        assert.deepEqual(failed,[]);
        await coldLanguages(page);
      }
      await page.close();
    }
    assert.deepEqual(errors,[]);
    console.log(engine,'offline PASS: two cold starts, playground, math, logic, pets, bilingual audio, lessons, drawing, eight games,',audioCount,'MP3s,',Object.keys(assets).length,'assets checked');
  } finally {
    if (server?.listening) server.close();
    await browser?.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
