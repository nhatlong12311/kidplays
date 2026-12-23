// Real-time playback verifies that slower speech does not eat into answer time.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const engine=process.env.ENGINE||'chromium';
const url=process.env.TEST_URL||'http://127.0.0.1:3000/';
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    page.setDefaultTimeout(16000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.locator('#park-learn').tap();
    const $=s=>page.locator(s);
    const tap=s=>$(s).tap();
    const board=async step=>{
      await $('#play-game[data-step="'+step+'"] #replay:enabled').waitFor();
      return $('#play-game').getAttribute('data-answer');
    };
    const select=id=>tap('.find-pack button[data-word="'+id+'"]');
    await tap('.settings');
    await $('#level').selectOption('start');
    await tap('[value="0.8"] + span');
    await tap('dialog .close');
    await page.evaluate(()=>{
      window.clocks={};
      player.addEventListener('ended',()=>{
        const file=[...clips].find(([,src])=>player.currentSrc===new URL(src,location.href).href)?.[0];
        if(file?.startsWith('voice/find-')) clocks.ended=performance.now();
      },{capture:true});
      new MutationObserver(()=>{
        if(!clocks.invite && document.querySelector('#replay.inviting')) clocks.invite=performance.now();
      }).observe(document.getElementById('replay'),{attributes:true});
    });
    await tap('#play-set');
    const first=await board(0);
    await $('#replay.inviting').waitFor();
    const delay=await page.evaluate(()=>clocks.invite-clocks.ended);
    assert(delay>=5900,'Reminder fired too soon: '+delay);
    assert.equal(await $('.find-pack .hint').count(),0);
    await tap('#replay');
    assert.equal(await $('#replay.inviting').count(),0);
    await select(first);
    const second=await board(1);
    await tap('#game-guide');
    assert.equal(await $('.find-pack .hint').getAttribute('data-word'),second);
    await select(second);
    const third=await board(2);
    await tap('.find-pack button:not([data-word="'+third+'"])');
    await select(third);
    await $('#game-finish').waitFor();
    await tap('#finish-home');
    await page.locator('#park-learn').tap();
    await $('#lessons').waitFor();
    await page.reload();
    await page.locator('#park-learn').tap();
    await tap('.settings');
    assert.equal(await $('#found-total').innerText(),'1');
    await tap('#recent-results summary');
    const results=await $('#word-results p').allTextContents();
    for(const [i,name] of [first,second,third].entries()) assert(results[i].toLowerCase().includes(name));
    assert.deepEqual(errors,[]);
    console.log(engine,'PASS: reminder after',Math.round(delay),'ms, independent, assisted and missed results');
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
