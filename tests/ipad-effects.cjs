// Real touch events with iPad Reduce Motion, large canvases refused and older SVG APIs.
const assert = require('node:assert/strict');
const {chromium,webkit,devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const url = process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function run(browser) {
  const page = await browser.newPage({...devices['iPad (gen 7)'],deviceScaleFactor:2,
    reducedMotion:'reduce',serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if (m.text().includes('TinyTalk drawing:')) errors.push(m.text()); });
  page.setDefaultTimeout(20000);
  const $ = selector=>page.locator(selector);
  const tap = selector=>$(selector).tap();
  const watch = selector=>$(selector).waitFor();
  const shot = async name=>{
    if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+engine+'-'+name+'.png',scale:'css'});
  };
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args) {
      if (window.decline && this.width/7===this.height/6 &&
          (window.decline==='all' || this.width>280)) return null;
      return original.call(this,type,...args);
    };
  });
  await page.goto(url);
  await tap('#park-learn');
  const rabbit='.card[data-word=rabbit]';
  // The first touch must work without ever opening settings.
  assert.equal(await page.evaluate(()=>localStorage.getItem('tinytalk.motion')),null);
  await tap(rabbit);
  await watch(rabbit+' canvas');
  assert.equal(await page.evaluate(()=>lessonTurns.get('animals/Rabbit')),1);
  await tap('.settings');
  assert(await $('#motion').isChecked());
  await tap('#motion-demo');
  await watch('#motion-demo canvas');
  await shot('default-on');
  await tap('dialog .close');
  await $('#motion-demo canvas').waitFor({state:'detached'});
  // An earlier release could have saved 'true' on any unrelated change.
  await page.evaluate(()=>localStorage.setItem('tinytalk.motion','true'));
  await page.reload();
  await tap('#park-learn');
  assert(await $('#motion').isChecked(),'Legacy enabled preference should stay on');
  await page.evaluate(()=>window.decline='large');
  await tap(rabbit);
  await watch(rabbit+' canvas[width="280"]');
  await page.waitForFunction(()=>{
    const c=grid.querySelector('canvas');
    if (!c) return false;
    const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    return data.some((n,i)=>i%4===3&&n>0);
  });
  await page.evaluate(()=>grid.querySelector('canvas').dispatchEvent(new Event('contextlost')));
  await watch(rabbit+' .tap-sparkles');
  assert.equal(await $(rabbit+' .toy').evaluate(toy=>getComputedStyle(toy).visibility),'visible');
  await page.evaluate(()=>window.decline='all');
  await tap('.card[data-word=cat]');
  assert.equal(await $('.cards .tap-sparkles').count(),1);
  await page.waitForFunction(()=>learningProgress.animals().length>0);
  await page.evaluate(()=>window.decline=false);
  await tap('.topic[data-topic=shapes]');
  await page.evaluate(()=>{
    const path=grid.querySelector('.toy defs g > *');
    path.getTotalLength=()=>{throw Error('Unable to measure the hidden path');};
  });
  for(let i=0;i<3;i++) await $('.cards .card').first().tap();
  await page.waitForTimeout(250);
  await watch('.cards canvas');
  await tap('#open-today');
  await $('#today-cards button').first().tap();
  await watch('#today-cards canvas');
  await tap('#open-album');
  await $('#album-cards button').first().tap();
  await watch('#album-cards canvas');
  await tap('#today-back');
  await watch('#today-plan');
  await tap('#today-back');
  await watch('#lessons');
  assert.equal(await $('#today canvas').count(),0);
  await page.setViewportSize({width:1024,height:768});
  await tap('#open-games');
  await tap('[data-game=world]');
  await tap('[data-place=farm]');
  const cow='[data-thing=cow]';
  await tap(cow);
  await page.evaluate(()=>window.decline='large');
  await tap(cow);
  await watch(cow+' canvas.world-action[width="280"]');
  await page.evaluate(()=>window.decline='all');
  await tap(cow);
  await watch(cow+' .tap-sparkles');
  await tap('.world-back');
  await watch('.place-list');
  assert.equal(await $('#little-world .tap-sparkles').count(),0);
  await tap('.world-back');
  await tap('#games-home');
  await tap('#lesson-home');
  await tap('#park-pet');
  await tap('[data-friend=Rabbit]');
  await tap('[data-care=play]');
  await page.waitForFunction(()=>document.getAnimations().some(a=>a.animationName==='park-ball'));
  await tap('#activity-back');
  await tap('.settings');
  await tap('#motion');
  await tap('dialog .close');
  await page.reload();
  assert(!await $('#motion').isChecked(),'Respect explicit off after reopening TinyTalk');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await tap('#park-learn');
  assert(!await $('#motion').isChecked(),'Explicit off should stay off');
  await tap(rabbit);
  assert.equal(await $('.cards canvas,.cards .tap-sparkles').count(),0);
  assert.equal(await $(rabbit+' .star').first().evaluate(s=>getComputedStyle(s).opacity),'1');
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS iPad motion default, preview, context loss, SVG, album, world, pet, rotation and off');
}
// Desktop-mode iPadOS and a real Mac can have the same Safari user agent.
async function desktopMode(browser) {
  for (const touches of [5,0]) {
    const page=await browser.newPage({...devices['Desktop Safari'],hasTouch:!!touches,
      reducedMotion:'reduce',deviceScaleFactor:1,serviceWorkers:'block'});
    await page.addInitScript(n=>{
      Object.defineProperty(navigator,'platform',{value:'MacIntel'});
      Object.defineProperty(navigator,'maxTouchPoints',{value:n});
    },touches);
    await page.goto(url);
    assert.equal(await page.locator('#motion').isChecked(),!!touches);
    await page.locator('#park-learn').click();
    await page.locator('.card[data-word=rabbit]').click();
    assert.equal(await page.locator('.cards canvas').count(),Number(!!touches));
    await page.close();
  }
  console.log(engine,'PASS desktop-mode iPad and Mac have distinct motion defaults');
}
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { await run(browser); await desktopMode(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
