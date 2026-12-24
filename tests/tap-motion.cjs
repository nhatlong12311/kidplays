// ENGINE=webkit TEST_URL=http://127.0.0.1:3000/ node tests/tap-motion.cjs
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function run(browser) {
  const page = await browser.newPage({...devices['iPad (gen 7)'],deviceScaleFactor:1,serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(12000);
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const tap = selector=>page.locator(selector).tap();
  const rabbit = page.locator('.card[data-word=rabbit]');
  const hands = await page.evaluate(()=>Math.ceil(lessonBank.animals.length/grid.children.length));
  for (let i=1; i<hands && !await rabbit.count(); i++) await tap('#change-set');
  assert.equal(await rabbit.count(),1,'Rabbit missing from the animal deck');

  await page.evaluate(async ()=>{
    await Promise.all(preparing.values());
    window.heard = [];
    player.onplaying = ()=>heard.push([...clips].find(([,src])=>src===player.src)?.[0]);
    // Observe at the end of the click, before playback can advance to the effect.
    grid.addEventListener('click',()=>{
      window.atTap = [...grid.querySelectorAll('.picture canvas')].map(c=>c.closest('.card').dataset.word);
    });
  });
  const canvases = page.locator('.cards .picture canvas');
  await rabbit.tap();
  assert.deepEqual(await page.evaluate(()=>atTap),['rabbit']);
  await page.waitForFunction(()=>heard.length);
  assert.equal(await page.evaluate(()=>heard[0]),'audio/rabbit.mp3');

  // A second tap feeds the rabbit and replaces the previous sound and animation.
  await rabbit.tap();
  assert.deepEqual(await page.evaluate(()=>atTap),['rabbit']);
  await page.waitForFunction(()=>heard.includes('effects/game-crunch.mp3'));
  assert.deepEqual(await page.evaluate(()=>heard.slice(-2)),['audio/rabbit.mp3','effects/game-crunch.mp3']);
  const other = page.locator('.card:not([data-word=rabbit])').first();
  await other.tap();
  assert.deepEqual(await page.evaluate(()=>atTap),[await other.getAttribute('data-word')]);
  await tap('.settings');
  assert.equal(await canvases.count(),0);
  await tap('#effects');
  await tap('dialog .close');

  // After a different animal, the rabbit plays with bubbles even with FX muted.
  await page.evaluate(()=>heard.length=0);
  await rabbit.tap();
  assert.equal(await page.evaluate(()=>lessonTurns.get('animals/Rabbit')),0);
  assert.deepEqual(await page.evaluate(()=>atTap),['rabbit']);
  // Wait for the painted rabbit, then check that it actually moves.
  await page.waitForFunction(()=>{
    const picture = grid.querySelector('[data-word=rabbit] .picture');
    if (picture.querySelector('.toy').style.visibility !== 'hidden') return false;
    const canvas = picture.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let hash = 0;
    for (let i=3; i<pixels.length; i+=64) hash = Math.imul(31,hash) + pixels[i];
    if (!hash) return false;
    window.firstFrame ??= hash;
    return hash !== window.firstFrame;
  });
  await page.waitForFunction(()=>!grid.querySelector('.playing, .picture canvas'));
  assert.equal(await rabbit.locator('.toy').isVisible(),true);
  assert.deepEqual(await page.evaluate(()=>heard),['audio/rabbit.mp3']);

  await tap('.settings');
  await tap('#motion');
  await tap('dialog .close');
  await rabbit.tap();
  assert.deepEqual(await page.evaluate(()=>atTap),[]);
  assert.equal(await page.evaluate(()=>lessonTurns.get('animals/Rabbit')),0,'No turns consumed with motion disabled');
  await page.waitForFunction(()=>heard.length===2);
  await tap('.settings');
  await tap('#motion');
  await tap('dialog .close');
  await rabbit.tap();
  assert.equal(await canvases.count(),1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>reduced.matches);
  await rabbit.tap();
  assert.deepEqual(await page.evaluate(()=>atTap),['rabbit'],'iPad should still animate a tap');

  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('.cards:not(.still)').waitFor();
  await tap('.topic[data-topic=things]');
  const object = await page.locator('.card').first().elementHandle();
  await object.tap();
  assert.equal(await canvases.count(),1);
  await tap('.topic[data-topic=shapes]');
  assert.equal(await object.evaluate(card=>card.querySelectorAll('.picture canvas').length),0);
  // Two more taps trace the actual SVG, then the fourth restarts the cycle.
  const shape = page.locator('.cards .card').first();
  const title = await shape.getAttribute('aria-label');
  for (const expected of [1,2,0,1]) {
    await shape.tap();
    assert.equal(await page.evaluate(word=>lessonTurns.get('shapes/'+word),title),expected);
    assert.equal(await canvases.count(),1);
  }
  await tap('.topic[data-topic=colors]');
  assert.equal(await canvases.count(),0);
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS: immediate tap motion, replay, sound, cleanup and motion preferences');
}

(async ()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { await run(browser); }
  finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
