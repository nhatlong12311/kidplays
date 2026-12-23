// Run against a local server: ENGINE=webkit TEST_URL=http://127.0.0.1:3000/ node tests/lessons.cjs
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';
const views = process.env.ORIENTATION ? [process.env.ORIENTATION] : ['portrait','landscape'];

function checkChange(before, after, count) {
  assert.notDeepEqual(after, before, 'Same order after shuffle');
  assert.equal(after.filter(word=>before.includes(word)).length, Math.max(0,16-count),
    'Repeated pictures when others were available: '+before+' → '+after);
}

async function readGrid(page, id) {
  return page.evaluate(async topic=>{
    await document.fonts.ready;
    if (grid.dataset.topic !== topic) throw Error('Wrong topic: '+grid.dataset.topic);
    const words = [...grid.children].map(card=>{
      const word = card.getAttribute('aria-label');
      const label = card.querySelector('.label');
      const bounds = card.getBoundingClientRect(), text = label.getBoundingClientRect();
      if (!word || label.textContent !== word) throw Error('Mismatched label: '+word);
      if (!text.width || text.left < bounds.left-2 || text.right > bounds.right+2 ||
          text.top < bounds.top-2 || text.bottom > bounds.bottom+2 ||
          bounds.left < -2 || bounds.right > innerWidth+2 || bounds.bottom > innerHeight+2)
        throw Error('Clipped card or label: '+word);
      return word;
    });
    if (words.length !== 8 || new Set(words).size !== 8) throw Error('Invalid hand: '+words);
    return words;
  }, id);
}

async function listen(page, id, words) {
  const word = words[0];
  const card = page.locator('.card[aria-label="'+word+'"]');
  const expected = await page.evaluate(async ([topic,title])=>{
    await Promise.all(preparing.values());
    window.heard = [];
    player.onplaying = () => heard.push([...clips].find(([,src])=>src===player.src)?.[0]);
    return lessonAudio(topic,title);
  }, [id,word]);
  await card.tap();
  await page.waitForFunction(()=>heard.length >= 2);
  const [voice,effect] = await page.evaluate(()=>heard);
  assert.equal(voice, expected.voice);
  assert(expected.effects.includes(effect), 'Unexpected effect for '+word+': '+effect);
  await card.tap();
  await page.waitForFunction(()=>heard.length >= 3);
  assert.equal(await page.evaluate(()=>heard[2]), voice);
  assert.deepEqual(await readGrid(page,id), words, 'Tapping a word shuffled the cards');
}

async function decodeClips() {
  await Promise.all(preparing.values());
  const files = new Set();
  for (const [id,words] of Object.entries(lessonBank)) for (const word of words) {
    const {voice,effects} = lessonAudio(id,word);
    if (!voice.endsWith('/'+word.toLowerCase().replaceAll(' ','-')+'.mp3') || !effects.length)
      throw Error('Incomplete audio for '+word);
    files.add(voice);
    effects.forEach(file=>files.add(file));
  }
  const decoder = new OfflineAudioContext(1,1,24000);
  for (const file of files) {
    if (!clips.has(file)) throw Error('Unprepared audio: '+file);
    const response = await fetch(clips.get(file));
    if (!response.ok) throw Error('Missing audio: '+file);
    const clip = await decoder.decodeAudioData(await response.arrayBuffer());
    if (!clip.duration) throw Error('Empty audio: '+file);
  }
  return files.size;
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
  assert.deepEqual(Object.keys(bank).sort(), ['animals','body','colors','fruits','shapes','things','vehicles']);
  // Use the initial animals screen as the first draw, regardless of bank order.
  const hands = {};
  for (const id of Object.keys(bank).sort()) {
    const words = bank[id];
    const topic = page.locator('.topic[data-topic="'+id+'"]');
    if (id !== 'animals') await topic.tap();
    let batch = await readGrid(page,id);
    const seen = new Set(batch);
    await listen(page,id,batch);
    let previous;
    for (let i=1; i<Math.ceil(words.length/8); i++) {
      await page.locator('#change-set').tap();
      const next = await readGrid(page,id);
      checkChange(batch,next,words.length);
      next.forEach(word=>seen.add(word));
      previous = batch;
      batch = next;
    }
    assert.deepEqual([...seen].sort(), [...words].sort(), 'Incomplete deck: '+id);
    await topic.tap();
    assert.deepEqual(await readGrid(page,id),batch,'Reselecting the topic changed the cards');
    await page.locator('#previous-set').tap();
    assert.deepEqual(await readGrid(page,id),previous,'Incorrect previous hand for '+id);
    hands[id] = previous;
  }
  const count = await page.evaluate(decodeClips);
  await page.locator('.topic[data-topic=animals]').tap();
  const before = await readGrid(page,'animals');
  assert.deepEqual(before,hands.animals,'Changing topics lost the current hand');
  await page.reload();
  await page.locator('#park-learn').tap();
  assert.deepEqual(await readGrid(page,'animals'),before,'Reload shuffled the cards');
  assert.deepEqual(errors,[]);
  console.log(engine,view,'PASS:',Object.values(bank).flat().length,'cards,',count,'audio clips');
  await page.close();
}

(async ()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try { for (const view of views) await run(browser,view); }
  finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
