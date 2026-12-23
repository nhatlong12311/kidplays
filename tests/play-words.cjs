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
  window.qa = {playing:[], ended:[], fast:false, heard:[]};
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

function checkChoices({topic,answer,choices}) {
  const ids = choices.map(([id])=>id);
  assert.equal(new Set(ids).size,ids.length,'Duplicate word on a board');
  assert(choices.some(([id,,category])=>id===answer && category===topic), 'Missing correct option: '+answer);
  const related = choices.filter(([,,category])=>category===topic).length;
  if (topic==='colors' || topic==='shapes') {
    assert.equal(related,choices.length,'An unrelated option gives away the '+topic+' prompt');
  } else {
    assert(related>=2,'Missing a comparable alternative for '+answer);
  }
  return ids;
}

async function run(browser, view) {
  const device = devices['iPad (gen 7)'+(view==='landscape'?' landscape':'')];
  const page = await browser.newPage({...device,deviceScaleFactor:1,serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(12000);
  await page.goto(base);
  await page.locator('#park-learn').tap();
  const bank = await page.evaluate(()=>lessonBank);
  const files = Object.entries(bank).flatMap(([id,words])=>words.map(word=>promptFile(id,slug(word))));
  assert.equal(new Set(files).size, files.length);
  assert(files.length>=136, 'Missing lesson words');
  await page.evaluate(decodePrompts,files);
  await page.evaluate(observe);
  const tap = selector=>page.locator(selector).tap();
  const option = id=>'.find-pack button[data-word="'+id+'"]';
  // Challenge cycles through topics, with comparable alternatives on each board.
  await tap('.settings');
  await page.locator('#level').selectOption('challenge');
  await tap('dialog .close');
  await tap('#open-games');
  await tap('.game-list [data-game=find]');
  await page.locator('.find-pack').waitFor();
  const topics = [];
  let lastBoard = [];
  let since = 0;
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
    const ids = checkChoices(q);
    const pictures = choices.map(([id,,category])=>category+'/'+id);
    assert(!pictures.some(id=>lastBoard.includes(id)), 'Picture repeated on consecutive boards');
    lastBoard = pictures;
    for (const [id,label,category] of choices) {
      assert(bank[category]?.includes(label), 'Unexpected '+category+' option: '+label);
      assert.equal(id,slug(label));
    }
    const file = promptFile(topic,answer);
    // A media element can emit 'playing' more than once if playback stalls.
    // Verify each board's prompt since the last tap, not a global event count.
    const heard = ()=>page.waitForFunction(([n,path])=>qa.playing.slice(n).includes(path),[since,file]);
    await heard();
    assert.equal(await page.evaluate(()=>qa.playing.at(-1)),file);
    if (!i) {
      await page.waitForFunction(()=>qa.ended.length>=1);
      await tap('#replay');
      await page.waitForFunction(()=>qa.ended.length>=2);
      assert.deepEqual(await page.evaluate(()=>qa.ended),[file,file]);
      assert.deepEqual(await page.evaluate(question),q);
      since = await page.evaluate(()=>qa.playing.length);
      await tap(option(ids.find(id=>id!==answer)));
      assert.deepEqual(await page.evaluate(question),q,'Wrong tap changed options or progress');
      await heard();
      assert.equal(await page.evaluate(()=>qa.playing.at(-1)),file);
      assert.deepEqual(await page.evaluate(question),q);
      await page.evaluate(()=>{qa.fast=true;});
    }
    since = await page.evaluate(()=>qa.playing.length);
    await tap(option(answer));
    assert.equal(await page.locator('#prizes .earned').count(),step+1);
    if (step===2) {
      await page.locator('#game-finish').waitFor();
      assert.equal(await page.locator('#game-finish [data-review]').count(),3);
      await tap('#play-again');
    }
    await page.locator('#play-game[data-mode=find][data-step="'+((step+1)%3)+'"] .find-pack').waitFor();
  }
  assert.deepEqual([...new Set(topics.slice(0,7))].sort(),Object.keys(bank).sort());
  assert(await page.locator('#play-again').isHidden());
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

  // Automatic difficulty carries a run of independent answers across the review.
  // Requiring help on the fifth word should give the child fewer choices next.
  await tap('#games-home');
  await tap('.settings');
  await page.locator('#level').selectOption('auto');
  await tap('dialog .close');
  await tap('#open-games');
  await tap('.game-list [data-game=find]');
  for (const [turn,count] of [3,3,4,4,6,3].entries()) {
    const step = turn%3;
    await page.locator('#play-game[data-step="'+step+'"] .find-pack').waitFor();
    const q = await page.evaluate(question);
    checkChoices(q);
    const {answer,choices} = q;
    assert.equal(choices.length,count,'Auto difficulty at turn '+turn);
    if (turn===4) await tap(option(choices.find(([id])=>id!==answer)[0]));
    await tap(option(answer));
    if (step===2) {
      await page.locator('#game-finish').waitFor();
      await tap(turn===2 ? '#play-again' : '#game-back');
    }
  }
  await page.locator('.game-list').waitFor();
  assert.deepEqual(errors,[]);
  console.log(engine,view,'PASS:',files.length,'questions, replay, retry, comparable choices, challenge topics:',topics.join(', '));
  await page.close();
}

(async ()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { for (const view of views) await run(browser,view); }
  finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
