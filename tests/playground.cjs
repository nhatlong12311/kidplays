// ENGINE=webkit or ENGINE=chromium. Use the same test URL as tests/lessons.cjs.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.env.ENGINE||'chromium';
const url=process.env.TEST_URL||'http://127.0.0.1:3000/';

async function exercise(browser) {
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:1024,height:768},serviceWorkers:'block'});
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const visible=s=>$(s).first().waitFor();
  const back=async s=>{
    await tap('#activity-back');
    await visible(s);
  };
  async function home() {
    await visible('#playground');
    assert.equal(await $('.park-grid button:visible').count(),8);
    assert(await $('#lessons').isHidden());
  }
  async function fits(selector) {
    await page.evaluate(()=>document.fonts.ready);
    const bad=await $(selector).evaluateAll(items=>items.filter(el=>{
      const r=el.getBoundingClientRect();
      if (!r.width) return false;
      return r.width<43||r.height<43||r.left<-1||r.top<-1||r.bottom>innerHeight+1||r.right>innerWidth+1||
        !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }).map(el=>el.id||el.outerHTML.slice(0,90)));
    assert.deepEqual(bad,[]);
  }
  await page.goto(url);
  await home();
  for (const [width,height] of [[768,1024],[390,844],[844,390],[320,568],[1024,768]]) {
    await page.setViewportSize({width,height});
    await fits('#playground button');
  }
  await page.evaluate(()=>{
    window.soundsHeard=[];
    player.addEventListener('playing',()=>soundsHeard.push([...clips].find(([,src])=>src===player.currentSrc)?.[0]));
  });
  const heard=name=>page.waitForFunction(f=>soundsHeard.includes('voice/park-'+f+'.mp3'),name);
  await tap('#park-guide');
  await heard('learn');
  await tap('#park-games');
  await tap('#games-home');
  await home();
  await tap('#park-draw');
  await tap('#close-drawing');
  await home();
  await tap('#park-today');
  await tap('#today-back');
  await home();
  await tap('#park-learn');
  await tap('#lesson-home');
  await home();
  console.log(engine,'home, shortcuts and narrated guide PASS');
  await tap('#park-think');
  await fits('.challenge-card');
  await tap('[data-mode=memory]');
  const faces=await $('.memory-tile').evaluateAll(cards=>cards.map(c=>c.dataset.face));
  const tile=i=>$('.memory-tile').nth(i);
  assert.equal(faces.length,6);
  await tile(0).tap();
  await tile(faces.findIndex(v=>v!==faces[0])).tap();
  await page.waitForFunction(()=>!document.querySelector('.turned'));
  for (const face of new Set(faces)) {
    const pair=$('.memory-tile[data-face="'+face+'"]');
    await pair.first().tap();
    await pair.last().tap();
    assert.equal(await pair.evaluateAll(tiles=>tiles.filter(t=>t.disabled).length),2);
    await page.waitForTimeout(1050);
  }
  await visible('.round-done');
  await tap('.round-done .primary');
  await visible('.memory-tile');
  await back('.challenge-menu');
  async function round(mode) {
    await tap('[data-mode='+mode+']');
    await visible('.challenge-stage');
    for (let i=0;i<3;i++) {
      if (mode==='missing') await tap('.challenge-stage .primary');
      await fits('.challenge-stage button');
      const answer=name=>tap('.answer[aria-label="'+name+'"]');
      if (mode==='collect') {
        const goal=+(await $('.apple-total .digit').textContent()).split('/')[1];
        await tap('.apple-total .primary');
        assert.equal(await $('.challenge-score').textContent(),i+' / 3');
        const apple=$('.apple-row:first-child button').first();
        await apple.dragTo($('.picked-apples'));
        await visible('.picked-apples button');
        await $('.picked-apples button').first().tap();
        for(let j=0;j<goal;j++) await $('.apple-row:first-child button').first().tap();
        await tap('.apple-total .primary');
      } else if (mode==='count') {
        await $('.count-item').first().tap();
        await $('.count-item').first().tap();
        assert.equal(await $('.count-item[data-count]').count(),1);
        await answer(await $('.count-item').count());
      } else if (mode==='compare') {
        const sizes=await $('.answer').evaluateAll(el=>el.map(t=>t.querySelectorAll('.play-picture').length));
        assert.notEqual(...sizes);
        await answer(i===1?Math.min(...sizes):Math.max(...sizes));
      } else if (mode==='sums') {
        const [a,op,b]=(await $('.equation').textContent()).split(' ');
        const n=op==='+'?+a + +b:a-b;
        assert.equal(await $('.sum-row .count-item').count(),n);
        await $('.sum-row .count-item').first().tap();
        assert.equal(await $('.sum-row .count-item[data-count]').count(),1);
        await answer(n);
      } else if (mode==='sequence') {
        await page.waitForFunction(()=>document.querySelector('.question').textContent.includes('Đến lượt'));
        const length=await $('.blank').count();
        assert.equal(length,i===2?4:3);
        for(let j=0;j<length;j++) {
          await tap('.challenge-help');
          await tap('.answer.clue');
        }
      } else {
        await tap('.challenge-help');
        if (mode==='odd') {
          const topic=await $('.answer.clue .play-picture').getAttribute('data-topic');
          assert.equal(await $('.answer [data-topic="'+topic+'"]').count(),1);
        }
        if (mode==='pattern') {
          const items=await $('.pattern-row .play-picture').evaluateAll(p=>p.map(t=>t.dataset.word));
          assert.equal(await $('.answer.clue .play-picture').getAttribute('data-word'),items[i===1?1:2]);
        }
        if (mode==='shadow') assert.equal(await $('.shadow-animal').getAttribute('data-word'),
          await $('.answer.clue .play-picture').getAttribute('data-word'));
        await $('.answer:not(.clue)').first().tap();
        assert.equal(await $('.challenge-score').textContent(),i+' / 3');
        await tap('.answer.clue');
      }
      assert.equal(await $('.challenge-score').textContent(),(i+1)+' / 3');
      await $('.challenge-stage .right').waitFor({state:'detached'});
    }
    await visible('.round-done');
    await tap('.round-done button:not(.primary)');
    await visible('.challenge-menu');
    console.log(engine,mode,'PASS');
  }
  for (const mode of ['pattern','odd','missing','shadow','sequence']) await round(mode);
  await back('#playground');
  await tap('#park-math');
  for (const mode of ['count','collect','compare','sums']) await round(mode);
  await back('#playground');
  await page.setViewportSize({width:390,height:844});
  await tap('#park-pet');
  await fits('.companion-choice');
  for (const friend of ['Rabbit','Panda','Cat','Dinosaur','Dog']) {
    await tap('[data-friend='+friend+']');
    await fits('.pet-view button');
    await tap('.pet-animal');
    if (friend!=='Dog') await tap('.pet-switch');
  }
  for (const action of ['eat','wash','brush','play','wear']) {
    await tap('[data-care='+action+']');
    await heard(action);
  }
  await tap('.pet-place');
  await tap('[data-care=rest]');
  await visible('[data-place=night]');
  await page.reload();
  await tap('#park-pet');
  await visible('[data-place=night]');
  assert.equal(await page.evaluate(()=>petAlbum.friends.Dog.hat),1);
  await tap('[data-care=wake]');
  await visible('[data-place=garden]');
  await back('#playground');
  console.log(engine,'pet care and saved room PASS');
  await visible('#park-pet .pet-portrait');
  await tap('#park-books');
  await fits('.library button');
  for(const [i,id] of ['rabbit','turtle','kite'].entries()) {
    const language=['both','vi','en'][i];
    await tap('[data-lang='+language+']');
    await tap('.book-cover[data-book='+id+']');
    for(let j=0;j<4;j++) {
      await visible('.book-paint[data-page="'+j+'"]');
      assert.equal(await $('.book-text button').count(),i===0?4:2);
      assert(await $('.book-actions .primary').isDisabled());
      if (j===1 && !i) {
        await page.reload();
        await tap('#park-books');
        await tap('.book-cover[data-book=rabbit]');
        await visible('.book-paint[data-page="1"]');
        await tap('.book-actions .circle');
        await tap('.story-spot');
        await tap('.book-actions .primary');
      }
      await fits('.reader button');
      await tap('.book-tip');
      const n=await $('.story-spot').count();
      assert.equal(n,j===2&&i<2?3-i:1);
      for(let k=0;k<n;k++) {
        await $('.story-spot').nth(k).tap();
        assert.equal(await $('.story-spot.found').count(),k+1);
        if (k+1<n) assert(await $('.book-actions .primary').isDisabled());
      }
      await tap('.book-actions .primary');
    }
    await visible('.book-end .pet-cheer');
    assert.equal(await $('.book-end .talk-about button').count(),language==='both'?2:1);
    await tap('.book-end [aria-label="Chọn truyện"]');
    await visible('.library');
  }
  assert.equal(await $('.book-mark').count(),3);
  await back('#playground');
  console.log(engine,'three stories, hotspots, languages and resume PASS');
  await tap('.settings');
  await tap('#park-options summary');
  await $('#park-choices input').first().uncheck();
  await tap('#park-options summary');
  await tap('#start-lessons');
  await $('#level').selectOption('start');
  await tap('dialog .close');
  await page.reload();
  await visible('#lessons');
  assert.equal(await $('.card').count(),4);
  await tap('#lesson-home');
  await visible('#playground');
  assert(await $('#park-games').isHidden());
  await tap('.settings');
  await tap('#park-options summary');
  await $('#park-choices input').first().check();
  await tap('dialog .close');
  await tap('#park-think');
  await tap('[data-mode=memory]');
  assert.equal(await $('.memory-tile').count(),4);
  await page.evaluate(()=>history.back());
  await visible('.challenge-menu');
  await back('#playground');
  await home();
  assert(await page.evaluate(()=>player.paused));
  assert.deepEqual(errors,[]);
  console.log(engine,'preferences, history, cleanup PASS');
}
(async()=>{
 const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
 try {await exercise(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
