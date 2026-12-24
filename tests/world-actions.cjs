// ENGINE=webkit TEST_URL=http://127.0.0.1:3000/ node tests/world-actions.cjs
// tests/world.cjs covers the real recordings, discoveries and physical switches.
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';
const counts = {farm:12,ocean:10,home:11,city:10,dinosaurs:10,supermarket:11};

async function samplePlaces() {
  const world = document.querySelector('#little-world');
  const click = selector => world.querySelector(selector).click();
  async function returnToMap() {
    click('.world-back');
    if (!world.querySelector('.place-list')) {
      await new Promise(resolve=>window.addEventListener('popstate',resolve,{once:true}));
    }
  }
  const probe = document.createElement('canvas');
  probe.width = probe.height = 64;
  const ctx = probe.getContext('2d',{willReadFrequently:true});
  const style = b => {
    // The window and volcano can be part of the background, with no child.
    const s = b.firstElementChild?.style || {};
    return [s.transform,s.transformOrigin,s.opacity,s.visibility,s.clipPath,s.scale].join('|');
  };

  // Advance the whole field, including the separate living animal loop.
  const pending = new Map();
  let time = performance.now(), next = 0;
  performance.now = () => time;
  window.requestAnimationFrame = fn => { pending.set(++next,fn); return next; };
  window.cancelAnimationFrame = id => pending.delete(id);
  function step(ms) {
    time += ms;
    for (const [id,fn] of [...pending]) if (pending.delete(id)) fn(time);
  }

  function tap(button,turn) {
    const key = button.closest('.field').dataset.scene+'/'+button.dataset.thing;
    const last = world.querySelector('canvas.world-action');
    button.click();
    const canvas = button.querySelector(':scope > canvas.world-action');
    if (button.dataset.turn !== String(turn) || !button.classList.contains('selected'))
      throw Error('Wrong turn for '+key+', expected '+turn);
    if (last?.parentNode || !!canvas !== !!turn || world.querySelectorAll('canvas.world-action').length !== Number(!!turn))
      throw Error('Missing or overlapping action for '+key+' on turn '+turn);
    return canvas;
  }

  function scene(button,turn) {
    const canvas = tap(button,turn);
    const frames = [260,370,440,430].map(ms=>{
      step(ms);
      ctx.clearRect(0,0,64,64);
      ctx.drawImage(canvas,0,0,64,64);
      return probe.toDataURL()+style(button);
    });
    if (new Set(frames).size===1) throw Error('Still action: '+button.dataset.thing+' turn '+turn);
    return frames.join(';');
  }

  const visited = {};
  for (const {dataset:{place}} of world.querySelectorAll('[data-place]')) {
    click('[data-place="'+place+'"]');
    const buttons = [...world.querySelectorAll('.field .thing')];
    visited[place] = new Set(buttons.map(b=>b.dataset.thing)).size;
    for (const button of buttons) {
      const key = place+'/'+button.dataset.thing;
      const idle = style(button);
      tap(button,0);
      if (scene(button,1)===scene(button,2)) throw Error('Repeated scenes: '+key);
      // A fourth tap restores the original action, even if an egg or switch changed.
      tap(button,0);
      if (style(button)!==idle) throw Error('Leaked styles: '+key);
    }
    // Interrupt a scene with a different target, let one finish, then leave mid-action.
    const [a,b] = buttons;
    const idle = style(a);
    scene(a,1);
    tap(b,1);
    if (style(a)!==idle) throw Error('Previous target still moving in '+place);
    tap(b,2);
    tap(b,0);
    const running = tap(b,1);
    step(0); // First frame establishes the start, even on a busy device.
    step(2100);
    if (running.parentNode) throw Error('Action did not finish in '+place);
    const interrupted = tap(a,2);
    step(480);
    await returnToMap();
    if (interrupted.parentNode || pending.size || world.querySelector('.field'))
      throw Error('Action survived return to map from '+place);
  }
  // Four taps on these two objects left a yellow light and a cracked egg.
  // Revisit from the map and finish each three-step sequence.
  for (const [place,name] of [['city','traffic-light'],['dinosaurs','egg']]) {
    click('[data-place="'+place+'"]');
    const button=world.querySelector('[data-thing="'+name+'"]');
    const phase=()=>name==='egg' ? Number(button.classList.contains('cracked'))+
      Number(button.classList.contains('hatched')) : Number(button.dataset.signal);
    if (phase()!==1) throw Error('Lost state on return: '+name);
    tap(button,1);
    if (phase()!==2) throw Error('Did not advance on return: '+name);
    tap(button,2);
    if (phase()!==0) throw Error('Did not reset: '+name);
    await returnToMap();
  }
  return visited;
}

(async()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {
    const device = 'iPad (gen 7)'+(process.env.ORIENTATION==='portrait'?'':' landscape');
    const page = await browser.newPage({...devices[device],deviceScaleFactor:1,serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    // Keep decoding and media events off the synthetic clock. The companion
    // world.cjs runs with real sound, including the looping ambience.
    await page.addInitScript(()=>{
      window.Audio = class extends EventTarget {
        readyState=HTMLMediaElement.HAVE_ENOUGH_DATA;
        getAttribute(key) { return this[key] ?? null; }
        hasAttribute(key) { return this[key] != null; }
        async play() { this.paused=false; }
        pause() { this.paused=true; }
      };
    });
    await page.goto(base);
    await page.locator('#park-learn').tap();
    const press = selector => page.locator(selector).press('Enter');
    const sun = page.locator('.thing[data-thing=sun]');
    const action = page.locator('canvas.world-action');
    await press('#open-games');
    await press('[data-game=world]');
    await press('[data-place=farm]');
    await sun.press('Enter');
    assert.equal(await sun.getAttribute('data-turn'),'0');
    await press('#world-repeat');
    await press('#world-hint');
    await sun.press('Space');
    assert.equal(await sun.getAttribute('data-turn'),'1');
    assert.equal(await action.count(),1);
    await press('.next-place');
    assert.equal(await action.count(),0);
    await press('.prev-place');
    await sun.press('Enter');
    assert.equal(await sun.getAttribute('data-turn'),'2','Forgot cycle on revisit');
    await sun.press('Enter');
    await sun.press('Enter');
    assert.equal(await action.count(),1);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>reduced.matches);
    await sun.press('Enter');
    assert.equal(await sun.getAttribute('data-turn'),'2','iPad keeps the next reaction under Reduce Motion');
    assert.equal(await action.count(),1);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('#little-world:not(.no-motion)').waitFor();
    await sun.press('Enter');
    assert.equal(await sun.getAttribute('data-turn'),'0','The fourth tap restarts the cycle');
    await sun.press('Enter');
    await sun.press('Enter');
    await page.keyboard.press('Escape');
    await page.locator('.place-list').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#game-menu').waitFor();
    assert.equal(await page.locator('#little-world > *').count(),0);
    await press('[data-game=world]');
    assert.deepEqual(await page.evaluate(samplePlaces),counts,'Expected fresh cycles for all 64 objects');
    assert.deepEqual(errors,[]);
    console.log(engine,'PASS: 64 objects, three turns, rapid replay, navigation, reduced motion and cleanup');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
