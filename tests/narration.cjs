// Play real MP3s on a touch device. Inspect playback, not just selected values.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const engine=process.env.ENGINE||'chromium';
const base=process.env.TEST_URL||'http://127.0.0.1:3000/';

async function test(browser) {
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:810,height:1080},serviceWorkers:'block'});
  page.setDefaultTimeout(18000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const wait=s=>$(s).first().waitFor();
  const back=async target=>{await tap('#activity-back');await wait(target);};
  const hear=(stem,event='playing')=>page.waitForFunction(([src,event])=>
    playback.some(c=>c.file===src&&c.type===event),['voice/'+stem+'.mp3',event]);
  const record=()=>page.evaluate(async()=>{
    await Promise.all(preparing.values());
    window.playback=[];
    for (const type of ['playing','ended']) player.addEventListener(type,()=>{
      const file=[...clips].find(([path,url])=>player.currentSrc===new URL(url,location.href).href||
        player.currentSrc===new URL(path,location.href).href)?.[0];
      playback.push({type,file,rate:player.playbackRate,time:player.currentTime});
    },{capture:true});
  });
  await page.goto(base);
  await record();
  const tracks=await page.evaluate(()=>{
    const languages=document.getElementById('guide-language'), voices=document.getElementById('vi-voice');
    const selected=[languages.value,voices.value], tracks=[];
    for (const option of languages.options) {
      languages.value=option.value;
      for (const voice of voices.options) {
        voices.value=voice.value;
        for (const key of Object.keys(guideLines)) {
          const {src,text,lang}=narrator.line(key);
          if (!text || !lang || lang!==guideLanguages[languages.value].locale) throw Error(key+' '+option.value);
          tracks.push(src);
        }
      }
    }
    [languages.value,voices.value]=selected;
    return {files:[...new Set(tracks)],count:Object.keys(guideLines).length,variants:languages.length+voices.length-1};
  });
  assert.equal(tracks.files.length,tracks.count*tracks.variants);
  for (const file of tracks.files) assert(fs.statSync(path.join(__dirname,'..',file)).size>1000,file);
  await tap('.settings');
  assert.equal(await $('#guide-language').inputValue(),'vi');
  assert.equal(await $('#vi-voice').inputValue(),'south');
  await tap('#guide-sample');
  await hear('park-hello');
  assert.equal(await $('#guide-sample').getAttribute('aria-pressed'),'true');
  await tap('#guide-sample');
  assert(await page.evaluate(()=>player.paused));
  await $('#vi-voice').selectOption('north');
  await tap('#guide-sample');
  await hear('park-hello-north');
  await $('#guide-language').selectOption('en');
  assert.equal(await $('#guide-sample').getAttribute('aria-pressed'),'false');
  await tap('#guide-sample');
  await hear('park-hello-en','ended');
  await $('#guide-sample[aria-pressed=false]').waitFor();
  await tap('#coach');
  await tap('dialog .close');
  await page.reload();
  await record();
  assert.equal(await $('#guide-language').inputValue(),'en');
  assert.equal(await $('#vi-voice').inputValue(),'north');
  assert.equal(await $('#coach').isChecked(),false);
  await tap('#park-math');
  await tap('[data-mode=collect]');
  const n=(await $('.apple-total .digit').innerText()).split('/')[1].trim();
  await page.waitForTimeout(450);
  assert.deepEqual(await page.evaluate(()=>playback),[]);
  await tap('#activity-sound');
  await hear('park-collect-'+n+'-en');
  await hear('park-check-en');
  await back('.challenge-menu');
  await back('#playground');
  await tap('#park-learn');
  await tap('#lesson-guide');
  await hear('sao-hello-en');
  await tap('#lesson-home');
  await wait('#playground');
  assert(await page.evaluate(()=>playback.every(c=>c.file?.endsWith('-en.mp3'))));
  await tap('.settings');
  await tap('#coach');
  await $('#vi-voice').selectOption('south');
  await tap('[name=rate][value="0.8"] + span');
  await tap('dialog .close');
  await tap('#park-think');
  await tap('[data-mode=memory]');
  await hear('park-memory-en');
  await back('.challenge-menu');
  await back('#playground');
  await page.setViewportSize({width:1080,height:810});
  // The English guide is independent of the chosen story language and voice.
  await page.evaluate(()=>{storyMemory.state.snail.page=3;});
  await tap('#park-books');
  await hear('park-books-en');
  await tap('[data-lang=vi]');
  await tap('[data-shelf=folklore]');
  await hear('park-folklore-en');
  await tap('.book-cover[data-book=snail]');
  await hear('park-snail-3-vi','ended');
  const last=await page.evaluate(()=>playback.find(c=>c.file==='voice/park-snail-3-vi.mp3' && c.type==='ended'));
  assert(Math.abs(last.rate-.8)<.01 && last.time>4.32,'Slow narration was cut off');
  await hear('park-snail-3-ask-vi');
  await tap('[data-lang=en]');
  await hear('park-snail-3-en');
  assert.equal(await $('.reader .book-text [lang=vi]').count(),0);
  await back('.library');
  await back('#playground');
  await page.waitForTimeout(300);
  assert(await page.evaluate(()=>player.paused));
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS',tracks.files.length,'guide clips, preview, stop, settings, manual replay, languages, long slow narration');
}
(async()=>{
  const browser=await require('playwright')[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {await test(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
