// ENGINE=webkit TEST_URL=http://127.0.0.1:3000/ node tests/play-words.cjs
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';
const views = process.env.ORIENTATION ? [process.env.ORIENTATION] : ['portrait','landscape'];
const slug = word => word.toLowerCase().replaceAll(' ','-');
const promptFile = (topic,answer) => 'voice/find-'+(topic==='colors'?'color-':'')+answer+'.mp3';

// Decode the actual MP3s, including words that never come up in the sample games.
async function decodePrompts(files) {
  const decoder = new OfflineAudioContext(1,1,24000);
  for (let i=0; i<files.length; i+=6) {
    await Promise.all(files.slice(i,i+6).map(async file=>{
      const response = await fetch(clips.get(file) || file);
      if (!response.ok) throw Error('Missing question: '+file);
      const audio = await decoder.decodeAudioData(await response.arrayBuffer())
        .catch(()=>{ throw Error('Cannot decode '+file); });
      if (!audio.duration) throw Error('Empty question: '+file);
    }));
  }
}

function observe() {
  window.qa = {playing:[], ended:[], fast:false, heard:[], finished:false};
  const finish = document.querySelector('#game-finish');
  new MutationObserver(()=>{ if (!finish.hidden) qa.finished = true; })
    .observe(finish,{attributeFilter:['hidden']});
  // A speech-synthesis fallback must not pass the playback checks.
  for (const event of ['playing','ended']) player.addEventListener(event,()=>{
    const src = player.currentSrc || player.src;
    const path = [...clips].find(([,url])=>url===src)?.[0];
    if (event==='playing') qa.heard.push(path);
    if (path?.startsWith('voice/find-')) qa[event].push(path);
    if (event==='playing' && qa.fast) player.playbackRate = 3;
  },{capture:true});
}

function question() {
  const game = document.querySelector('#play-game[data-mode=find]');
  const {topic,answer,step} = game.dataset;
  const choices = [...game.querySelectorAll('.find-pack button')].map(button=>{
    const toy = button.querySelector('.toy')?.getBoundingClientRect();
    if (!toy || toy.width < 32 || toy.height < 32) throw Error('Missing picture: '+button.dataset.word);
    return [button.dataset.word,button.getAttribute('aria-label'),button.dataset.topic];
  });
  return {topic,answer,step:+step,choices,stars:game.querySelectorAll('#prizes .earned').length};
}

async function run(browser, view) {
  const device = devices['iPad (gen 7)'+(view==='landscape'?' landscape':'')];
  const page = await browser.newPage({...device,deviceScaleFactor:1,serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(12000);
  await page.goto(base);
  const bank = await page.evaluate(()=>lessonBank);
  const files = Object.entries(bank).flatMap(([id,words])=>words.map(word=>promptFile(id,slug(word))));
  assert.equal(new Set(files).size, files.length);
  assert(files.length>=136, 'Missing lesson words');
  await page.evaluate(decodePrompts,files);
  await page.evaluate(observe);
  const tap = selector=>page.locator(selector).tap();
  const option = id=>'.find-pack button[data-word="'+id+'"]';
  await tap('#open-games');
  await tap('.game-list [data-game=find]');
  await page.locator('.find-pack').waitFor();
  const topics = [];
  let lastBoard = [];
  for (let i=0; i<10; i++) {
    const step = i%3;
    const q = await page.evaluate(question);
    const {topic,answer,choices} = q;
    assert(bank[topic], 'Unknown topic: '+topic);
    assert(!topics.slice(-2).includes(topic), 'Target topic repeated too soon: '+topic);
    topics.push(topic);
    assert.equal(q.step,step);
    assert.equal(q.stars,step);
    assert.equal(choices.length,[3,4,6][step]);
    const ids = choices.map(([id])=>id);
    assert.equal(new Set(ids).size,ids.length);
    const pictures = choices.map(([id,,category])=>category+'/'+id);
    assert(!pictures.some(id=>lastBoard.includes(id)), 'Picture repeated on consecutive boards');
    lastBoard = pictures;
    assert.equal(new Set(choices.map(([,,category])=>category)).size,choices.length);
    assert(choices.some(([id,,category])=>id===answer && category===topic), 'Missing correct option: '+answer);
    for (const [id,label,category] of choices) {
      assert(bank[category]?.includes(label), 'Unexpected '+category+' option: '+label);
      assert.equal(id,slug(label));
    }
    const file = promptFile(topic,answer);
    const heard = (event,count)=>page.waitForFunction(([kind,n])=>qa[kind].length>=n,[event,count]);
    await heard('playing',i ? i+3 : 1);
    assert.equal(await page.evaluate(()=>qa.playing.at(-1)),file);
    if (!i) {
      await heard('ended',1);
      await tap('#replay');
      await heard('ended',2);
      assert.deepEqual(await page.evaluate(()=>qa.ended),[file,file]);
      assert.deepEqual(await page.evaluate(question),q);
      await tap(option(ids.find(id=>id!==answer)));
      assert.deepEqual(await page.evaluate(question),q,'Wrong tap changed options or progress');
      await heard('playing',3);
      assert.equal(await page.evaluate(()=>qa.playing.at(-1)),file);
      assert.deepEqual(await page.evaluate(question),q);
      await page.evaluate(()=>{qa.fast=true;});
    }
    await tap(option(answer));
    assert.equal(await page.locator('#prizes .earned').count(),step+1);
    await page.locator('#play-game[data-mode=find][data-step="'+((step+1)%3)+'"] .find-pack').waitFor();
  }
  assert.deepEqual([...new Set(topics.slice(0,7))].sort(),Object.keys(bank).sort());
  assert.equal(await page.evaluate(()=>qa.finished),false,'Continuous play showed the finish screen');
  await tap('#game-back');
  await page.locator('.game-list').waitFor();
  for (const [mode,attribute] of [['feed','food'],['hide','hide'],['match','slot']]) {
    await tap('.game-list [data-game='+mode+']');
    const answer = await page.locator('#play-game').getAttribute('data-answer');
    const heard = file=>page.waitForFunction(path=>qa.heard.includes(path),file);
    let peek;
    if (mode==='hide') {
      const animal = await page.locator('.grove .play-picture').getAttribute('data-word');
      assert(bank.animals.map(slug).includes(animal));
      peek = 'voice/peek-'+animal+'.mp3';
      await heard('voice/hiding.mp3');
    } else if (mode==='feed') {
      await heard('voice/feed-'+answer+'.mp3');
    } else {
      assert(bank.shapes.map(slug).includes(answer));
      await heard('talk/match-'+answer+'.mp3');
    }
    await tap('#game-stage [data-'+attribute+'="'+answer+'"]');
    await page.locator('#prizes .earned').waitFor();
    if (peek) await heard(peek);
    await tap('#game-back');
  }
  assert.deepEqual(errors,[]);
  console.log(engine,view,'PASS:',files.length,'questions, replay, retry, continuous mixed boards:',topics.join(', '));
  await page.close();
}

(async ()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { for (const view of views) await run(browser,view); }
  finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
