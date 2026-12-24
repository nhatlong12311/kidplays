// Decode every language pack through the same URLs an iPad plays.
// ENGINE=webkit node tests/study-audio.cjs
const assert=require('node:assert/strict');
const {webkit,chromium}=require('playwright');
const engine=process.env.ENGINE||'chromium';
const base=process.env.TEST_URL||'http://127.0.0.1:3000/';

async function checkPack() {
  const decoder=new OfflineAudioContext(1,1,24000);
  const variant=study.variant;
  const keys=Object.keys(studyScript(study.code));
  for(let i=0;i<keys.length;i+=6) {
    await Promise.all(keys.slice(i,i+6).map(async key=>{
      const {src,lang,text}=study.cue(key);
      if (!src || !text || lang!==study.locale) throw Error('Wrong language for '+variant+'/'+key);
      await warmUp(src);
      const url=clips.get(src);
      if (!url?.startsWith('blob:')) throw Error('No local audio for '+src);
      const buffer=await (await fetch(url)).arrayBuffer();
      const track=await decoder.decodeAudioData(buffer).catch(()=>{throw Error('Cannot decode '+src);});
      const samples=track.getChannelData(0);
      if (track.duration<.15 || !samples.some(sample=>Math.abs(sample)>.01)) throw Error('Empty audio '+src);
    }));
  }
  return {variant,count:keys.length,stories:keys.filter(k=>k.startsWith('story-')).length};
}

(async()=>{
  const browser=await ({webkit,chromium})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {
    const page=await browser.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base);
    await page.tap('.settings');
    const languages=await page.evaluate(()=>Object.keys(studyLanguages).filter(code=>code!=='en'));
    for (const code of languages) {
      await page.selectOption('#learn-language',code);
      for (const variant of code==='vi'?['vi','vi-north']:[code]) {
        if (code==='vi') await page.selectOption('#vi-voice',variant==='vi'?'south':'north');
        const result=await page.evaluate(checkPack);
        assert.equal(result.variant,variant);
        assert(result.count>=464);
        if (code!=='vi') assert(result.stories>=137,'Incomplete picture-book narration for '+code);
        assert.deepEqual(errors,[]);
        console.log(engine,variant,'PASS',result.count,'decodable, non-empty recordings');
      }
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
