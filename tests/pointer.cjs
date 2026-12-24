// Exercise real taps and off-target releases when Safari declines pointer capture.
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const engine=process.env.ENGINE || 'chromium';
const base=process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function run(browser) {
  const page=await browser.newPage({...devices['iPad (gen 7)'],deviceScaleFactor:1,serviceWorkers:'block'});
  page.setDefaultTimeout(20000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    Element.prototype.setPointerCapture=()=>{throw new DOMException('Not available','NotFoundError');};
  });
  await page.goto(base);
  const $=s=>page.locator(s);
  const tap=s=>$(s).first().tap();
  const back=async (button,screen)=>{await tap(button);await $(screen).waitFor();};

  await tap('#park-math');
  await tap('[data-mode=collect]');
  const basket='.picked-apples button';
  const fruit=$('.pick-apple').first();
  await fruit.tap();
  assert.equal(await $(basket).count(),1,'One touch should pick up exactly one apple');
  await tap(basket);
  assert.equal(await $(basket).count(),0);
  // Release on a different element. A second finger cannot steal the drag.
  const drag=async interrupt=>fruit.evaluate((apple,interrupt)=>{
    const to=document.querySelector('.picked-apples');
    const send=(target,type,id=73)=>{
      const b=target.getBoundingClientRect();
      target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,button:0,
        clientX:b.x+b.width/2,clientY:b.y+b.height/2,pointerId:id,isPrimary:true,pointerType:'touch'}));
    };
    send(apple,'pointerdown');
    send(to,'pointermove');
    send(to,'pointerup',74);
    const lifted=apple.classList.contains('lifting') && !!apple.style.transform;
    if (interrupt==='pointercancel') send(to,interrupt);
    if (interrupt==='resize') window.dispatchEvent(new Event(interrupt));
    send(to,'pointerup');
    return lifted;
  },interrupt);
  for (const reason of ['pointercancel','resize',null]) {
    assert(await drag(reason));
    assert.equal(await $('.lifting').count(),0);
    assert.equal(await $(basket).count(),reason?0:1);
  }
  await back('#activity-back','.challenge-menu');
  await back('#activity-back','#playground');

  await tap('#park-draw');
  await tap('#paper');
  assert(await $('#paper').evaluate(canvas=>{
    const ctx=canvas.getContext('2d');
    return ctx.getImageData(canvas.width/2-3,canvas.height/2-3,6,6).data.some((c,i)=>i%4===3&&c);
  }),'A tap should draw a dot');
  await back('#close-drawing','#playground');

  // Drawing also opens from inside a lesson. A trailing compatibility click
  // after a touch must never navigate back past that lesson.
  await tap('#park-learn');
  await tap('#open-drawing');
  await back('#close-drawing','#lessons');
  await $('#close-drawing').evaluate(close=>close.click());
  await page.waitForTimeout(250);
  assert(await $('#lessons').isVisible(),'Duplicate Back skipped the lesson');
  await back('#lesson-home','#playground');

  await tap('#park-games');
  for (const [mode,attr] of [['feed','food'],['care','care'],['match','slot']]) {
    await tap('[data-game="'+mode+'"]');
    const answer=await $('#play-game').getAttribute('data-answer');
    const correct='#game-stage [data-'+attr+'="'+answer+'"]';
    if (mode==='match') {
      await tap('#piece');
      await $(correct+'.hint').waitFor();
      await $('#piece').dragTo($(correct));
    } else await tap(correct);
    await $('#play-game.success').waitFor();
    assert.equal(await $('#prizes .earned').count(),1);
    await back('#game-back','#game-menu');
  }
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS: taps without capture, drag outside, second pointer, cancel, resize, drawing and three games');
}

(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {await run(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
