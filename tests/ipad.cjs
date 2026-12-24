// Touch, rotation, Split View, reduced motion and interrupted navigation.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.env.ENGINE||'chromium';
const url=process.env.TEST_URL||'http://127.0.0.1:3000/';
const portrait={width:768,height:1024}, landscape={width:1024,height:675};

async function run(browser) {
  const page=await browser.newPage({viewport:portrait,deviceScaleFactor:2,isMobile:true,
    hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(18000);
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const visible=s=>$(s).first().waitFor();
  const back=async s=>{await tap('#activity-back');await visible(s);};
  const rotate=async size=>{
    await page.setViewportSize(size);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  };
  const at=async(locator,dx=.5,dy=.5)=>{
    const r=await locator.boundingBox();
    return {x:r.x+r.width*dx, y:r.y+r.height*dy};
  };
  // Playwright offers taps on both engines and low-level touch moves in Chromium.
  const session=engine==='chromium'?await page.context().newCDPSession(page):null;
  const gesture=async(type,point)=>{
    if (session) return session.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
    if (point) await page.mouse.move(point.x,point.y);
    if (type==='touchStart') await page.mouse.down();
    if (type==='touchEnd') await page.mouse.up();
  };
  await page.goto(url);
  await page.evaluate(async()=>{
    await document.fonts.ready;
    coach.checked=false;
    level.value='challenge';
    const shuffle=shuffleLesson;
    // Include 10 objects, even on a fresh deck.
    shuffleLesson=items=>items.length===10 && items[0]===1 ? items.reverse() : shuffle(items);
  });
  await tap('#park-math');
  await tap('[data-mode=compare]');
  assert.equal(await $('.group-items .play-picture').count(),19);
  for (const size of [portrait,landscape,{width:507,height:650},{width:375,height:695}]) {
    await rotate(size);
    assert(await page.evaluate(()=>[...document.querySelectorAll('.group-items .play-picture')].every(fruit=>{
      const r=fruit.getBoundingClientRect(),box=fruit.closest('button').getBoundingClientRect();
      return r.width>22 && r.height>22 && r.left>=box.left && r.top>=box.top && r.right<=box.right &&
        r.bottom<=box.bottom && box.bottom<=innerHeight+1;
    })),'Clipped fruit at '+size.width+'x'+size.height);
  }
  await back('.challenge-menu');
  await rotate(portrait);
  await tap('[data-mode=collect]');
  const apple=$('.pick-apple').first();
  const from=await at(apple);
  await gesture('touchStart',from);
  await gesture('touchMove',{x:from.x+35,y:from.y+65});
  await visible('.pick-apple.lifting');
  assert(await apple.evaluate(a=>getComputedStyle(a).transform!=='none'));
  await rotate(landscape);
  await gesture('touchEnd');
  assert.equal(await $('.lifting,.picked-apples button').count(),0,'Rotation dropped an apple');
  await apple.tap();
  assert.equal(await $('.picked-apples button').count(),1,'One tap must move exactly one apple');
  await $('.picked-apples button').tap();
  assert.equal(await $('.picked-apples button').count(),0);
  await back('.challenge-menu');
  await back('#playground');

  await tap('#park-draw');
  const paper=$('#paper');
  const ink=()=>paper.evaluate(c=>{
    const x=Math.floor(c.width/2),y=Math.floor(c.height/2);
    return !!c.getContext('2d').getImageData(x-3,y-3,6,6).data.some((v,i)=>i%4===3&&v);
  });
  await visible('#paper');
  await gesture('touchStart',await at(paper,.3));
  await gesture('touchMove',await at(paper,.5));
  await gesture('touchMove',await at(paper,.7));
  await gesture('touchEnd');
  assert(await ink(),'First stroke');
  await rotate(portrait);
  assert(await ink(),'Ink disappeared on rotation');
  const exit=$('#close-drawing');
  if (session) {
    // Releasing away from the arrow must keep the drawing open.
    await gesture('touchStart',await at(exit));
    await gesture('touchMove',await at(paper));
    await gesture('touchEnd');
    assert(await paper.isVisible(),'Drag off Back closed the drawing');
  }
  // After rotation the browser can deliver touchend without a matching click.
  await exit.evaluate(button=>{
    window.stopDrawingClick=event=>event.stopImmediatePropagation();
    button.addEventListener('click',window.stopDrawingClick,true);
  });
  await tap('#close-drawing');
  await visible('#playground');
  await exit.evaluate(button=>{
    button.removeEventListener('click',window.stopDrawingClick,true);
    delete window.stopDrawingClick;
  });
  await tap('#park-draw');
  assert(await ink(),'Ink disappeared after reopening');
  await tap('#clear-paper');
  assert(!await ink());
  await tap('#undo');
  assert(await ink(),'Could not undo clear');
  await exit.press('Enter');
  await visible('#playground');

  await tap('#park-books');
  await tap('.book-cover[data-book=rabbit]');
  await page.evaluate(()=>{
    const back=document.querySelector('#activity-back');
    back.click();
    back.click();
  });
  await visible('.library');
  await page.waitForTimeout(250);
  assert(await $('.library').isVisible(),'Double tap skipped the library');
  await page.evaluate(()=>{history.go=()=>{throw Error('History unavailable');};});
  await back('#playground');
  await tap('#park-learn');
  await tap('.topic[data-topic=vehicles]');
  await tap('#change-set');
  for (let i=0;i<3;i++) await $('.cards .card').nth(i).tap();
  for (const size of [{width:500,height:500},{width:540,height:600},portrait,landscape]) {
    await rotate(size);
    const layout=await page.evaluate(()=>{
      const canTap=el=>{
        const r=el.getBoundingClientRect();
        return r.height>=44 && r.width>=44 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      };
      const play=document.getElementById('play-set');
      return canTap(play) && play.scrollHeight<=play.clientHeight+2 && [...grid.children].every(card=>{
        const art=card.querySelector('.picture').getBoundingClientRect();
        return canTap(card) && Math.min(art.height,art.width)>23;
      });
    });
    assert(layout,'Unreachable lesson cards at '+size.width+'x'+size.height);
  }
  await tap('#lesson-home');
  await visible('#playground');
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS iPad rotation, ten fruit, interrupted drag, drawing, Back and Split View');
}
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {await run(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
