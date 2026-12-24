// Touch-screen checks for the path from a lesson to word practice and back.
const assert = require('node:assert/strict');
const {chromium,webkit} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function run(browser) {
  const page = await browser.newPage({
    viewport:{width:390,height:844}, isMobile:true, hasTouch:true, serviceWorkers:'block'
  });
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(12000);
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const $ = selector=>page.locator(selector);
  const tap = selector=>$(selector).tap();
  const back = async target=>{
    // Same-document entries share the URL. Wait for the screen, not a page load.
    await page.evaluate(()=>history.back());
    await $(target).waitFor();
  };
  const cards = ()=>$('.cards .card').evaluateAll(nodes=>nodes.map(n=>n.dataset.word));
  const game = $('#play-game');
  const options = $('.find-pack button');
  const board = step=>$('#play-game[data-mode=find][data-step="'+step+'"] #replay:enabled').waitFor();
  const answer = ()=>game.getAttribute('data-answer');
  const choose = id=>tap('.find-pack button[data-word="'+id+'"]');
  await page.evaluate(()=>{
    window.coachClips = [];
    window.wordsHeard = [];
    player.addEventListener('playing',()=>{
      coachClips.push([...clips].find(([,url])=>url===player.currentSrc)?.[0]);
    });
    player.addEventListener('ended',()=>{
      wordsHeard.push([...clips].find(([,url])=>url===player.currentSrc)?.[0]);
    },{capture:true});
  });
  const hearSao = id=>page.waitForFunction(name=>coachClips.includes('voice/sao-'+name+'.mp3'),id);
  await tap('#lesson-guide');
  await hearSao('hello');

  // Phone controls should be reachable with a finger and browser Back should
  // navigate within the activity before it leaves the app.
  await tap('#open-drawing');
  for (const viewport of [{width:390,height:844},{width:844,height:390}]) {
    await page.setViewportSize(viewport);
    const pens = await $('#pens .pen').evaluateAll(buttons=>buttons.map(b=>{
      const {x,y,width,height} = b.getBoundingClientRect();
      return Math.round(Math.min(width,height))>=48 && x>=0 && y>=0 &&
        x+width<=innerWidth+1 && y+height<=innerHeight+1 &&
        b.contains(document.elementFromPoint(x+width/2,y+height/2));
    }));
    assert.equal(pens.length,11);
    assert(pens.every(Boolean),'Small or unreachable pencil at '+viewport.width+'px');
  }
  await page.setViewportSize({width:390,height:844});
  await back('#lessons');
  await tap('#open-games');
  await tap('[data-game=world]');
  await tap('[data-place=farm]');
  await tap('#world-hint');
  const butterfly = $('[data-thing=butterfly]');
  const box = await butterfly.boundingBox();
  assert(Math.min(box.width,box.height)>=48,'Small butterfly target');
  await butterfly.tap();
  await tap('.next-place');
  await tap('.prev-place');
  assert.equal(await $('#discoveries').textContent(),'1 / 12');
  await back('.place-list');
  await back('#game-menu');
  await back('#lessons');

  // The three different cards the child heard should become the three prompts.
  await tap('.topic[data-topic=fruits]');
  const hand = await cards();
  assert.equal(hand.length,8);
  const selected = [hand[6],hand[4],hand[7]];
  for (const id of [selected[0],selected[1],selected[1],selected[2]]) {
    const since = await page.evaluate(()=>wordsHeard.length);
    await tap('.card[data-word="'+id+'"]');
    await page.waitForFunction(([i,key])=>wordsHeard.slice(i).includes('audio/'+key+'.mp3'),[since,id]);
  }
  await tap('.topic[data-topic=vehicles]');
  await tap('.topic[data-topic=fruits]');
  assert.deepEqual(await cards(),hand);
  const heard = await $('.cards .heard').evaluateAll(nodes=>nodes.map(n=>n.dataset.word));
  assert.deepEqual(heard.sort(),[...selected].sort());
  await tap('#lesson-guide');
  await hearSao('play');
  await tap('#play-set');
  const prompts = [];
  for (const step of [0,1,2]) {
    await board(step);
    const id = await answer();
    prompts.push(id);
    assert.equal(await game.getAttribute('data-topic'),'fruits');
    assert.equal(await options.count(),3);
    assert.deepEqual((await options.evaluateAll(nodes=>nodes.map(n=>n.dataset.word))).sort(),
      [...selected].sort(),'The child had to choose among unfamiliar pictures');
    if (!step) {
      await $('.find-pack button:not([data-word="'+id+'"])').first().tap();
      assert.equal(await answer(),id);
      assert.equal(await $('#prizes .earned').count(),0);
    }
    await choose(id);
  }
  assert.deepEqual([...prompts].sort(),[...selected].sort());
  await $('#game-finish').waitFor();
  assert.equal(await $('#game-finish [data-review]').count(),3);
  await hearSao('bravo');
  await tap('#review-guide');
  await hearSao('review');
  await $('#game-finish [data-review]').first().tap();
  await $('#game-finish .review-art canvas').waitFor();
  await tap('#finish-home');
  await page.locator('#park-learn').tap();
  await $('#lessons').waitFor();
  assert.deepEqual(await cards(),hand);

  // Retain the missed word, not merely the final star count.
  await page.reload();
  await page.locator('#park-learn').tap();
  await tap('.settings');
  assert.equal(await $('#level').inputValue(),'auto');
  const totals = () => $('#parent-progress .totals strong').allTextContents();
  assert.deepEqual(await totals(),['3','2','1'],'Count distinct words and unassisted matches');
  const missed = prompts[0].replaceAll('-',' ');
  assert((await $('#practice-words').textContent()).toLowerCase().includes(missed),
    'Missing practice word: '+missed);
  await $('#level').selectOption('start');
  await tap('dialog .close');
  assert.equal((await cards()).length,4);
  for (const [width,height] of [[768,1024],[390,844]]) {
    await page.setViewportSize({width,height});
    const fits=await $('.cards .card').evaluateAll(tiles=>tiles.every(tile=>{
      const card=tile.getBoundingClientRect();
      const toy=tile.querySelector('.toy').getBoundingClientRect();
      return toy.width>0 && toy.left>=card.left && toy.right<=card.right &&
        toy.top>=card.top && toy.bottom<=tile.querySelector('.caption').getBoundingClientRect().top+1;
    }));
    assert(fits,'Clipped beginner card at '+width+'px');
  }
  await tap('#play-set');
  await board(0);
  assert.equal(await options.count(),2);
  await tap('#game-guide');
  assert.equal(await $('.find-pack .hint').getAttribute('data-word'),await answer());
  await back('#lessons');
  await page.reload();
  await page.locator('#park-learn').tap();
  assert.equal((await cards()).length,4);
  await tap('.settings');
  assert.equal(await $('#level').inputValue(),'start');
  await tap('#practice-again');
  await board(0);
  assert.equal(await answer(),prompts[0]);
  await choose(prompts[0]);
  await back('#lessons');
  await tap('.settings');
  assert.deepEqual(await totals(),['3','3','1'],'Practice should update correct answers once');
  assert(await $('#practice-again').isHidden(),'Independently answered word still requires practice');
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS: phone touch targets, browser Back, personal quiz, progress and practice');
}

(async ()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { await run(browser); }
  finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
