// Sample four taps per lesson card across shuffled boards, without waiting for audio.
// For real touch events and playback, run tests/tap-motion.cjs as well.
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function sampleAll() {
  await document.fonts.ready;
  const sounds = [...new Set(Object.values(actionSounds).flatMap(group=>Object.values(group).flat()).filter(Boolean))];
  await Promise.all(sounds.map(warmUp));
  for (const path of sounds) {
    if (clips.get(path) === path) throw Error('Missing sound: '+path);
  }

  // Step through the same instants on each tap. Use the real click handlers
  // and animation code, with a silent player and a manual animation clock.
  let time = 0, nextId = 0;
  const pending = new Map();
  player.play = async () => {};
  Object.defineProperty(player,'ended',{value:true});
  Object.defineProperty(player,'readyState',{value:HTMLMediaElement.HAVE_ENOUGH_DATA});
  performance.now = () => time;
  window.requestAnimationFrame = callback => { pending.set(++nextId,callback); return nextId; };
  window.cancelAnimationFrame = id => pending.delete(id);
  const probe = document.createElement('canvas');
  probe.width = 70;
  probe.height = 60;
  const ctx = probe.getContext('2d',{willReadFrequently:true});
  const frames = new Map();
  let checkPrevious = () => {};

  function tap(card,id,word,turn,style) {
    const key = id+'/'+word, toy = card.querySelector('.toy');
    card.click();
    checkPrevious(card);
    if (lessonTurns.get(key) !== (turn+1)%3) throw Error('Wrong cycle: '+key);
    const canvas = card.querySelector('canvas');
    if (!canvas || grid.querySelectorAll('canvas').length !== 1 || pending.size !== 1)
      throw Error('Missing or overlapping action: '+key);
    if (toy.style.cssText !== style) throw Error('Styles carried into next tap: '+key);
    checkPrevious = next => {
      if (canvas.parentNode || (card!==next && (toy.style.cssText!==style || toy.matches('.acting,.on'))))
        throw Error('Unfinished cleanup: '+key);
    };

    const audio = lessonAudio(id,word);
    const selected = path => clips.get(path) === player.getAttribute('src');
    if (!selected(audio.voice)) throw Error('Wrong voice: '+key);
    player.onended();
    const sound = turn && actionSounds[id][word]?.[turn-1];
    if (!(sound ? [sound] : audio.effects).some(selected)) throw Error('Wrong effect: '+key);

    const start = time;
    const samples = [450,870,1120,1400].map(ms=>{
      time = start + ms;
      const [[handle,frame]] = pending;
      pending.delete(handle);
      frame(time);
      ctx.clearRect(0,0,70,60);
      ctx.drawImage(canvas,0,0,70,60);
      return probe.toDataURL() + toy.style.cssText + toy.className;
    });
    if (!frames.has(key)) frames.set(key,[]);
    frames.get(key).push(samples.join('|'));
  }

  // Two quick taps, then return after shuffling all topics. In particular,
  // colors/Orange and fruits/Orange must start and advance independently.
  for (const turns of [[0,1],[2,0]]) {
    for (const [id,bank] of Object.entries(lessonBank)) {
      for (let i=0; i<bank.length; i+=8) {
        const words = bank.slice(i,i+8);
        lessonDecks.set('tinytalk.cards.'+id,{remaining:[...words],last:[],previous:[],count:bank.length});
        chooseTopic(document.querySelector('.topic[data-topic='+id+']'));
        checkPrevious();
        if (grid.querySelector('canvas') || pending.size) throw Error('Action survived shuffle');
        for (const word of words) {
          const card = grid.querySelector('[aria-label="'+word+'"]');
          // The bird's notes normally pick up a different color at each grid position.
          card.style.setProperty('--accent','#eb914b');
          const style = card.querySelector('.toy').style.cssText;
          for (const turn of turns) tap(card,id,word,turn,style);
        }
      }
    }
  }
  stopAudio();
  checkPrevious();
  const failures = [];
  for (const [word, taps] of frames) {
    if (new Set(taps.slice(0,3)).size !== 3 || taps[3] !== taps[0]) failures.push(word);
  }
  return {count:frames.size, failures};
}

(async()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {
    const page = await browser.newPage({...devices['iPad (gen 7) landscape'],deviceScaleFactor:1,serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base);
    await page.locator('#park-learn').tap();
    const {count,failures} = await page.evaluate(sampleAll);
    assert.equal(count,136);
    assert.deepEqual(errors,[]);
    assert.deepEqual(failures,[],'Expected three different scenes and a return to the first scene');
    console.log(engine,'PASS:',count,'cards, three scenes each, independent cycles, audio and cleanup');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
