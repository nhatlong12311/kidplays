// ENGINE=webkit TEST_URL=http://127.0.0.1:3000/ node tests/today.cjs
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.env.ENGINE || 'chromium';
const base=process.env.TEST_URL || 'http://127.0.0.1:3000/';
async function run(browser) {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(18000);
  await page.addInitScript(()=>{
    window.shiftDays=0;
    window.Date=class extends Date {
      constructor(...args) {
        if (args.length) super(...args);
        else super(2027,0,30+shiftDays,12);
      }
    };
  });
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const words=()=>$('#today-cards button').evaluateAll(tiles=>tiles.map(el=>el.dataset.word));
  const back=async s=>{await tap('#today-back'); await $(s).waitFor();};
  await tap('#open-today');
  const first=await words();
  assert.deepEqual(first,['cat','dog','rabbit']);
  await tap('#open-album');
  assert.equal(await $('#album-cards button').count(),0);
  await back('#today-plan');
  await tap('#today-cards button[data-word=cat]');
  await page.waitForFunction(()=>document.querySelector('#album-count').textContent.startsWith('1 /'));
  await page.reload();
  await page.locator('#park-learn').tap();
  await tap('#open-today');
  assert.deepEqual(await words(),first);
  await tap('#say-together');
  await page.waitForFunction(()=>document.querySelector('#album-count').textContent.startsWith('3 /'));
  await tap('#open-album');
  assert.equal(await $('#album-cards button').count(),3);
  await tap('#album-cards button[data-word=cat]');
  await back('#today-plan');
  await tap('#today-play');
  await $('#play-game[data-step="0"] #replay:enabled').waitFor();
  await tap('#game-back');
  await $('#today-plan').waitFor();
  await back('#lessons');
  assert(await page.evaluate(()=>player.paused));

  const schedule=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('tinytalk.progress.v1')).schedule['animals/Cat']);
  const dayZero=(await schedule()).due-1;
  for (const [offset,count,step,due] of [[0,0,0,1],[1,3,1,3],[1,0,1,3],[2,0,1,3],[3,3,2,7],[6,0,2,7],[7,3,3,null],[8,0,3,null]]) {
    const n=await page.evaluate(d=>{
      window.shiftDays=d;
      const plan=learningProgress.plan(true);
      for(const word of ['Cat','Dog','Rabbit']) learningProgress.answer({topic:'animals',word},'solo');
      return plan.reviewCount;
    },offset);
    assert.equal(n,count,'review count on day '+offset);
    assert.deepEqual(await schedule(),{step,due:due===null?null:dayZero+due});
  }
  await page.evaluate(()=>{
    learningProgress.missed({topic:'fruits',word:'Apple'});
    learningProgress.answer({topic:'animals',word:'Cat'},'hint');
    for(const name of lessonBank.animals) learningProgress.collect(wordSlug(name));
  });
  assert.deepEqual(await schedule(),{step:0,due:dayZero+9});
  await tap('.settings');
  assert.match(await $('#due-note').textContent(),/2 từ nên ôn/);
  await tap('#parent-today');
  assert.deepEqual((await words()).slice(0,2),['apple','cat']);
  await tap('#open-album');
  assert.equal(await $('#album-cards button').count(),6);
  await tap('#album-next');
  assert.match(await $('#album-note').textContent(),/34 \/ 34 bạn · Trang 2 \/ 6/);
  await tap('#more-animals');
  await $('#lessons').waitFor();
  assert.equal(await $('.cards').getAttribute('data-topic'),'animals');
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS: daily cards, repeat aloud, album, calendar days 1/3/7, assisted review and navigation');
}
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { await run(browser); } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
